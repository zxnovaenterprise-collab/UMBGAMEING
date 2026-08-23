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
      return { 
        status: 'maintenance', 
        label: 'Maintenance', 
        color: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-900/50' 
      };
    }

    // Check confirmed bookings
    const isBooked = bookings.some(
      b => b.stationId === station.id && b.date === selectedDate && b.timeSlot === slotTime && b.status === 'confirmed'
    );

    if (isBooked) {
      return { 
        status: 'booked', 
        label: 'Reserved', 
        color: 'bg-slate-100 text-slate-400 border-slate-200 dark:bg-slate-900/90 dark:text-slate-500 dark:border-slate-800' 
      };
    }

    // Check if live station is currently occupied right now (for current time)
    const currentHour = new Date().getHours();
    const currentMin = new Date().getMinutes();
    const [slotH] = slotTime.split(':').map(Number);

    if (selectedDate === todayStr && station.status === 'occupied') {
      // If slot is within the current active session hour
      if (slotH === currentHour || (slotH === currentHour + 1 && currentMin > 30)) {
        return { 
          status: 'live_play', 
          label: 'In Play', 
          color: 'bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60' 
        };
      }
    }

    return { 
      status: 'available', 
      label: 'Open', 
      color: 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border-emerald-300 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-900/60 dark:hover:text-emerald-100 dark:hover:border-emerald-500 dark:border-emerald-800/60 shadow-xs' 
    };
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
    <div className="space-y-6 max-w-7xl mx-auto pb-12 animate-in fade-in duration-300 transition-colors duration-200">
      
      {/* Top Banner & Online Slot Matrix Header */}
      <div className="bg-slate-900 rounded-3xl p-6 sm:p-8 text-white border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-violet-950/90 via-slate-900/90 to-cyan-950/80" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-400/20 text-cyan-300 text-xs font-mono font-bold border border-cyan-400/30">
              <Sparkles className="w-3.5 h-3.5 text-cyan-300 animate-pulse" />
              <span>LIVE NEXUS SCHEDULE RADAR</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Real-Time Slot Availability Matrix
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
              Inspect live slot openings across all VR pods, racing simulators, consoles, and gaming rigs. Select any open slot to reserve instantly with QR pass generation.
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="flex items-center gap-3 bg-slate-950/80 p-3.5 rounded-2xl border border-slate-800 shrink-0">
            <div className="px-3.5 text-center border-r border-slate-800">
              <div className="text-xl sm:text-2xl font-black text-cyan-400 font-mono">{totalOpenSlots}</div>
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Available Slots</div>
            </div>
            <div className="px-3.5 text-center">
              <div className="text-xl sm:text-2xl font-black text-emerald-400 font-mono">
                {stations.filter(s => s.status === 'available').length}/{stations.length}
              </div>
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Rigs Free Now</div>
            </div>
          </div>
        </div>

        {/* Date Selector & Slot Filter Bar */}
        <div className="relative z-10 mt-6 pt-6 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-300 font-semibold flex items-center gap-1.5 mr-1">
              <Calendar className="w-4 h-4 text-cyan-400" />
              Date:
            </span>
            <button
              type="button"
              onClick={() => setSelectedDate(todayStr)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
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
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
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
              className="bg-slate-800 text-white text-xs px-3 py-1.5 rounded-xl border border-slate-700 font-medium focus:outline-none focus:border-cyan-400"
            />
          </div>

          {/* Time of day filters */}
          <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
            <button
              type="button"
              onClick={() => setTimeFilter('all')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                timeFilter === 'all' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              All (10AM-10PM)
            </button>
            <button
              type="button"
              onClick={() => setTimeFilter('afternoon')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                timeFilter === 'afternoon' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              Afternoon (12-5)
            </button>
            <button
              type="button"
              onClick={() => setTimeFilter('evening')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                timeFilter === 'evening' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              Prime (5-8) 🔥
            </button>
            <button
              type="button"
              onClick={() => setTimeFilter('night')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                timeFilter === 'night' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              Night (8-10)
            </button>
          </div>
        </div>
      </div>

      {/* Search & Category Filter Pills */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white dark:bg-slate-900 p-3.5 sm:p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Filter stations or games (F1, Beat Saber...)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 font-medium focus:outline-none focus:border-cyan-500"
          />
        </div>

        {/* Categories */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 scrollbar-none">
          {categories.map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-cyan-500 text-white dark:text-slate-950 shadow-sm'
                  : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Legend Bar */}
      <div className="flex flex-wrap items-center gap-4 text-xs font-semibold px-2 text-slate-500 dark:text-slate-400">
        <span className="uppercase tracking-wider text-[11px] font-mono">Legend:</span>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-emerald-500/20" />
          <span className="text-slate-700 dark:text-slate-300">Open Slot (Click to Book)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500 ring-2 ring-amber-500/20" />
          <span className="text-slate-700 dark:text-slate-300">Active In-Play</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-slate-400 dark:bg-slate-600" />
          <span className="text-slate-500 dark:text-slate-400">Reserved / Booked</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
          <span className="text-slate-500 dark:text-slate-400">Maintenance</span>
        </div>
      </div>

      {/* Stations Availability Cards & Grid */}
      <div className="space-y-4">
        {filteredStations.map(station => {
          const isMaintenance = station.status === 'maintenance';
          return (
            <div
              key={station.id}
              className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-xl overflow-hidden hover:border-cyan-500/40 transition-all"
            >
              {/* Station Info Row */}
              <div className="p-4 sm:p-5 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-600 dark:text-cyan-400 font-mono font-black text-sm shrink-0">
                    {station.code}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-black text-slate-900 dark:text-white">{station.name}</h3>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 dark:bg-indigo-600/30 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30">
                        {station.category}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 mt-0.5">
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
                        {station.minPlayers}-{station.maxPlayers} Players
                      </span>
                      <span>•</span>
                      <span className="text-slate-700 dark:text-slate-300 font-mono font-semibold">From {formatCurrency(station.pricing.rate30m)} / 30m</span>
                    </div>
                  </div>
                </div>

                {/* Status Indicator */}
                <div className="flex items-center gap-2 self-end sm:self-auto">
                  {isMaintenance ? (
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-50 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-500/30">
                      Under Maintenance
                    </span>
                  ) : station.status === 'occupied' ? (
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-50 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                      Session In Play
                    </span>
                  ) : (
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      Ready Now
                    </span>
                  )}
                </div>
              </div>

              {/* Slots Timeline Grid */}
              <div className="p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-semibold">
                  <span>Available Time Slots ({selectedDate}):</span>
                  <span className="text-cyan-600 dark:text-cyan-400 font-mono text-[11px]">Click open slot to book instantly</span>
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
                        className={`p-2.5 rounded-xl text-xs font-bold text-center border transition-all relative group ${slotInfo.color} ${
                          isAvailable
                            ? 'hover:scale-105 active:scale-95 cursor-pointer'
                            : 'cursor-not-allowed opacity-75'
                        }`}
                        title={`${station.name} - ${slot} (${slotInfo.label})`}
                      >
                        <div className="font-mono">{formatTimeSlotDisplay(slot)}</div>
                        <div className="text-[9px] font-medium uppercase tracking-wider truncate mt-0.5">
                          {isAvailable ? 'Book' : slotInfo.label}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Popular Games quick tag */}
                <div className="pt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-1.5 truncate max-w-md">
                    <Gamepad2 className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 shrink-0" />
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Games:</span>
                    <span className="truncate text-slate-500 dark:text-slate-400">{station.games.slice(0, 4).join(', ')}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectStationSlot(station, selectedDate, filteredTimeSlots[0] || '12:00')}
                    className="text-xs font-bold text-cyan-600 hover:text-cyan-700 dark:text-cyan-400 dark:hover:text-cyan-300 flex items-center gap-1 shrink-0 transition-colors cursor-pointer"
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
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-amber-500/30 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm dark:shadow-xl">
        <div className="space-y-1 text-center sm:text-left">
          <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-bold text-sm justify-center sm:justify-start">
            <Clock className="w-4 h-4" />
            <span>Are All Favorite Times Taken?</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Join the Nexus Virtual Waitlist right from your phone. We will ping your SMS pass as soon as your preferred gaming rig frees up!
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenQueue()}
          className="py-3 px-6 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-md transition-all active:scale-95 shrink-0 cursor-pointer"
        >
          Join Virtual Waitlist
        </button>
      </div>

    </div>
  );
};
