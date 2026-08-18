import fs from 'fs';
import path from 'path';
import { 
  Station, 
  Booking, 
  QueueEntry, 
  CustomerProfile, 
  MaintenanceRecord, 
  BillReceipt, 
  ConcessionItem 
} from '../src/types';

const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'gamestore.json');

export interface GameStoreData {
  stations: Station[];
  bookings: Booking[];
  queue: QueueEntry[];
  concessions: ConcessionItem[];
  customers: CustomerProfile[];
  maintenanceRecords: MaintenanceRecord[];
  receipts: BillReceipt[];
}

export const INITIAL_CONCESSIONS: ConcessionItem[] = [
  { id: 'c1', name: 'Monster Energy / Red Bull 250ml', category: 'Drinks', price: 3.50, inStock: true },
  { id: 'c2', name: 'Mountain Dew / Prime Hydration', category: 'Drinks', price: 3.00, inStock: true },
  { id: 'c3', name: 'Pure Artesian Mineral Water', category: 'Drinks', price: 2.00, inStock: true },
  { id: 'c4', name: 'Gourmet Movie-Style Popcorn', category: 'Snacks', price: 4.00, inStock: true },
  { id: 'c5', name: 'Loaded Queso Nachos & Jalapeños', category: 'Snacks', price: 5.50, inStock: true },
  { id: 'c6', name: 'Artisan Pepperoni Pizza Slice', category: 'Snacks', price: 4.50, inStock: true },
  { id: 'c7', name: 'Gamer Fuel Sour Gummy Worms', category: 'Snacks', price: 3.00, inStock: true },
  { id: 'c8', name: 'VIP Combo (2 Drinks + Popcorn + Nachos)', category: 'Combos', price: 13.50, inStock: true },
  { id: 'c9', name: 'Pro Grip Anti-Sweat Gaming Gloves', category: 'Merch', price: 9.99, inStock: true },
  { id: 'c10', name: 'Nexus Arena LED Silicone Wristband', category: 'Merch', price: 4.99, inStock: true },
];

export const INITIAL_CUSTOMERS: CustomerProfile[] = [
  {
    id: 'cust-1',
    name: 'Marcus Vance',
    email: 'marcus.v@example.com',
    phone: '(555) 234-5678',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    tier: 'VIP Legend',
    points: 480,
    totalVisits: 14,
    currentPunchCard: 4, // 4 out of 5 visits! Next visit gets free reward
    freeRewardsEarned: 3,
    favoriteStationCategory: 'Racing Simulator',
    createdAt: '2026-01-12'
  },
  {
    id: 'cust-2',
    name: 'Samantha Ray',
    email: 'sam.ray@example.com',
    phone: '(555) 876-5432',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
    tier: 'Pro Gamer',
    points: 210,
    totalVisits: 7,
    currentPunchCard: 2,
    freeRewardsEarned: 1,
    favoriteStationCategory: 'VR Pod',
    createdAt: '2026-03-04'
  },
  {
    id: 'cust-3',
    name: 'Alex Rivera',
    email: 'alex.rivera@example.com',
    phone: '(555) 432-1098',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    tier: 'Pro Gamer',
    points: 175,
    totalVisits: 6,
    currentPunchCard: 1,
    freeRewardsEarned: 1,
    favoriteStationCategory: 'Console Lounge',
    createdAt: '2026-04-18'
  },
  {
    id: 'cust-4',
    name: 'Elena Rostova',
    email: 'elena.r@example.com',
    phone: '(555) 789-0123',
    avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150&auto=format&fit=crop&q=80',
    tier: 'Rookie',
    points: 60,
    totalVisits: 2,
    currentPunchCard: 2,
    freeRewardsEarned: 0,
    favoriteStationCategory: 'Pool / Billiards',
    createdAt: '2026-06-20'
  }
];

