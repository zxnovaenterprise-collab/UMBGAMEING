import React, { useState } from 'react';
import { Station, StationCategory, Booking } from '../types';
import { formatCurrency, formatTimeSlotDisplay } from '../utils/formatters';
import {
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  Gamepad2,
  Users,
  Search,
  Filter,
  Sparkles,
  Zap,
  ArrowRight,
  Flame,
  Tv,
  Check
} from 'lucide-react';

interface SlotAvailabilityMatrixProps {
  stations: Station[];
  bookings: Booking[];
  onSelectStationSlot: (station: Station, date: string, timeSlot: string) => void;
  onOpenQueue: (preferredCategory?: StationCategory) => void;
}

export const SlotAvailabilityMatrix: React.FC<SlotAvailabilityMatrixProps> = ({
  stations,
  bookings,
  onSelectStationSlot,
  onOpenQueue
}) => {
  const todayStr = new Date().toISOString().split('T')[0];
  const tomorrowStr = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [timeFilter, setTimeFilter] = useState<'all' | 'afternoon' | 'evening' | 'night'>('all');

  // Standard Mall gaming slots
  const allTimeSlots = [
    '10:00', '10:30', '11:00', '11:30',
    '12:00', '12:30', '13:00', '13:30',
    '14:00', '14:30', '15:00', '15:30',
    '16:00', '16:30', '17:00', '17:30',
    '18:00', '18:30', '19:00', '19:30',
    '20:00', '20:30', '21:00', '21:30'
  ];

  // Filter slots based on timeFilter
  const filteredTimeSlots = allTimeSlots.filter(slot => {
    const hour = parseInt(slot.split(':')[0], 10);
    if (timeFilter === 'afternoon') return hour >= 12 && hour < 17;
    if (timeFilter === 'evening') return hour >= 17 && hour < 20;
    if (timeFilter === 'night') return hour >= 20;
    return true;
  });

  // Filter stations
  const filteredStations = stations.filter(station => {
    if (selectedCategory !== 'All' && station.category !== selectedCategory) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = station.name.toLowerCase().includes(q);
      const matchCode = station.code.toLowerCase().includes(q);
      const matchGame = station.games.some(g => g.toLowerCase().includes(q));
      if (!matchName && !matchCode && !matchGame) return false;
    }
    return true;
  });

  // Check if a station is booked for a specific date and time slot
  const getSlotStatus = (station: Station, slotTime: string) => {
    if (station.status === 'maintenance') {
      return { status: 'maintenance', label: 'Under Maintenance', color: 'bg-rose-950/40 text-rose-400 border-rose-800/40' };
    }

    // Check confirmed bookings
    const isBooked = bookings.some(
      b => b.stationId === station.id && b.date === selectedDate && b.timeSlot === slotTime && b.status === 'confirmed'
    );

    if (isBooked) {
      return { status: 'booked', label: 'Reserved', color: 'bg-slate-800 text-slate-400 border-slate-700/60' };
    }

    // Check if live station is currently occupied right now (for current time)
    const currentHour = new Date().getHours();
    const currentMin = new Date().getMinutes();
    const [slotH, slotM] = slotTime.split(':').map(Number);

    if (selectedDate === todayStr && station.status === 'occupied') {
      // If slot is within the current active session hour
      if (slotH === currentHour || (slotH === currentHour + 1 && currentMin > 30)) {
        return { status: 'live_play', label: 'Live Session in Play', color: 'bg-amber-950/50 text-amber-300 border-amber-800/50' };
      }
    }

    return { status: 'available', label: 'Open / Available', color: 'bg-emerald-950/40 text-emerald-300 hover:bg-emerald-900/60 border-emerald-800/50' };
  };

  const categories = ['All', ...Array.from(new Set(stations.map(s => s.category)))];

  // Quick stats
  const totalOpenSlots = filteredStations.reduce((acc, st) => {
    if (st.status === 'maintenance') return acc;
    const availableForStation = filteredTimeSlots.filter(
      slot => getSlotStatus(st, slot).status === 'available'
    ).length;
    return acc + availableForStation;
  }, 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Top Banner & Online Slot Matrix Header */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white border border-slate-800 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 text-xs font-mono font-bold border border-cyan-500/30">
              <Sparkles className="w-3.5 h-3.5 text-cyan-300 animate-pulse" />
              LIVE NEXUS SCHEDULE RADAR
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Real-Time Slot Availability Explorer
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
              Inspect live availability across all VR pods, racing simulators, consoles, and gaming rigs. Select any open slot to reserve instantly with instant pass generation.
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="flex items-center gap-3 bg-slate-950/70 p-3 rounded-2xl border border-slate-800 shrink-0">
            <div className="px-3 text-center border-r border-slate-800">
              <div className="text-xl sm:text-2xl font-black text-cyan-400 font-mono">{totalOpenSlots}</div>
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Available Slots</div>
            </div>
            <div className="px-3 text-center">
              <div className="text-xl sm:text-2xl font-black text-emerald-400 font-mono">
                {stations.filter(s => s.status === 'available').length}/{stations.length}
              </div>
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Rigs Free Now</div>
            </div>
          </div>
        </div>

        {/* Date Selector & Slot Filter Bar */}
        <div className="mt-6 pt-6 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-semibold flex items-center gap-1.5 mr-1">
              <Calendar className="w-4 h-4 text-indigo-400" />
              Target Date:
            </span>
            <button
              type="button"
              onClick={() => setSelectedDate(todayStr)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                selectedDate === todayStr
                  ? 'bg-cyan-400 text-slate-950 shadow-md shadow-cyan-400/20'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              Today ({new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })})
            </button>
            <button
              type="button"
              onClick={() => setSelectedDate(tomorrowStr)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                selectedDate === tomorrowStr
                  ? 'bg-cyan-400 text-slate-950 shadow-md shadow-cyan-400/20'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              Tomorrow
            </button>
            <input
              type="date"
              value={selectedDate}
              min={todayStr}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-slate-800 text-white text-xs px-3 py-1.5 rounded-xl border border-slate-700 font-medium focus:outline-hidden focus:border-cyan-400"
            />
          </div>

          {/* Time of day filters */}
          <div className="flex items-center gap-1.5 bg-slate-950/80 p-1 rounded-xl border border-slate-800 text-xs">
            <button
              onClick={() => setTimeFilter('all')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all ${
                timeFilter === 'all' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              All Slots (10AM - 10PM)
            </button>
            <button
              onClick={() => setTimeFilter('afternoon')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all ${
                timeFilter === 'afternoon' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Afternoon (12-5 PM)
            </button>
            <button
              onClick={() => setTimeFilter('evening')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all ${
                timeFilter === 'evening' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Prime (5-8 PM) 🔥
            </button>
            <button
              onClick={() => setTimeFilter('night')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all ${
                timeFilter === 'night' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Night (8-10 PM)
            </button>
          </div>
        </div>
      </div>

      {/* Search & Category Filter Pills */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3 sm:p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search stations, VR pods, games..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 rounded-xl border border-slate-200 font-medium focus:outline-hidden focus:ring-2 focus:ring-indigo-600/20"
          />
        </div>

        {/* Categories */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-xs font-semibold px-2 text-slate-600">
        <span className="text-slate-400 uppercase tracking-wider text-[11px]">Legend:</span>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-emerald-500/20" />
          <span>Open (Click to Book)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-amber-500 ring-2 ring-amber-500/20" />
          <span>In Session (Busy)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-slate-400" />
          <span>Reserved / Booked</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-rose-500" />
          <span>Maintenance</span>
        </div>
      </div>

      {/* Stations Availability Cards & Grid */}
      <div className="space-y-4">
        {filteredStations.map(station => {
          const isMaintenance = station.status === 'maintenance';
          return (
            <div
              key={station.id}
              className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow"
            >
              {/* Station Info Row */}
              <div className="p-4 sm:p-5 bg-slate-900 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-cyan-400/10 border border-cyan-400/20 flex items-center justify-center text-cyan-400 font-mono font-black text-sm">
                    {station.code}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-black text-white">{station.name}</h3>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/10 text-slate-300">
                        {station.category}
                      </span>
                    </div>
                    <div className="text-xs text-slate-300 flex items-center gap-2 mt-0.5">
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-cyan-400" />
                        {station.minPlayers}-{station.maxPlayers} Players
                      </span>
                      <span>•</span>
                      <span>From {formatCurrency(station.pricing.rate30m)} / 30m</span>
                    </div>
                  </div>
                </div>

                {/* Status Indicator */}
                <div className="flex items-center gap-2 self-end sm:self-auto">
                  {isMaintenance ? (
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                      Under Maintenance
                    </span>
                  ) : station.status === 'occupied' ? (
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                      Session Live Now
                    </span>
                  ) : (
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400" />
                      Station Ready
                    </span>
                  )}
                </div>
              </div>

              {/* Slots Timeline Grid */}
              <div className="p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
                  <span>Available Time Slots for {selectedDate}:</span>
                  <span className="text-indigo-600">Click any green slot to reserve</span>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2">
                  {filteredTimeSlots.map(slot => {
                    const slotInfo = getSlotStatus(station, slot);
                    const isAvailable = slotInfo.status === 'available';

                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={!isAvailable}
                        onClick={() => {
                          if (isAvailable) {
                            onSelectStationSlot(station, selectedDate, slot);
                          }
                        }}
                        className={`p-2 rounded-xl text-xs font-bold text-center border transition-all relative group ${
                          isAvailable
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-600 hover:text-white hover:shadow-md hover:scale-105 active:scale-95 cursor-pointer'
                            : slotInfo.status === 'live_play'
                            ? 'bg-amber-50 text-amber-800 border-amber-200 cursor-not-allowed opacity-80'
                            : slotInfo.status === 'maintenance'
                            ? 'bg-rose-50 text-rose-700 border-rose-200 cursor-not-allowed opacity-50'
                            : 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed opacity-60'
                        }`}
                        title={`${station.name} - ${slot} (${slotInfo.label})`}
                      >
                        <div>{formatTimeSlotDisplay(slot)}</div>
                        <div className="text-[9px] font-normal uppercase tracking-wider truncate mt-0.5">
                          {isAvailable ? 'Reserve' : slotInfo.label}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Popular Games quick tag */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 text-xs text-slate-500">
                  <div className="flex items-center gap-1.5 truncate">
                    <Gamepad2 className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                    <span className="font-semibold text-slate-700">Pre-loaded:</span>
                    <span className="truncate">{station.games.slice(0, 4).join(', ')}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectStationSlot(station, selectedDate, filteredTimeSlots[0] || '12:00')}
                    className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 shrink-0"
                  >
                    <span>Full Booking Options</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Virtual Queue Fallback Banner */}
      <div className="bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-amber-500/10 rounded-3xl p-6 border border-amber-500/20 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center sm:text-left">
          <h4 className="text-base font-black text-amber-900">Are All Favorite Times Taken?</h4>
          <p className="text-xs text-amber-800">
            Join the Nexus Virtual Waitlist right from your phone. We will ping your SMS pass as soon as your preferred gaming rig frees up!
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenQueue()}
          className="py-3 px-6 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-md transition-all active:scale-95 shrink-0"
        >
          Join Virtual Queue
        </button>
      </div>

    </div>
  );
};
