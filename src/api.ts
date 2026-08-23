import { 
  Station, 
  Booking, 
  QueueEntry, 
  ConcessionItem, 
  CustomerProfile, 
  MaintenanceRecord, 
  BillReceipt 
} from './types';

export interface AnalyticsData {
  today: {
    totalRevenue: number;
    totalBookings: number;
    activeOccupancyRate: number;
    occupiedStations: number;
    totalStations: number;
    avgSpendPerVisit: number;
    repeatCustomerRate: number;
    totalPlayHours: number;
  };
  revenueByStation: Array<{
    name: string;
    code: string;
    category: string;
    playHours: number;
    revenue: number;
    occupancy: string;
  }>;
  hourlyData: Array<{
    hour: string;
    revenue: number;
    bookings: number;
  }>;
  categoryPopularity: Array<{
    category: string;
    share: number;
    revenue: number;
    sessions: number;
  }>;
  popularGames: Array<{
    name: string;
    category: string;
    playCount: number;
    rating: number;
  }>;
  recentReceipts: BillReceipt[];
}

export const api = {
  // Stations
  async getStations(): Promise<Station[]> {
    const res = await fetch('/api/stations');
    if (!res.ok) throw new Error('Failed to fetch stations');
    return res.json();
  },

  async updateStationStatus(id: string, status: string, maintenanceNotes?: string, technician?: string): Promise<Station> {
    const res = await fetch(`/api/stations/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, maintenanceNotes, technician })
    });
    if (!res.ok) throw new Error('Failed to update station status');
    return res.json();
  },

  async toggleMaintenance(id: string, status: string, maintenanceNotes?: string, technician?: string): Promise<Station> {
    return this.updateStationStatus(id, status, maintenanceNotes, technician);
  },

  // Sessions & POS
  async startWalkIn(params: {
    stationId: string;
    customerName: string;
    customerPhone?: string;
    customerEmail?: string;
    durationMinutes: number;
    pricingType: string;
    playerCount: number;
    notes?: string;
  }) {
    const res = await fetch('/api/sessions/walk-in', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to start walk-in session');
    }
    return res.json();
  },

  async extendSession(stationId: string, minutes: number) {
    const res = await fetch(`/api/sessions/${stationId}/extend`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ minutes })
    });
    if (!res.ok) throw new Error('Failed to extend session');
    return res.json();
  },

  async addConcessionToSession(stationId: string, itemId: string, quantity: number = 1) {
    const res = await fetch(`/api/sessions/${stationId}/add-on`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ itemId, quantity })
    });
    if (!res.ok) throw new Error('Failed to add concession item');
    return res.json();
  },

  async checkoutSession(stationId: string, params: {
    paymentMethod: string;
    staffName?: string;
    discountAmount?: number;
    discountReason?: string;
  }): Promise<{ success: boolean; receipt: BillReceipt; station: Station }> {
    const res = await fetch(`/api/sessions/${stationId}/checkout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Checkout failed');
    }
    return res.json();
  },

  async checkoutStation(params: {
    stationId: string;
    paymentMethod: string;
    discountApplied?: number;
    discountReason?: string;
    staffName?: string;
  }): Promise<BillReceipt> {
    const result = await this.checkoutSession(params.stationId, {
      paymentMethod: params.paymentMethod,
      staffName: params.staffName,
      discountAmount: params.discountApplied,
      discountReason: params.discountReason
    });
    return result.receipt;
  },

  async transferSession(stationId: string, targetStationId: string) {
    const res = await fetch(`/api/sessions/${stationId}/transfer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetStationId })
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Station transfer failed');
    }
    return res.json();
  },

  // Bookings
  async getBookings(date?: string): Promise<Booking[]> {
    const url = date ? `/api/bookings?date=${date}` : '/api/bookings';
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch bookings');
    return res.json();
  },

  async createBooking(bookingData: Partial<Booking>): Promise<Booking> {
    const res = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bookingData)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to create booking');
    }
    return res.json();
  },

  async checkInBooking(id: string) {
    const res = await fetch(`/api/bookings/${id}/check-in`, {
      method: 'POST'
    });
    if (!res.ok) throw new Error('Failed to check in booking');
    return res.json();
  },

  async cancelBooking(id: string) {
    const res = await fetch(`/api/bookings/${id}/cancel`, {
      method: 'PATCH'
    });
    if (!res.ok) throw new Error('Failed to cancel booking');
    return res.json();
  },

  // Virtual Queue
  async getQueue(): Promise<QueueEntry[]> {
    const res = await fetch('/api/queue');
    if (!res.ok) throw new Error('Failed to fetch queue');
    return res.json();
  },

  async joinQueue(entryData: Partial<QueueEntry>): Promise<QueueEntry> {
    const res = await fetch('/api/queue/join', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entryData)
    });
    if (!res.ok) throw new Error('Failed to join queue');
    return res.json();
  },

  async notifyQueueCustomer(id: string) {
    const res = await fetch(`/api/queue/${id}/notify`, { method: 'POST' });
    if (!res.ok) throw new Error('Failed to send notification');
    return res.json();
  },

  async seatQueueCustomer(id: string, stationId: string, durationMinutes: number) {
    const res = await fetch(`/api/queue/${id}/seat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stationId, durationMinutes })
    });
    if (!res.ok) throw new Error('Failed to seat customer');
    return res.json();
  },

  async leaveQueue(id: string) {
    const res = await fetch(`/api/queue/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to leave queue');
    return res.json();
  },

  // Concessions
  async getConcessions(): Promise<ConcessionItem[]> {
    const res = await fetch('/api/concessions');
    if (!res.ok) throw new Error('Failed to fetch concessions');
    return res.json();
  },

  // Customers & Loyalty
  async getCustomers(): Promise<CustomerProfile[]> {
    const res = await fetch('/api/customers');
    if (!res.ok) throw new Error('Failed to fetch customers');
    return res.json();
  },

  async createCustomer(data: Partial<CustomerProfile>): Promise<CustomerProfile> {
    const res = await fetch('/api/customers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to create customer');
    return res.json();
  },

  async punchCard(customerId: string) {
    const res = await fetch(`/api/customers/${customerId}/punch`, { method: 'POST' });
    if (!res.ok) throw new Error('Failed to punch card');
    return res.json();
  },

  async redeemReward(customerId: string, pointsCost: number, rewardName: string) {
    const res = await fetch(`/api/customers/${customerId}/redeem`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pointsCost, rewardName })
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to redeem reward');
    }
    return res.json();
  },

  // Analytics & Maintenance
  async getAnalytics(): Promise<AnalyticsData> {
    const res = await fetch('/api/analytics');
    if (!res.ok) throw new Error('Failed to fetch analytics');
    return res.json();
  },

  async getMaintenanceRecords(): Promise<MaintenanceRecord[]> {
    const res = await fetch('/api/maintenance');
    if (!res.ok) throw new Error('Failed to fetch maintenance records');
    return res.json();
  },

  async addMaintenanceRecord(data: Partial<MaintenanceRecord>): Promise<MaintenanceRecord> {
    const res = await fetch('/api/maintenance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to add maintenance record');
    return res.json();
  },

  async resetDemoData() {
    const res = await fetch('/api/reset', { method: 'POST' });
    if (!res.ok) throw new Error('Failed to reset demo data');
    return res.json();
  }
};