export function getInitialStations(): Station[] {
  const now = new Date();

  // Helper to create future/past ISO times
  const createTime = (minutesFromNow: number) => {
    return new Date(now.getTime() + minutesFromNow * 60000).toISOString();
  };

  return [
    {
      id: 'st-1',
      name: 'VR Odyssey Pod Alpha',
      code: 'VR-01',
      category: 'VR Pod',
      description: 'Ultra-immersive 360° omni-directional treadmill with Meta Quest 3 / Valve Index, haptic body suit, and wireless tracking.',
      image: 'https://images.unsplash.com/photo-1593508512255-86ab42a8e620?w=800&auto=format&fit=crop&q=80',
      specs: ['Valve Index 144Hz + Quest 3', 'Omni One 360° Treadmill', 'bHaptics X40 Tactsuit', 'Surround Sound Audio'],
      games: ['Beat Saber', 'Half-Life: Alyx', 'Superhot VR', 'Pavlov VR', 'Arizona Sunshine 2', 'Creed: Rise to Glory'],
      minPlayers: 1,
      maxPlayers: 2,
      pricing: { rate15m: 12, rate30m: 22, rate60m: 38, rateSession: 25 },
      status: 'occupied',
      currentSession: {
        sessionId: 'sess-101',
        customerName: 'Marcus Vance',
        customerPhone: '(555) 234-5678',
        customerEmail: 'marcus.v@example.com',
        stationId: 'st-1',
        stationName: 'VR Odyssey Pod Alpha',
        startTime: createTime(-25),
        endTime: createTime(20), // 20 mins remaining
        durationMinutes: 45,
        playerCount: 1,
        pricingType: '30m',
        baseCost: 22,
        extensions: [
          { minutes: 15, cost: 12, addedAt: createTime(-5) }
        ],
        addOns: [
          { item: INITIAL_CONCESSIONS[0], quantity: 1 },
          { item: INITIAL_CONCESSIONS[3], quantity: 1 }
        ],
        discountAmount: 0,
        notes: 'Requested Arizona Sunshine 2 co-op loadout',
        isWalkIn: false
      },
      lastMaintenanceDate: '2026-08-10',
      maintenanceNotes: 'Sanitized lenses and calibrated motion base tracking sensor.',
      totalPlayHours: 342,
      totalRevenue: 8450
    },
    {
      id: 'st-2',
      name: 'VR Odyssey Pod Beta',
      code: 'VR-02',
      category: 'VR Pod',
      description: 'Dual-player wireless motion arena with spatial sound and instant co-op library.',
      image: 'https://images.unsplash.com/photo-1622979135225-d2ba269bc1df?w=800&auto=format&fit=crop&q=80',
      specs: ['Dual Meta Quest 3 HMDs', '4x4m Arena Room-Scale', 'Pro Haptic Guns', 'Live Spectator 65" TV'],
      games: ['Beat Saber Co-Op', 'Walkabout Mini Golf', 'Elven Assassin', 'Space Pirate Trainer', 'Eleven Table Tennis'],
      minPlayers: 1,
      maxPlayers: 2,
      pricing: { rate15m: 12, rate30m: 22, rate60m: 38, rateSession: 25 },
      status: 'available',
      currentSession: null,
      lastMaintenanceDate: '2026-08-12',
      maintenanceNotes: 'Replaced strap padding and updated firmware to v68.',
      totalPlayHours: 298,
      totalRevenue: 7210
    },
    {
      id: 'st-3',
      name: 'Apex F1 Pro Motion Rig 1',
      code: 'SIM-01',
      category: 'Racing Simulator',
      description: 'Full 3-DOF hydraulic motion cockpit with Fanatec Podium Direct Drive wheel, active load cell pedals, and triple 4K 144Hz curved displays.',
      image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&auto=format&fit=crop&q=80',
      specs: ['Fanatec DD2 25Nm Wheelbase', 'Heusinkveld Ultimate+ Pedals', 'Triple 32" 4K 144Hz G-Sync', 'D-BOX G5 Motion Platform'],
      games: ['F1 24', 'Assetto Corsa Competizione', 'iRacing', 'Forza Motorsport', 'Dirt Rally 2.0', 'Gran Turismo 7'],
      minPlayers: 1,
      maxPlayers: 1,
      pricing: { rate15m: 10, rate30m: 18, rate60m: 32, rateSession: 20 },
      status: 'occupied',
      currentSession: {
        sessionId: 'sess-102',
        customerName: 'David Kim',
        customerPhone: '(555) 912-3344',
        stationId: 'st-3',
        stationName: 'Apex F1 Pro Motion Rig 1',
        startTime: createTime(-52),
        endTime: createTime(8), // 8 mins left!
        durationMinutes: 60,
        playerCount: 1,
        pricingType: '60m',
        baseCost: 32,
        extensions: [],
        addOns: [
          { item: INITIAL_CONCESSIONS[1], quantity: 1 }
        ],
        discountAmount: 0,
        notes: 'Monza Grand Prix time trial',
        isWalkIn: true
      },
      lastMaintenanceDate: '2026-08-14',
      maintenanceNotes: 'Hydraulic pressure test passed, steering force feedback aligned.',
      totalPlayHours: 410,
      totalRevenue: 9800
    },
    {
      id: 'st-4',
      name: 'Apex F1 Pro Motion Rig 2',
      code: 'SIM-02',
      category: 'Racing Simulator',
      description: 'Linked head-to-head racing simulator matched with Rig 1 for live simultaneous grand prix multiplayer battles.',
      image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=800&auto=format&fit=crop&q=80',
      specs: ['Fanatec Podium Formula Wheel', 'Buttkicker Haptic Bass Shaker', 'Triple 32" Curved QLED', 'Recaro Bucket Seat'],
      games: ['F1 24 Head-to-Head', 'Assetto Corsa', 'Forza Horizon 5', 'WRC Generations', 'Project CARS 2'],
      minPlayers: 1,
      maxPlayers: 1,
      pricing: { rate15m: 10, rate30m: 18, rate60m: 32, rateSession: 20 },
      status: 'available',
      currentSession: null,
      lastMaintenanceDate: '2026-08-08',
      maintenanceNotes: 'Checked pedal potentiometers and cable routing.',
      totalPlayHours: 385,
      totalRevenue: 9120
    },
    {
      id: 'st-5',
      name: 'PS5 Pro VIP Lounge Alpha',
      code: 'CON-01',
      category: 'Console Lounge',
      description: 'Ultra-plush leather sectional lounge with 75" Sony Bravia 4K 120Hz OLED, Dolby Atmos soundbar, and 4 DualSense Wireless controllers.',
      image: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=800&auto=format&fit=crop&q=80',
      specs: ['PlayStation 5 Pro 2TB', '75" OLED 120Hz VRR', '4x DualSense Wireless + Charging Dock', 'Dolby Atmos 5.1 Sound'],
      games: ['EA Sports FC 24 / 25', 'Tekken 8', 'Mortal Kombat 1', 'Spider-Man 2', 'NBA 2K24', 'Call of Duty: Modern Warfare III', 'It Takes Two', 'Helldivers 2'],
      minPlayers: 1,
      maxPlayers: 4,
      pricing: { rate15m: 8, rate30m: 15, rate60m: 26, rateSession: 18 },
      status: 'occupied',
      currentSession: {
        sessionId: 'sess-103',
        customerName: 'Alex Rivera & Crew',
        customerPhone: '(555) 432-1098',
        customerEmail: 'alex.rivera@example.com',
        stationId: 'st-5',
        stationName: 'PS5 Pro VIP Lounge Alpha',
        startTime: createTime(-35),
        endTime: createTime(25), // 25 mins left
        durationMinutes: 60,
        playerCount: 4,
        pricingType: '60m',
        baseCost: 26,
        extensions: [],
        addOns: [
          { item: INITIAL_CONCESSIONS[4], quantity: 1 },
          { item: INITIAL_CONCESSIONS[7], quantity: 1 }
        ],
        discountAmount: 0,
        notes: 'FIFA 24 2v2 Tournament mode',
        isWalkIn: false
      },
      lastMaintenanceDate: '2026-08-05',
      maintenanceNotes: 'Cleaned intake fans and recalibrated thumbsticks on 4 controllers.',
      totalPlayHours: 512,
      totalRevenue: 11450
    },
    {
      id: 'st-6',
      name: 'Xbox Series X VIP Lounge Beta',
      code: 'CON-02',
      category: 'Console Lounge',
      description: 'Lounge suite with Xbox Series X and Game Pass Ultimate library featuring 400+ titles and 4 Elite Series 2 controllers.',
      image: 'https://images.unsplash.com/photo-1605810230434-7631ac76ec81?w=800&auto=format&fit=crop&q=80',
      specs: ['Xbox Series X 1TB', '75" LG C3 OLED 4K', '4x Xbox Elite Series 2 Controllers', 'RGB Ambient Backlighting'],
      games: ['Halo Infinite', 'Forza Horizon 5', 'Party Animals', 'Gang Beasts', 'Overcooked! All You Can Eat', 'WWE 2K24', 'Street Fighter 6'],
      minPlayers: 1,
      maxPlayers: 4,
      pricing: { rate15m: 8, rate30m: 15, rate60m: 26, rateSession: 18 },
      status: 'available',
      currentSession: null,
      lastMaintenanceDate: '2026-08-11',
      maintenanceNotes: 'Updated console software and checked HDMI 2.1 cable.',
      totalPlayHours: 460,
      totalRevenue: 10200
    },
    {
      id: 'st-7',
      name: 'Tournament 9ft Billiard Table #1',
      code: 'POOL-01',
      category: 'Pool / Billiards',
      description: 'Custom diamond tournament 9-foot slate billiard table with Simonis 860 Tournament Blue felt, Predator carbon cues, and laser overhead lamp.',
      image: 'https://images.unsplash.com/photo-1588865198282-520e791d21bf?w=800&auto=format&fit=crop&q=80',
      specs: ['9ft Diamond Pro Slate', 'Simonis 860 Tournament Cloth', 'Aramith Pro Cup TV Balls', 'Predator Revo Carbon Cues'],
      games: ['8-Ball Standard', '9-Ball Rotation', 'Straight Pool (14.1)', 'Cutthroat 3-Player', 'Snooker mini'],
      minPlayers: 1,
      maxPlayers: 6,
      pricing: { rate15m: 8, rate30m: 14, rate60m: 24, rateSession: 22 },
      status: 'occupied',
      currentSession: {
        sessionId: 'sess-104',
        customerName: 'Elena Rostova',
        customerPhone: '(555) 789-0123',
        customerEmail: 'elena.r@example.com',
        stationId: 'st-7',
        stationName: 'Tournament 9ft Billiard Table #1',
        startTime: createTime(-15),
        endTime: createTime(45), // 45 mins left
        durationMinutes: 60,
        playerCount: 2,
        pricingType: '60m',
        baseCost: 24,
        extensions: [],
        addOns: [
          { item: INITIAL_CONCESSIONS[2], quantity: 2 }
        ],
        discountAmount: 0,
        notes: 'Friend 8-ball match',
        isWalkIn: true
      },
      lastMaintenanceDate: '2026-08-01',
      maintenanceNotes: 'Brushed and vacuumed slate felt, re-tipped 4 house cue sticks.',
      totalPlayHours: 620,
      totalRevenue: 13800
    },
    {
      id: 'st-8',
      name: 'Tournament 9ft Billiard Table #2',
      code: 'POOL-02',
      category: 'Pool / Billiards',
      description: 'Second championship slate table with overhead electronic scoreboard and spectator bar seating.',
      image: 'https://images.unsplash.com/photo-1615800098779-1be32e60cca3?w=800&auto=format&fit=crop&q=80',
      specs: ['9ft Brunswick Gold Crown Slate', 'Simonis 860 Red Felt', 'Aramith Black Ball Set', 'Digital Wireless Scoreboard'],
      games: ['8-Ball', '9-Ball', '10-Ball Tournament', 'One Pocket', 'Bank Pool'],
      minPlayers: 1,
      maxPlayers: 6,
      pricing: { rate15m: 8, rate30m: 14, rate60m: 24, rateSession: 22 },
      status: 'available',
      currentSession: null,
      lastMaintenanceDate: '2026-08-03',
      maintenanceNotes: 'Leveled table feet with digital spirit level.',
      totalPlayHours: 580,
      totalRevenue: 12900
    },
    {
      id: 'st-9',
      name: 'Retro Arcade & Pinball Vault',
      code: 'ARC-01',
      category: 'Arcade & Rhythm',
      description: '4-Player Japanese Candy Cabs & Stern Godzilla Premium Pinball with unlimited free-play mode.',
      image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&auto=format&fit=crop&q=80',
      specs: ['Sanwa JLF Joysticks & Buttons', 'Stern Godzilla Premium Pinball', 'Pac-Man Battle Royale 4P', 'Viewlix 32" HD Cab'],
      games: ['Street Fighter III: 3rd Strike', 'Tekken 5: Dark Resurrection', 'Pac-Man 4P Battle', 'Metal Slug 3', 'Godzilla Pinball', 'The Simpsons Arcade'],
      minPlayers: 1,
      maxPlayers: 4,
      pricing: { rate15m: 6, rate30m: 10, rate60m: 18, rateSession: 15 },
      status: 'available',
      currentSession: null,
      lastMaintenanceDate: '2026-08-09',
      maintenanceNotes: 'Lubricated pinball flipper coils and dusted CRT monitor bezels.',
      totalPlayHours: 490,
      totalRevenue: 7350
    },
    {
      id: 'st-10',
      name: 'Rhythm Stage (DDR & Sound Voltex)',
      code: 'ARC-02',
      category: 'Arcade & Rhythm',
      description: 'Dance Dance Revolution A20+ 55" gold cabinet with stage bar and Sound Voltex Valkyrie model 120Hz.',
      image: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800&auto=format&fit=crop&q=80',
      specs: ['DDR A20+ Stage Sensor Mod', 'Sound Voltex Valkyrie Model 120Hz', 'Subwoofer Bass Floor Plate', 'Industrial Fan Cooling'],
      games: ['Dance Dance Revolution A20+', 'Sound Voltex: Exceed Gear', 'Beatmania IIDX', 'Taiko no Tatsujin'],
      minPlayers: 1,
      maxPlayers: 2,
      pricing: { rate15m: 7, rate30m: 12, rate60m: 22, rateSession: 16 },
      status: 'maintenance',
      currentSession: null,
      lastMaintenanceDate: '2026-08-16',
      maintenanceNotes: 'Up arrow pad sensor bracket replacement in progress. Scheduled to finish at 3:00 PM.',
      totalPlayHours: 360,
      totalRevenue: 6480
    }
  ];
}

