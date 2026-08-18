export type StationCategory = 
  | 'VR Pod'
  | 'Racing Simulator'
  | 'Console Lounge'
  | 'Pool / Billiards'
  | 'Arcade & Rhythm';

export type StationStatus = 'available' | 'occupied' | 'maintenance' | 'reserved';

export interface StationPricing {
  rate15m: number;
  rate30m: number;
  rate60m: number;
  rateSession: number;
}

export interface ConcessionItem {
  id: string;
  name: string;
  category: 'Drinks' | 'Snacks' | 'Combos' | 'Merch';
  price: number;
  image?: string;
  inStock: boolean;
}

export interface SessionAddOn {
  item: ConcessionItem;
  quantity: number;
}

export interface ActiveSession {
  sessionId: string;
  bookingId?: string;
  customerName: string;
  customerPhone?: string;
  customerEmail?: string;
  stationId: string;
  stationName: string;
  startTime: string; // ISO string
  endTime: string; // ISO string
  durationMinutes: number;
  playerCount: number;
  pricingType: '15m' | '30m' | '60m' | 'session' | 'custom';
  baseCost: number;
  extensions: Array<{ minutes: number; cost: number; addedAt: string }>;
  addOns: SessionAddOn[];
  discountAmount: number;
  discountReason?: string;
  notes?: string;
  isWalkIn: boolean;
}

export interface MaintenanceRecord {
  id: string;
  stationId: string;
  stationName: string;
  serviceDate: string;
  technician: string;
  description: string;
  cost?: number;
  status: 'Completed' | 'Pending' | 'Scheduled';
}

export interface Station {
  id: string;
  name: string;
  code: string;
  category: StationCategory;
  description: string;
  image: string;
  specs: string[];
  games: string[];
  minPlayers: number;
  maxPlayers: number;
  pricing: StationPricing;
  status: StationStatus;
  currentSession?: ActiveSession | null;
  lastMaintenanceDate: string;
  maintenanceNotes?: string;
  totalPlayHours: number;
  totalRevenue: number;
}

export interface Booking {
  id: string;
  confirmationCode: string;
  stationId: string;
  stationName: string;
  category: StationCategory;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // HH:mm (e.g. "14:00")
  durationMinutes: number;
  playerCount: number;
  totalPrice: number;
  status: 'confirmed' | 'active' | 'completed' | 'cancelled' | 'no-show';
  createdAt: string;
  paymentMethod: 'credit_card' | 'cash' | 'apple_pay' | 'loyalty_points';
  paymentStatus: 'paid' | 'pending';
  specialRequests?: string;
  receiptId?: string;
}

export interface QueueEntry {
  id: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  partySize: number;
  requestedCategory: StationCategory | 'Any Available';
  preferredStationId?: string;
  joinedAt: string;
  estimatedWaitMinutes: number;
  status: 'waiting' | 'notified' | 'seated' | 'cancelled';
  notes?: string;
}

export interface LoyaltyReward {
  id: string;
  name: string;
  pointsCost: number;
  discountType: 'percent' | 'fixed' | 'free_item' | 'free_time';
  value: number; // e.g. 20 for 20%, or 5 for $5, or 15 for 15m
  description: string;
}

export interface CustomerProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar?: string;
  tier: 'Rookie' | 'Pro Gamer' | 'VIP Legend';
  points: number;
  totalVisits: number;
  currentPunchCard: number; // 0 to 5
  freeRewardsEarned: number;
  favoriteStationCategory?: StationCategory;
  createdAt: string;
}

export interface BillReceipt {
  receiptId: string;
  transactionDate: string;
  customerName: string;
  customerPhone?: string;
  stationName: string;
  stationCode: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  timeCharge: number;
  extensionCharges: number;
  items: Array<{ name: string; quantity: number; unitPrice: number; total: number }>;
  itemsSubtotal: number;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  paymentMethod: string;
  staffName: string;
  loyaltyPointsEarned: number;
}
