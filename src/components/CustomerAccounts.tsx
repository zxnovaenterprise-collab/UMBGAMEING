import React, { useState } from 'react';
import { CustomerProfile, Booking, LoyaltyReward } from '../types';
import { api } from '../api';
import { formatCurrency } from '../utils/formatters';
import { QRCodePass } from './QRCodePass';
import confetti from 'canvas-confetti';
import {
  Award,
  Sparkles,
  Gift,
  Star,
  CheckCircle2,
  Calendar,
  Clock,
  User,
  Plus,
  Zap,
  ShoppingBag,
  History,
  ShieldAlert,
  Gamepad2,
  Check
} from 'lucide-react';

interface CustomerAccountsProps {
  customers: CustomerProfile[];
  bookings: Booking[];
  activeCustomer: CustomerProfile | null;
  onSelectCustomer: (customer: CustomerProfile) => void;
  onCustomerUpdated: () => void;
}

const REWARDS_CATALOG: LoyaltyReward[] = [
  {
    id: 'rew-1',
    name: 'Free Monster / Red Bull Energy Drink',
    pointsCost: 60,
    discountType: 'free_item',
    value: 3.5,
    description: 'Complimentary 250ml can of cold gamer energy drink from the bar.'
  },
  {
    id: 'rew-2',
    name: '$5 Concession Voucher (Nachos/Popcorn)',
    pointsCost: 100,
    discountType: 'fixed',
    value: 5.0,
    description: '$5 off any food or snack combo at the front desk.'
  },
  {
    id: 'rew-3',
    name: '15 Minutes Free Extension on Any Station',
    pointsCost: 150,
    discountType: 'free_time',
    value: 15,
    description: 'Add 15 extra minutes to your VR, Racing, or Console session.'
  },
  {
    id: 'rew-4',
    name: 'VIP Lounge Free 30-Minute Pass',
    pointsCost: 250,
    discountType: 'free_time',
    value: 30,
    description: 'Enjoy 30 mins on PS5 Pro or Xbox Series X lounge with friends.'
  }
];