export function getInitialBookings(): Booking[] {
  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  return [
    {
      id: 'bk-1001',
      confirmationCode: 'NX-8921',
      stationId: 'st-1',
      stationName: 'VR Odyssey Pod Alpha',
      category: 'VR Pod',
      customerName: 'Marcus Vance',
      customerEmail: 'marcus.v@example.com',
      customerPhone: '(555) 234-5678',
      date: today,
      timeSlot: '14:00',
      durationMinutes: 45,
      playerCount: 1,
      totalPrice: 34.00,
      status: 'active',
      createdAt: new Date(Date.now() - 172800000).toISOString(),
      paymentMethod: 'credit_card',
      paymentStatus: 'paid',
      specialRequests: 'Prefers Half-Life Alyx saves loaded'
    },
    {
      id: 'bk-1002',
      confirmationCode: 'NX-4109',
      stationId: 'st-5',
      stationName: 'PS5 Pro VIP Lounge Alpha',
      category: 'Console Lounge',
      customerName: 'Alex Rivera & Crew',
      customerEmail: 'alex.rivera@example.com',
      customerPhone: '(555) 432-1098',
      date: today,
      timeSlot: '14:00',
      durationMinutes: 60,
      playerCount: 4,
      totalPrice: 26.00,
      status: 'active',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      paymentMethod: 'apple_pay',
      paymentStatus: 'paid',
      specialRequests: '4 Controllers for EA Sports FC'
    },
    {
      id: 'bk-1003',
      confirmationCode: 'NX-7734',
      stationId: 'st-3',
      stationName: 'Apex F1 Pro Motion Rig 1',
      category: 'Racing Simulator',
      customerName: 'Jordan Sparks',
      customerEmail: 'jordan.s@example.com',
      customerPhone: '(555) 345-9876',
      date: today,
      timeSlot: '17:00',
      durationMinutes: 60,
      playerCount: 1,
      totalPrice: 32.00,
      status: 'confirmed',
      createdAt: new Date(Date.now() - 43200000).toISOString(),
      paymentMethod: 'credit_card',
      paymentStatus: 'paid',
      specialRequests: 'Manual paddle shift mode'
    },
    {
      id: 'bk-1004',
      confirmationCode: 'NX-2204',
      stationId: 'st-2',
      stationName: 'VR Odyssey Pod Beta',
      category: 'VR Pod',
      customerName: 'Samantha Ray',
      customerEmail: 'sam.ray@example.com',
      customerPhone: '(555) 876-5432',
      date: today,
      timeSlot: '18:30',
      durationMinutes: 30,
      playerCount: 2,
      totalPrice: 22.00,
      status: 'confirmed',
      createdAt: new Date(Date.now() - 25000000).toISOString(),
      paymentMethod: 'loyalty_points',
      paymentStatus: 'paid',
      specialRequests: 'Beat Saber Duel setup'
    },
    {
      id: 'bk-1005',
      confirmationCode: 'NX-9051',
      stationId: 'st-7',
      stationName: 'Tournament 9ft Billiard Table #1',
      category: 'Pool / Billiards',
      customerName: 'Lucas Grey',
      customerEmail: 'lucas.g@example.com',
      customerPhone: '(555) 555-0199',
      date: tomorrow,
      timeSlot: '19:00',
      durationMinutes: 60,
      playerCount: 4,
      totalPrice: 24.00,
      status: 'confirmed',
      createdAt: new Date().toISOString(),
      paymentMethod: 'credit_card',
      paymentStatus: 'paid'
    }
  ];
}

