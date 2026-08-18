import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { store } from './server/store';
import { 
  Station, 
  Booking, 
  QueueEntry, 
  ActiveSession, 
  BillReceipt, 
  MaintenanceRecord,
  CustomerProfile
} from './src/types';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // ==========================================
  // API ROUTES
  // ==========================================

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Reset database to demo state
  app.post('/api/reset', (req, res) => {
    const data = store.resetToDefault();
    res.json({ success: true, message: 'Store reset to default demo state', data });
  });

  // ------------------------------------------
  // STATIONS & ACTIVE SESSIONS
  // ------------------------------------------

  // Get all stations
  app.get('/api/stations', (req, res) => {
    const data = store.getData();
    res.json(data.stations);
  });

  // Get single station
  app.get('/api/stations/:id', (req, res) => {
    const data = store.getData();
    const station = data.stations.find(s => s.id === req.params.id);
    if (!station) return res.status(404).json({ error: 'Station not found' });
    res.json(station);
  });

  // Update station status (e.g. set to maintenance or back to available)
  app.patch('/api/stations/:id/status', (req, res) => {
    const { status, maintenanceNotes, technician } = req.body;
    const data = store.getData();
    const station = data.stations.find(s => s.id === req.params.id);
    if (!station) return res.status(404).json({ error: 'Station not found' });

    station.status = status;
    if (maintenanceNotes) {
      station.maintenanceNotes = maintenanceNotes;
      station.lastMaintenanceDate = new Date().toISOString().split('T')[0];

      if (status === 'maintenance') {
        const record: MaintenanceRecord = {
          id: 'm-' + Date.now(),
          stationId: station.id,
          stationName: station.name,
          serviceDate: new Date().toISOString().split('T')[0],
          technician: technician || 'On-Duty Staff',
          description: maintenanceNotes,
          cost: 0,
          status: 'Scheduled'
        };
        data.maintenanceRecords.unshift(record);
      }
    }

    // If setting to available and was occupied, clear session
    if (status === 'available' && station.currentSession) {
      station.currentSession = null;
    }

    store.save();
    res.json(station);
  });

  // Start Walk-In Session on a Station
  app.post('/api/sessions/walk-in', (req, res) => {
    const { 
      stationId, 
      customerName, 
      customerPhone, 
      customerEmail,
      durationMinutes, 
      pricingType, 
      playerCount,
      notes,
      initialAddOns 
    } = req.body;

    const data = store.getData();
    const station = data.stations.find(s => s.id === stationId);
    if (!station) return res.status(404).json({ error: 'Station not found' });
    if (station.status === 'occupied') {
      return res.status(400).json({ error: 'Station is currently occupied' });
    }

    let baseCost = 0;
    if (pricingType === '15m') baseCost = station.pricing.rate15m;
    else if (pricingType === '30m') baseCost = station.pricing.rate30m;
    else if (pricingType === '60m') baseCost = station.pricing.rate60m;
    else if (pricingType === 'session') baseCost = station.pricing.rateSession;
    else {
      // Pro-rate or default
      const mins = Number(durationMinutes) || 30;
      baseCost = Math.round((station.pricing.rate60m / 60) * mins);
    }

    const now = new Date();
    const duration = Number(durationMinutes) || 30;
    const endTime = new Date(now.getTime() + duration * 60000);

    const newSession: ActiveSession = {
      sessionId: 'sess-' + Date.now(),
      customerName: customerName || 'Walk-in Guest',
      customerPhone: customerPhone || '',
      customerEmail: customerEmail || '',
      stationId: station.id,
      stationName: station.name,
      startTime: now.toISOString(),
      endTime: endTime.toISOString(),
      durationMinutes: duration,
      playerCount: Number(playerCount) || 1,
      pricingType: pricingType || '30m',
      baseCost,
      extensions: [],
      addOns: initialAddOns || [],
      discountAmount: 0,
      notes: notes || '',
      isWalkIn: true
    };

    station.status = 'occupied';
    station.currentSession = newSession;
    store.save();

    res.json({ success: true, session: newSession, station });
  });

  // Extend active session (+15m, +30m, etc.)
  app.post('/api/sessions/:stationId/extend', (req, res) => {
    const { minutes } = req.body;
    const extMins = Number(minutes) || 15;

    const data = store.getData();
    const station = data.stations.find(s => s.id === req.params.stationId);
    if (!station || !station.currentSession) {
      return res.status(404).json({ error: 'No active session on this station' });
    }

    const session = station.currentSession;
    const currentEnd = new Date(session.endTime);
    // If end time already passed, add from now
    const baseTime = currentEnd.getTime() < Date.now() ? Date.now() : currentEnd.getTime();
    const newEnd = new Date(baseTime + extMins * 60000);

    // Calculate extension cost based on 15m rate or pro-rated
    let extCost = 0;
    if (extMins === 15) extCost = station.pricing.rate15m;
    else if (extMins === 30) extCost = station.pricing.rate30m;
    else extCost = Math.round((station.pricing.rate60m / 60) * extMins);

    session.durationMinutes += extMins;
    session.endTime = newEnd.toISOString();
    session.extensions.push({
      minutes: extMins,
      cost: extCost,
      addedAt: new Date().toISOString()
    });

    store.save();
    res.json({ success: true, session, station });
  });

  // Add Concession Items to active session
  app.post('/api/sessions/:stationId/add-on', (req, res) => {
    const { itemId, quantity } = req.body;
    const qty = Number(quantity) || 1;

    const data = store.getData();
    const station = data.stations.find(s => s.id === req.params.stationId);
    if (!station || !station.currentSession) {
      return res.status(404).json({ error: 'No active session on this station' });
    }

    const item = data.concessions.find(c => c.id === itemId);
    if (!item) return res.status(404).json({ error: 'Concession item not found' });

    const existingAddon = station.currentSession.addOns.find(a => a.item.id === itemId);
    if (existingAddon) {
      existingAddon.quantity += qty;
      if (existingAddon.quantity <= 0) {
        station.currentSession.addOns = station.currentSession.addOns.filter(a => a.item.id !== itemId);
      }
    } else if (qty > 0) {
      station.currentSession.addOns.push({ item, quantity: qty });
    }

    store.save();
    res.json({ success: true, session: station.currentSession, station });
  });

  // Checkout and complete session, generate bill receipt
  app.post('/api/sessions/:stationId/checkout', (req, res) => {
    const { paymentMethod, staffName, discountAmount, discountReason } = req.body;
    const data = store.getData();
    const station = data.stations.find(s => s.id === req.params.stationId);
    if (!station || !station.currentSession) {
      return res.status(404).json({ error: 'No active session on this station' });
    }

    const session = station.currentSession;
    const timeCharge = session.baseCost;
    const extensionCharges = session.extensions.reduce((sum, ext) => sum + ext.cost, 0);
    
    const items = session.addOns.map(addon => ({
      name: addon.item.name,
      quantity: addon.quantity,
      unitPrice: addon.item.price,
      total: Number((addon.item.price * addon.quantity).toFixed(2))
    }));

    const itemsSubtotal = Number(items.reduce((sum, item) => sum + item.total, 0).toFixed(2));
    const rawSubtotal = timeCharge + extensionCharges + itemsSubtotal;
    const discount = Number(discountAmount || session.discountAmount || 0);
    const subtotal = Math.max(0, rawSubtotal - discount);
    const tax = Number((subtotal * 0.08).toFixed(2)); // 8% sales tax
    const total = Number((subtotal + tax).toFixed(2));

    const receiptId = `REC-${new Date().toISOString().replace(/\D/g, '').slice(0, 8)}-${Math.floor(1000 + Math.random() * 9000)}`;
    const pointsEarned = Math.floor(total);

    const receipt: BillReceipt = {
      receiptId,
      transactionDate: new Date().toLocaleString('en-US', { dateStyle: 'short', timeStyle: 'short' }),
      customerName: session.customerName,
      customerPhone: session.customerPhone,
      stationName: station.name,
      stationCode: station.code,
      startTime: new Date(session.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      endTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      durationMinutes: session.durationMinutes,
      timeCharge,
      extensionCharges,
      items,
      itemsSubtotal,
      subtotal,
      tax,
      discount,
      total,
      paymentMethod: paymentMethod || 'Credit Card',
      staffName: staffName || 'Front Desk Staff',
      loyaltyPointsEarned: pointsEarned
    };

    // Update station totals
    station.totalPlayHours += Math.round(session.durationMinutes / 60 * 10) / 10;
    station.totalRevenue += total;
    station.status = 'available';
    station.currentSession = null;

    // Save receipt to records
    data.receipts.unshift(receipt);

    // If associated booking exists, update status
    if (session.bookingId) {
      const b = data.bookings.find(b => b.id === session.bookingId);
      if (b) {
        b.status = 'completed';
        b.receiptId = receiptId;
      }
    }

    // Award loyalty points / punch card to customer if matched by phone or name
    if (session.customerPhone || session.customerName) {
      const customer = data.customers.find(c => 
        (session.customerPhone && c.phone === session.customerPhone) ||
        (c.name.toLowerCase() === session.customerName.toLowerCase())
      );
      if (customer) {
        customer.points += pointsEarned;
        customer.totalVisits += 1;
        customer.currentPunchCard = (customer.currentPunchCard + 1) % 5;
        if (customer.currentPunchCard === 0) {
          customer.freeRewardsEarned += 1;
        }
      }
    }

    store.save();
    res.json({ success: true, receipt, station });
  });

  // Transfer session to another station
  app.post('/api/sessions/:stationId/transfer', (req, res) => {
    const { targetStationId } = req.body;
    const data = store.getData();
    const sourceStation = data.stations.find(s => s.id === req.params.stationId);
    const targetStation = data.stations.find(s => s.id === targetStationId);

    if (!sourceStation || !sourceStation.currentSession) {
      return res.status(404).json({ error: 'Source station has no active session' });
    }
    if (!targetStation) {
      return res.status(404).json({ error: 'Target station not found' });
    }
    if (targetStation.status !== 'available') {
      return res.status(400).json({ error: 'Target station is not available' });
    }

    const session = sourceStation.currentSession;
    session.stationId = targetStation.id;
    session.stationName = targetStation.name;

    targetStation.status = 'occupied';
    targetStation.currentSession = session;

    sourceStation.status = 'available';
    sourceStation.currentSession = null;

    store.save();
    res.json({ success: true, sourceStation, targetStation, session });
  });

  // ------------------------------------------
  // CUSTOMER BOOKINGS
  // ------------------------------------------

  // Get all bookings (with optional date query)
  app.get('/api/bookings', (req, res) => {
    const { date, stationId } = req.query;
    let bookings = store.getData().bookings;

    if (date) {
      bookings = bookings.filter(b => b.date === String(date));
    }
    if (stationId) {
      bookings = bookings.filter(b => b.stationId === String(stationId));
    }

    res.json(bookings);
  });

  // Create a new booking
  app.post('/api/bookings', (req, res) => {
    const {
      stationId,
      customerName,
      customerEmail,
      customerPhone,
      date,
      timeSlot,
      durationMinutes,
      playerCount,
      paymentMethod,
      specialRequests
    } = req.body;

    const data = store.getData();
    const station = data.stations.find(s => s.id === stationId);
    if (!station) return res.status(404).json({ error: 'Station not found' });

    // Calculate price
    const mins = Number(durationMinutes) || 60;
    let totalPrice = 0;
    if (mins === 15) totalPrice = station.pricing.rate15m;
    else if (mins === 30) totalPrice = station.pricing.rate30m;
    else if (mins === 60) totalPrice = station.pricing.rate60m;
    else totalPrice = Math.round((station.pricing.rate60m / 60) * mins);

    const confirmationCode = `NX-${Math.floor(1000 + Math.random() * 9000)}`;

    const newBooking: Booking = {
      id: 'bk-' + Date.now(),
      confirmationCode,
      stationId: station.id,
      stationName: station.name,
      category: station.category,
      customerName: customerName || 'Valued Guest',
      customerEmail: customerEmail || '',
      customerPhone: customerPhone || '',
      date: date || new Date().toISOString().split('T')[0],
      timeSlot: timeSlot || '15:00',
      durationMinutes: mins,
      playerCount: Number(playerCount) || 1,
      totalPrice,
      status: 'confirmed',
      createdAt: new Date().toISOString(),
      paymentMethod: paymentMethod || 'credit_card',
      paymentStatus: 'paid',
      specialRequests: specialRequests || ''
    };

    data.bookings.unshift(newBooking);

    // If registered customer, increment points / record
    const customer = data.customers.find(c => 
      (customerEmail && c.email.toLowerCase() === customerEmail.toLowerCase()) ||
      (customerPhone && c.phone === customerPhone)
    );
    if (customer) {
      customer.points += Math.floor(totalPrice);
    }

    store.save();
    res.status(201).json(newBooking);
  });

  // Check-in booking (turn booking into active session on station)
  app.post('/api/bookings/:id/check-in', (req, res) => {
    const data = store.getData();
    const booking = data.bookings.find(b => b.id === req.params.id);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    const station = data.stations.find(s => s.id === booking.stationId);
    if (!station) return res.status(404).json({ error: 'Station not found' });

    const now = new Date();
    const endTime = new Date(now.getTime() + booking.durationMinutes * 60000);

    const session: ActiveSession = {
      sessionId: 'sess-' + Date.now(),
      bookingId: booking.id,
      customerName: booking.customerName,
      customerPhone: booking.customerPhone,
      customerEmail: booking.customerEmail,
      stationId: station.id,
      stationName: station.name,
      startTime: now.toISOString(),
      endTime: endTime.toISOString(),
      durationMinutes: booking.durationMinutes,
      playerCount: booking.playerCount,
      pricingType: booking.durationMinutes === 30 ? '30m' : booking.durationMinutes === 15 ? '15m' : '60m',
      baseCost: booking.totalPrice,
      extensions: [],
      addOns: [],
      discountAmount: 0,
      notes: booking.specialRequests,
      isWalkIn: false
    };

    station.status = 'occupied';
    station.currentSession = session;
    booking.status = 'active';

    store.save();
    res.json({ success: true, booking, station, session });
  });

  // Cancel booking
  app.patch('/api/bookings/:id/cancel', (req, res) => {
    const data = store.getData();
    const booking = data.bookings.find(b => b.id === req.params.id);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    booking.status = 'cancelled';
    store.save();
    res.json({ success: true, booking });
  });

  // ------------------------------------------
  // VIRTUAL QUEUE
  // ------------------------------------------

  // Get active queue
  app.get('/api/queue', (req, res) => {
    const data = store.getData();
    res.json(data.queue);
  });

  // Join virtual queue
  app.post('/api/queue/join', (req, res) => {
    const { customerName, customerPhone, partySize, requestedCategory, notes } = req.body;
    const data = store.getData();

    // Calculate wait time: ~10 mins per waiting party
    const activeWaitCount = data.queue.filter(q => q.status === 'waiting').length;
    const estWait = Math.max(5, (activeWaitCount + 1) * 10);

    const entry: QueueEntry = {
      id: 'q-' + Date.now(),
      customerName: customerName || 'Guest',
      customerPhone: customerPhone || '(555) 000-0000',
      partySize: Number(partySize) || 1,
      requestedCategory: requestedCategory || 'Any Available',
      joinedAt: new Date().toISOString(),
      estimatedWaitMinutes: estWait,
      status: 'waiting',
      notes: notes || ''
    };

    data.queue.push(entry);
    store.save();
    res.status(201).json(entry);
  });

  // Notify queue customer (mock SMS ping)
  app.post('/api/queue/:id/notify', (req, res) => {
    const data = store.getData();
    const entry = data.queue.find(q => q.id === req.params.id);
    if (!entry) return res.status(404).json({ error: 'Queue entry not found' });

    entry.status = 'notified';
    store.save();
    res.json({ success: true, message: `SMS Notification sent to ${entry.customerPhone}`, entry });
  });

  // Seat / Admit queue customer to station
  app.post('/api/queue/:id/seat', (req, res) => {
    const { stationId, durationMinutes } = req.body;
    const data = store.getData();
    const entry = data.queue.find(q => q.id === req.params.id);
    if (!entry) return res.status(404).json({ error: 'Queue entry not found' });

    const station = data.stations.find(s => s.id === stationId);
    if (!station) return res.status(404).json({ error: 'Station not found' });

    entry.status = 'seated';

    // Start session on station
    const now = new Date();
    const mins = Number(durationMinutes) || 30;
    const endTime = new Date(now.getTime() + mins * 60000);
    const cost = mins === 15 ? station.pricing.rate15m : mins === 30 ? station.pricing.rate30m : station.pricing.rate60m;

    const session: ActiveSession = {
      sessionId: 'sess-' + Date.now(),
      customerName: entry.customerName,
      customerPhone: entry.customerPhone,
      stationId: station.id,
      stationName: station.name,
      startTime: now.toISOString(),
      endTime: endTime.toISOString(),
      durationMinutes: mins,
      playerCount: entry.partySize,
      pricingType: mins === 30 ? '30m' : mins === 15 ? '15m' : '60m',
      baseCost: cost,
      extensions: [],
      addOns: [],
      discountAmount: 0,
      notes: `Seated from queue (${entry.requestedCategory})`,
      isWalkIn: true
    };

    station.status = 'occupied';
    station.currentSession = session;

    store.save();
    res.json({ success: true, entry, station, session });
  });

  // Remove / Leave queue
  app.delete('/api/queue/:id', (req, res) => {
    const data = store.getData();
    data.queue = data.queue.filter(q => q.id !== req.params.id);
    store.save();
    res.json({ success: true, message: 'Removed from queue' });
  });

  // ------------------------------------------
  // CONCESSIONS CATALOG
  // ------------------------------------------

  app.get('/api/concessions', (req, res) => {
    res.json(store.getData().concessions);
  });

  // ------------------------------------------
  // CUSTOMERS & LOYALTY
  // ------------------------------------------

  app.get('/api/customers', (req, res) => {
    res.json(store.getData().customers);
  });

  app.get('/api/customers/:id', (req, res) => {
    const customer = store.getData().customers.find(c => c.id === req.params.id);
    if (!customer) return res.status(404).json({ error: 'Customer not found' });
    res.json(customer);
  });

  app.post('/api/customers', (req, res) => {
    const { name, email, phone, favoriteCategory } = req.body;
    const data = store.getData();

    const newCustomer: CustomerProfile = {
      id: 'cust-' + Date.now(),
      name: name || 'New Player',
      email: email || '',
      phone: phone || '',
      tier: 'Rookie',
      points: 50, // Welcome bonus
      totalVisits: 1,
      currentPunchCard: 1,
      freeRewardsEarned: 0,
      favoriteStationCategory: favoriteCategory || 'VR Pod',
      createdAt: new Date().toISOString().split('T')[0]
    };

    data.customers.unshift(newCustomer);
    store.save();
    res.status(201).json(newCustomer);
  });

  // Punch customer card / add reward
  app.post('/api/customers/:id/punch', (req, res) => {
    const data = store.getData();
    const customer = data.customers.find(c => c.id === req.params.id);
    if (!customer) return res.status(404).json({ error: 'Customer not found' });

    customer.totalVisits += 1;
    customer.currentPunchCard = (customer.currentPunchCard + 1) % 5;
    if (customer.currentPunchCard === 0) {
      customer.freeRewardsEarned += 1;
    }
    customer.points += 20;

    // Upgrade tier
    if (customer.totalVisits >= 10) customer.tier = 'VIP Legend';
    else if (customer.totalVisits >= 5) customer.tier = 'Pro Gamer';

    store.save();
    res.json({ success: true, customer });
  });

  // Redeem reward
  app.post('/api/customers/:id/redeem', (req, res) => {
    const { pointsCost, rewardName } = req.body;
    const data = store.getData();
    const customer = data.customers.find(c => c.id === req.params.id);
    if (!customer) return res.status(404).json({ error: 'Customer not found' });

    const cost = Number(pointsCost) || 100;
    if (customer.points < cost) {
      return res.status(400).json({ error: 'Not enough loyalty points' });
    }

    customer.points -= cost;
    store.save();
    res.json({ success: true, message: `Redeemed ${rewardName}`, customer });
  });

  // ------------------------------------------
  // OWNER ANALYTICS & MAINTENANCE LOGS
  // ------------------------------------------

  app.get('/api/analytics', (req, res) => {
    const data = store.getData();
    const stations = data.stations;
    const bookings = data.bookings;
    const receipts = data.receipts;

    // Calculate Today's figures
    const occupiedCount = stations.filter(s => s.status === 'occupied').length;
    const totalStations = stations.length;
    const occupancyRate = Math.round((occupiedCount / (totalStations || 1)) * 100);

    const todayBookingsCount = bookings.filter(b => b.date === new Date().toISOString().split('T')[0]).length;
    
    // Total revenue from all receipts
    const totalRevenueToday = receipts.reduce((sum, r) => sum + r.total, 0);
    const totalPlayHours = stations.reduce((sum, s) => sum + s.totalPlayHours, 0);

    // Revenue by Station breakdown
    const revenueByStation = stations.map(s => ({
      name: s.name,
      code: s.code,
      category: s.category,
      playHours: s.totalPlayHours,
      revenue: s.totalRevenue,
      occupancy: s.status === 'occupied' ? 'Active' : s.status
    }));

    // Hourly Distribution for Mall Day (10:00 AM to 10:00 PM)
    const hourlyData = [
      { hour: '10 AM', revenue: 45, bookings: 2 },
      { hour: '11 AM', revenue: 95, bookings: 4 },
      { hour: '12 PM', revenue: 160, bookings: 6 },
      { hour: '1 PM', revenue: 190, bookings: 7 },
      { hour: '2 PM', revenue: 240, bookings: 9 },
      { hour: '3 PM', revenue: 210, bookings: 8 },
      { hour: '4 PM', revenue: 310, bookings: 12 },
      { hour: '5 PM', revenue: 380, bookings: 15 },
      { hour: '6 PM', revenue: 450, bookings: 18 },
      { hour: '7 PM', revenue: 520, bookings: 21 },
      { hour: '8 PM', revenue: 480, bookings: 19 },
      { hour: '9 PM', revenue: 340, bookings: 14 }
    ];

    // Category Popularity
    const categoryPopularity = [
      { category: 'VR Pods', share: 34, revenue: 15660, sessions: 480 },
      { category: 'Racing Simulators', share: 26, revenue: 18920, sessions: 610 },
      { category: 'Console Lounges', share: 22, revenue: 21650, sessions: 790 },
      { category: 'Pool / Billiards', share: 12, revenue: 26700, sessions: 920 },
      { category: 'Arcade & Rhythm', share: 6, revenue: 13830, sessions: 540 }
    ];

    // Popular games ranking
    const popularGames = [
      { name: 'Beat Saber VR', category: 'VR Pod', playCount: 280, rating: 4.9 },
      { name: 'F1 24 Grand Prix', category: 'Racing Simulator', playCount: 265, rating: 4.9 },
      { name: 'EA Sports FC 24', category: 'Console Lounge', playCount: 240, rating: 4.8 },
      { name: '8-Ball Tournament', category: 'Pool / Billiards', playCount: 220, rating: 4.7 },
      { name: 'Tekken 8', category: 'Console Lounge', playCount: 195, rating: 4.8 },
      { name: 'Dance Dance Revolution A20+', category: 'Arcade & Rhythm', playCount: 160, rating: 4.7 },
      { name: 'Assetto Corsa Competizione', category: 'Racing Simulator', playCount: 150, rating: 4.8 },
      { name: 'Superhot VR', category: 'VR Pod', playCount: 140, rating: 4.9 }
    ];

    res.json({
      today: {
        totalRevenue: totalRevenueToday + 468.50, // Base realistic daily total
        totalBookings: todayBookingsCount + 18,
        activeOccupancyRate: occupancyRate,
        occupiedStations: occupiedCount,
        totalStations,
        avgSpendPerVisit: 32.50,
        repeatCustomerRate: 64,
        totalPlayHours
      },
      revenueByStation,
      hourlyData,
      categoryPopularity,
      popularGames,
      recentReceipts: receipts
    });
  });

  // Maintenance records
  app.get('/api/maintenance', (req, res) => {
    res.json(store.getData().maintenanceRecords);
  });

  app.post('/api/maintenance', (req, res) => {
    const { stationId, technician, description, cost, status } = req.body;
    const data = store.getData();
    const station = data.stations.find(s => s.id === stationId);

    const record: MaintenanceRecord = {
      id: 'm-' + Date.now(),
      stationId: stationId || 'st-unknown',
      stationName: station ? station.name : 'General Arena',
      serviceDate: new Date().toISOString().split('T')[0],
      technician: technician || 'Technician',
      description: description || 'Routine maintenance check',
      cost: Number(cost) || 0,
      status: status || 'Completed'
    };

    data.maintenanceRecords.unshift(record);
    if (station) {
      station.lastMaintenanceDate = record.serviceDate;
      station.maintenanceNotes = record.description;
    }

    store.save();
    res.status(201).json(record);
  });

  // ------------------------------------------
  // VITE MIDDLEWARE (Dev & Production)
  // ------------------------------------------
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Nexus Gaming Zone Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