export const CustomerAccounts: React.FC<CustomerAccountsProps> = ({
  customers,
  bookings,
  activeCustomer,
  onSelectCustomer,
  onCustomerUpdated
}) => {
  const [isNewUserModalOpen, setIsNewUserModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newCategory, setNewCategory] = useState<any>('VR Pod');
  const [redeemedNotice, setRedeemedNotice] = useState<string | null>(null);

  const customerBookings = activeCustomer
    ? bookings.filter(b => 
        (activeCustomer.email && b.customerEmail.toLowerCase() === activeCustomer.email.toLowerCase()) ||
        b.customerName.toLowerCase().includes(activeCustomer.name.toLowerCase())
      )
    : [];

  const handlePunchDemo = async () => {
    if (!activeCustomer) return;
    try {
      await api.punchCard(activeCustomer.id);
      onCustomerUpdated();

      try {
        confetti({
          particleCount: 70,
          spread: 80,
          origin: { y: 0.6 }
        });
      } catch (err) {}
    } catch (err: any) {
      alert(err.message || 'Failed to record visit stamp');
    }
  };

  const handleRedeemReward = async (reward: LoyaltyReward) => {
    if (!activeCustomer) return;
    if (activeCustomer.points < reward.pointsCost) {
      alert(`You need ${reward.pointsCost} points for this reward. Current balance: ${activeCustomer.points} pts.`);
      return;
    }

    try {
      await api.redeemReward(activeCustomer.id, reward.pointsCost, reward.name);
      setRedeemedNotice(`🎉 Successfully redeemed: ${reward.name}! Show this confirmation to front desk.`);
      onCustomerUpdated();

      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.6 }
        });
      } catch (err) {}

      setTimeout(() => setRedeemedNotice(null), 6000);
    } catch (err: any) {
      alert(err.message || 'Redemption failed');
    }
  };

  const handleCreateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPhone.trim()) return;

    try {
      const created = await api.createCustomer({
        name: newName.trim(),
        email: newEmail.trim(),
        phone: newPhone.trim(),
        favoriteStationCategory: newCategory
      });

      setIsNewUserModalOpen(false);
      setNewName('');
      setNewEmail('');
      setNewPhone('');
      onSelectCustomer(created);
      onCustomerUpdated();
    } catch (err: any) {
      alert(err.message || 'Error creating member profile');
    }
  };

  if (!activeCustomer) {
    return (
      <div className="text-center py-12">
        <p className="text-sm text-slate-500">Please select a customer profile.</p>
      </div>
    );
  }

  // Punch card status (0 to 5)
  const punches = activeCustomer.currentPunchCard; // 0 to 5

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12 text-slate-800">
      {/* Profile Switcher & Header Bar */}
      <div className="bg-slate-900 text-white p-6 rounded-3xl border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {activeCustomer.avatar ? (
            <img
              src={activeCustomer.avatar}
              alt={activeCustomer.name}
              className="w-14 h-14 rounded-2xl object-cover border-2 border-cyan-400 shadow-md"
            />
          ) : (
            <div className="w-14 h-14 rounded-2xl bg-indigo-600 flex items-center justify-center font-bold text-lg text-white border border-indigo-400">
              {activeCustomer.name.slice(0, 2).toUpperCase()}
            </div>
          )}

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black">{activeCustomer.name}</h1>
              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wider ${
                activeCustomer.tier === 'VIP Legend'
                  ? 'bg-amber-400 text-slate-950 shadow-xs'
                  : activeCustomer.tier === 'Pro Gamer'
                  ? 'bg-cyan-400 text-slate-950'
                  : 'bg-slate-700 text-white'
              }`}>
                ★ {activeCustomer.tier}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              {activeCustomer.email || 'Member'} • {activeCustomer.phone} • Member since {activeCustomer.createdAt}
            </p>
          </div>
        </div>

        {/* Profile Switcher dropdown */}
        <div className="flex items-center gap-2">
          <select
            value={activeCustomer.id}
            onChange={(e) => {
              const c = customers.find(x => x.id === e.target.value);
              if (c) onSelectCustomer(c);
            }}
            className="bg-slate-800 text-white text-xs font-semibold p-2.5 rounded-xl border border-slate-700 focus:outline-hidden"
          >
            {customers.map(c => (
              <option key={c.id} value={c.id}>
                Switch: {c.name} ({c.tier})
              </option>
            ))}
          </select>

          <button
            onClick={() => setIsNewUserModalOpen(true)}
            className="py-2.5 px-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-1 transition-all"
          >
            <Plus className="w-4 h-4" />
            New Member
          </button>
        </div>
      </div>

      {/* Redeemed Banner Notice */}
      {redeemedNotice && (
        <div className="p-4 rounded-2xl bg-emerald-500 text-slate-950 font-bold text-sm shadow-lg flex items-center gap-2 animate-in slide-in-from-top-2">
          <Sparkles className="w-5 h-5 text-slate-950" />
          <span>{redeemedNotice}</span>
        </div>
      )}

      {/* Main Grid: Loyalty Punch Card & Points Hub */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* 1. VISUAL 5-VISIT PUNCH CARD */}
        <div className="lg:col-span-2 bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-indigo-900/50 space-y-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-cyan-400/20 text-cyan-300 text-xs font-bold font-mono uppercase border border-cyan-400/30">
                <Gift className="w-3.5 h-3.5" />
                MALL LOYALTY PUNCH CARD
              </div>
              <h2 className="text-2xl font-black">5-Visit Reward Card</h2>
              <p className="text-xs text-slate-300">
                Every 5th visit unlocks a free 30-minute play pass or 20% off your entire session bill.
              </p>
            </div>

            <div className="text-right bg-white/10 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/10">
              <div className="text-[10px] text-cyan-300 uppercase font-bold">Lifetime Visits</div>
              <div className="text-2xl font-black">{activeCustomer.totalVisits} Completed</div>
            </div>
          </div>

          {/* Punch Slots Grid */}
          <div className="grid grid-cols-5 gap-2 sm:gap-4 pt-2">
            {[1, 2, 3, 4, 5].map((slotNumber) => {
              const isStamped = slotNumber <= punches;
              const isGrandReward = slotNumber === 5;

              return (
                <div
                  key={slotNumber}
                  className={`aspect-square rounded-2xl sm:rounded-3xl border-2 flex flex-col items-center justify-center p-2 text-center transition-all ${
                    isStamped
                      ? isGrandReward
                        ? 'bg-gradient-to-br from-amber-400 to-orange-500 border-amber-300 text-slate-950 shadow-lg shadow-amber-500/30 scale-105 ring-2 ring-amber-400/40 font-black'
                        : 'bg-cyan-400 border-cyan-300 text-slate-950 shadow-md scale-100 font-bold'
                      : 'bg-white/5 border-white/20 text-slate-400'
                  }`}
                >
                  {isStamped ? (
                    isGrandReward ? (
                      <div className="space-y-1">
                        <Award className="w-6 h-6 sm:w-8 sm:h-8 mx-auto text-slate-950 animate-bounce" />
                        <span className="text-[9px] sm:text-[11px] font-black uppercase">REWARD!</span>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <CheckCircle2 className="w-5 h-5 sm:w-7 sm:h-7 mx-auto text-slate-950" />
                        <span className="text-[9px] sm:text-[10px] uppercase">Visit #{slotNumber}</span>
                      </div>
                    )
                  ) : (
                    <div className="space-y-1">
                      {isGrandReward ? (
                        <>
                          <Star className="w-5 h-5 sm:w-7 sm:h-7 mx-auto text-amber-400" />
                          <span className="text-[8px] sm:text-[10px] text-amber-300 font-bold uppercase">5th Free</span>
                        </>
                      ) : (
                        <>
                          <span className="text-lg sm:text-xl font-bold font-mono text-slate-500">#{slotNumber}</span>
                          <span className="text-[8px] sm:text-[9px] block text-slate-500">Stamp</span>
                        </>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Progress & Simulated Punch Action */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-white/10">
            <div className="text-xs text-slate-300">
              <span className="font-bold text-cyan-300">{punches} of 5</span> visits stamped. 
              {punches === 4 ? (
                <span className="text-amber-300 font-bold ml-1">Next visit unlocks your free VIP reward!</span>
              ) : (
                <span className="ml-1">{5 - punches} more visit{5 - punches > 1 ? 's' : ''} until reward.</span>
              )}
            </div>

            <button
              onClick={handlePunchDemo}
              className="py-2.5 px-5 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 hover:from-cyan-300 hover:to-indigo-400 text-slate-950 font-black text-xs shadow-md transition-all flex items-center gap-1.5"
            >
              <Zap className="w-4 h-4 fill-current" />
              Simulate Visit Stamp Check-In
            </button>
          </div>
        </div>

        {/* 2. POINTS BALANCE & TIER CARD */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-slate-500 uppercase">Loyalty Points Bank</span>
              <Award className="w-5 h-5 text-amber-500" />
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-center space-y-1">
              <div className="text-4xl font-black text-slate-900">{activeCustomer.points}</div>
              <div className="text-xs font-bold text-indigo-600">Points Available</div>
              <div className="text-[10px] text-slate-500">Earn 10 points per $1 spent at arena</div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="font-bold text-slate-700 uppercase text-[10px]">Tier Privileges:</div>
              <div className="space-y-1 text-slate-600">
                <div className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Free birthday 60-min gaming session</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Priority virtual queue bypass</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>10% off all concession snacks & drinks</span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-500 text-center font-medium">
            Preferred Rig: <span className="font-bold text-slate-800">{activeCustomer.favoriteStationCategory || 'VR Pod'}</span>
          </div>
        </div>
      </div>

      {/* Rewards Catalog Shop */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
        <div className="flex justify-between items-center pb-2 border-b border-slate-100">
          <div>
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-indigo-600" />
              Redeem Loyalty Perks & Upgrades
            </h3>
            <p className="text-xs text-slate-500">Use your earned points for concessions or free gaming time</p>
          </div>
          <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
            {activeCustomer.points} Points Available
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {REWARDS_CATALOG.map(reward => {
            const canAfford = activeCustomer.points >= reward.pointsCost;

            return (
              <div
                key={reward.id}
                className={`p-4 rounded-2xl border flex flex-col justify-between space-y-3 transition-all ${
                  canAfford ? 'bg-white border-slate-200 shadow-xs hover:border-indigo-300' : 'bg-slate-50 border-slate-200 opacity-60'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex justify-between items-start">
                    <span className="px-2 py-0.5 rounded-lg bg-indigo-100 text-indigo-800 font-mono font-bold text-xs">
                      {reward.pointsCost} PTS
                    </span>
                    <span className="text-[10px] text-slate-500 uppercase font-semibold">
                      Value: {formatCurrency(reward.value)}
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm">{reward.name}</h4>
                  <p className="text-xs text-slate-500 leading-relaxed">{reward.description}</p>
                </div>

                <button
                  onClick={() => handleRedeemReward(reward)}
                  disabled={!canAfford}
                  className={`w-full py-2 px-3 rounded-xl font-bold text-xs transition-all ${
                    canAfford
                      ? 'bg-slate-900 hover:bg-slate-800 text-white shadow-xs'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  {canAfford ? 'Redeem Voucher' : `Need ${reward.pointsCost - activeCustomer.points} more pts`}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Member Past & Upcoming Bookings */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
        <div className="flex justify-between items-center pb-2 border-b border-slate-100">
          <div>
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <History className="w-5 h-5 text-indigo-600" />
              Member Booking History & Digital Passes
            </h3>
            <p className="text-xs text-slate-500">Reservations logged under {activeCustomer.name}</p>
          </div>
          <span className="text-xs font-mono font-bold text-slate-500">
            {customerBookings.length} Bookings
          </span>
        </div>

        {customerBookings.length === 0 ? (
          <div className="py-8 text-center text-slate-400 text-xs">
            No booking history found for this profile yet. Book a session on the customer booking page!
          </div>
        ) : (
          <div className="space-y-3">
            {customerBookings.map(bk => (
              <div
                key={bk.id}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs"
              >
                <div className="flex items-center gap-4">
                  <QRCodePass code={bk.confirmationCode} size={50} />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm">{bk.stationName}</span>
                      <span className={`px-2 py-0.2 rounded-md text-[10px] font-bold uppercase ${
                        bk.status === 'confirmed' ? 'bg-emerald-100 text-emerald-800' : bk.status === 'active' ? 'bg-indigo-100 text-indigo-800' : 'bg-slate-200 text-slate-700'
                      }`}>
                        {bk.status}
                      </span>
                    </div>
                    <div className="text-slate-500 mt-0.5">
                      Pass: <span className="font-mono font-bold text-indigo-600">{bk.confirmationCode}</span> • {bk.date} @ {bk.timeSlot} • {bk.durationMinutes} min
                    </div>
                  </div>
                </div>

                <div className="text-right sm:self-center">
                  <div className="font-black text-slate-900 text-sm">{formatCurrency(bk.totalPrice)}</div>
                  <div className="text-[10px] text-slate-400">{bk.paymentMethod}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* New Member Registration Modal */}
      {isNewUserModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 border border-slate-200">
            <button
              onClick={() => setIsNewUserModalOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-slate-400"
            >
              ✕
            </button>
            <h3 className="text-lg font-black text-slate-900 mb-1">New Member Sign-Up</h3>
            <p className="text-xs text-slate-500 mb-4">
              Get instant 50 welcome bonus loyalty points & a 5-visit reward card.
            </p>

            <form onSubmit={handleCreateCustomer} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Liam Vance"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-hidden"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Phone Number *</label>
                <input
                  type="tel"
                  required
                  placeholder="(555) 000-0000"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-hidden"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Email Address</label>
                <input
                  type="email"
                  placeholder="liam@example.com"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-hidden"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Favorite Game Category</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-white font-medium focus:outline-hidden"
                >
                  <option value="VR Pod">VR Odyssey Pods</option>
                  <option value="Racing Simulator">Apex F1 Motion Rigs</option>
                  <option value="Console Lounge">PS5 / Xbox VIP Lounges</option>
                  <option value="Pool / Billiards">Championship Pool Tables</option>
                  <option value="Arcade & Rhythm">Retro Arcades & DDR</option>
                </select>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold uppercase tracking-wider"
                >
                  Create Member & Activate Punch Card
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