export function getInitialQueue(): QueueEntry[] {
  const now = new Date();
  return [
    {
      id: 'q-1',
      customerName: 'Tyler Brooks',
      customerPhone: '(555) 901-2233',
      partySize: 2,
      requestedCategory: 'VR Pod',
      preferredStationId: 'st-1',
      joinedAt: new Date(now.getTime() - 12 * 60000).toISOString(),
      estimatedWaitMinutes: 15,
      status: 'waiting',
      notes: 'Wants Beat Saber 2-player'
    },
    {
      id: 'q-2',
      customerName: 'Chloe Bennett',
      customerPhone: '(555) 443-8877',
      partySize: 1,
      requestedCategory: 'Racing Simulator',
      joinedAt: new Date(now.getTime() - 6 * 60000).toISOString(),
      estimatedWaitMinutes: 8,
      status: 'waiting',
      notes: 'Any F1 rig'
    }
  ];
}

export function getInitialMaintenanceRecords(): MaintenanceRecord[] {
  return [
    {
      id: 'm-1',
      stationId: 'st-10',
      stationName: 'Rhythm Stage (DDR & Sound Voltex)',
      serviceDate: '2026-08-16',
      technician: 'Kenji Sato (ArcadeTech LLC)',
      description: 'Replacing Up-arrow optic sensor and checking grounding loop.',
      cost: 140,
      status: 'Pending'
    },
    {
      id: 'm-2',
      stationId: 'st-3',
      stationName: 'Apex F1 Pro Motion Rig 1',
      serviceDate: '2026-08-14',
      technician: 'Dave Miller (SimWorks)',
      description: 'Full hydraulic actuator oil seal flush and load cell recalibration.',
      cost: 210,
      status: 'Completed'
    },
    {
      id: 'm-3',
      stationId: 'st-7',
      stationName: 'Tournament 9ft Billiard Table #1',
      serviceDate: '2026-08-01',
      technician: 'Bill Ross (Championship Billiards)',
      description: 'Replaced chalk tips on 4 cues and conditioned Simonis cloth.',
      cost: 95,
      status: 'Completed'
    },
    {
      id: 'm-4',
      stationId: 'st-1',
      stationName: 'VR Odyssey Pod Alpha',
      serviceDate: '2026-08-10',
      technician: 'Staff In-House',
      description: 'Deep optical sanitizer wash, cable suspension bungee replacement.',
      cost: 45,
      status: 'Completed'
    }
  ];
}

export function getInitialReceipts(): BillReceipt[] {
  return [
    {
      receiptId: 'REC-20260817-001',
      transactionDate: '2026-08-17 11:45',
      customerName: 'Samira Patel',
      customerPhone: '(555) 777-1234',
      stationName: 'VR Odyssey Pod Beta',
      stationCode: 'VR-02',
      startTime: '10:45 AM',
      endTime: '11:45 AM',
      durationMinutes: 60,
      timeCharge: 38.00,
      extensionCharges: 0,
      items: [
        { name: 'Monster Energy 250ml', quantity: 2, unitPrice: 3.50, total: 7.00 },
        { name: 'Gourmet Movie-Style Popcorn', quantity: 1, unitPrice: 4.00, total: 4.00 }
      ],
      itemsSubtotal: 11.00,
      subtotal: 49.00,
      tax: 3.92,
      discount: 0,
      total: 52.92,
      paymentMethod: 'Credit Card (Visa ···· 4412)',
      staffName: 'Devon K. (Front Desk)',
      loyaltyPointsEarned: 52
    },
    {
      receiptId: 'REC-20260817-002',
      transactionDate: '2026-08-17 12:50',
      customerName: 'Nathan Drake',
      customerPhone: '(555) 654-3210',
      stationName: 'Apex F1 Pro Motion Rig 2',
      stationCode: 'SIM-02',
      startTime: '12:00 PM',
      endTime: '12:45 PM',
      durationMinutes: 45,
      timeCharge: 18.00,
      extensionCharges: 10.00,
      items: [
        { name: 'Mountain Dew', quantity: 1, unitPrice: 3.00, total: 3.00 }
      ],
      itemsSubtotal: 3.00,
      subtotal: 31.00,
      tax: 2.48,
      discount: 5.00,
      total: 28.48,
      paymentMethod: 'Apple Pay',
      staffName: 'Devon K. (Front Desk)',
      loyaltyPointsEarned: 28
    },
    {
      receiptId: 'REC-20260817-003',
      transactionDate: '2026-08-17 13:30',
      customerName: 'Jessica Wu & Friends',
      stationName: 'PS5 Pro VIP Lounge Alpha',
      stationCode: 'CON-01',
      startTime: '12:30 PM',
      endTime: '01:30 PM',
      durationMinutes: 60,
      timeCharge: 26.00,
      extensionCharges: 0,
      items: [
        { name: 'VIP Combo (2 Drinks + Popcorn + Nachos)', quantity: 1, unitPrice: 13.50, total: 13.50 }
      ],
      itemsSubtotal: 13.50,
      subtotal: 39.50,
      tax: 3.16,
      discount: 0,
      total: 42.66,
      paymentMethod: 'Cash',
      staffName: 'Sarah M. (Floor Lead)',
      loyaltyPointsEarned: 42
    }
  ];
}

class StoreManager {
  private data: GameStoreData;

  constructor() {
    this.data = this.loadData();
  }

  private loadData(): GameStoreData {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }

      if (fs.existsSync(DATA_FILE)) {
        const content = fs.readFileSync(DATA_FILE, 'utf-8');
        return JSON.parse(content);
      }
    } catch (e) {
      console.error('Failed to load existing data file, initializing fresh state:', e);
    }

    const initialData: GameStoreData = {
      stations: getInitialStations(),
      bookings: getInitialBookings(),
      queue: getInitialQueue(),
      concessions: INITIAL_CONCESSIONS,
      customers: INITIAL_CUSTOMERS,
      maintenanceRecords: getInitialMaintenanceRecords(),
      receipts: getInitialReceipts()
    };

    this.saveDataDirect(initialData);
    return initialData;
  }

  private saveDataDirect(dataToSave: GameStoreData) {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(DATA_FILE, JSON.stringify(dataToSave, null, 2), 'utf-8');
    } catch (e) {
      console.error('Error saving data to disk:', e);
    }
  }

  public save() {
    this.saveDataDirect(this.data);
  }

  public getData(): GameStoreData {
    return this.data;
  }

  public resetToDefault() {
    this.data = {
      stations: getInitialStations(),
      bookings: getInitialBookings(),
      queue: getInitialQueue(),
      concessions: INITIAL_CONCESSIONS,
      customers: INITIAL_CUSTOMERS,
      maintenanceRecords: getInitialMaintenanceRecords(),
      receipts: getInitialReceipts()
    };
    this.save();
    return this.data;
  }
}

export const store = new StoreManager();
