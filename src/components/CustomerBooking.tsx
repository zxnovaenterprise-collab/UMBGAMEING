import React, { useState } from 'react';
import { Station, StationCategory, Booking, ConcessionItem } from '../types';
import { formatCurrency } from '../utils/formatters';
import { BookingFormModal } from './BookingFormModal';
import { 
  Gamepad2, 
  Clock, 
  Users, 
  Sparkles, 
  MapPin, 
  ShieldCheck, 
  ChevronRight, 
  Tv,
  Zap,
  Search,
  CheckCircle2,
  Flame,
  ArrowUpRight
} from 'lucide-react';

interface CustomerBookingProps {
  stations: Station[];
  concessions: ConcessionItem[];
  onBookingCreated: (booking: Booking) => void;
  onOpenQueue: (preferredCategory?: StationCategory) => void;
  onViewSlots?: () => void;
}

export const CustomerBooking: React.FC<CustomerBookingProps> = ({
  stations,
  concessions,
  onBookingCreated,
  onOpenQueue,
  onViewSlots
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedStation, setSelectedStation] = useState<Station | null>(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);

  // Categories list
  const categories: Array<{ label: string; count: number; icon: string }> = [
    { label: 'All', count: stations.length, icon: '🎮' },
    { label: 'VR Pod', count: stations.filter(s => s.category === 'VR Pod').length, icon: '🥽' },
    { label: 'Racing Simulator', count: stations.filter(s => s.category === 'Racing Simulator').length, icon: '🏎️' },
    { label: 'Console Lounge', count: stations.filter(s => s.category === 'Console Lounge').length, icon: '🛋️' },
    { label: 'Pool / Billiards', count: stations.filter(s => s.category === 'Pool / Billiards').length, icon: '🎱' },
    { label: 'Arcade & Rhythm', count: stations.filter(s => s.category === 'Arcade & Rhythm').length, icon: '🕹️' },
  ];

  const filteredStations = stations.filter(s => {
    if (selectedCategory !== 'All' && s.category !== selectedCategory) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = s.name.toLowerCase().includes(q);
      const matchCode = s.code.toLowerCase().includes(q);
      const matchGame = s.games.some(g => g.toLowerCase().includes(q));
      const matchSpec = s.specs.some(sp => sp.toLowerCase().includes(q));
      if (!matchName && !matchCode && !matchGame && !matchSpec) return false;
    }
    return true;
  });

  const handleOpenBooking = (station: Station) => {
    setSelectedStation(station);
    setIsBookingModalOpen(true);
  };

  const availableCount = stations.filter(s => s.status === 'available').length;

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12 transition-colors duration-200">
      
      {/* Hero Welcome Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-slate-900 border border-slate-800 shadow-xl p-6 sm:p-10 text-white">
        <div className="absolute inset-0 bg-gradient-to-r from-violet-950/90 via-slate-900/95 to-cyan-950/80 z-0" />
        <div className="absolute -right-16 -top-16 w-80 h-80 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-16 -bottom-16 w-80 h-80 bg-violet-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-400/20 text-cyan-300 text-xs font-semibold tracking-wide border border-cyan-400/30">
              <Sparkles className="w-3.5 h-3.5" />
              <span>PREMIUM MALL GAMING & SIMULATOR ARENA</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight text-white">
              Book Your Rig & Play Instantly
            </h1>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Step into 360° omni-directional VR pods, hydraulic F1 racing motion simulators, private 4K console lounges, and championship billiard tables with instant digital passes.
            </p>
            
            {onViewSlots && (
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onViewSlots}
                  className="py-2.5 px-4 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black text-xs shadow-lg shadow-cyan-400/20 flex items-center gap-2 transition-all active:scale-95 cursor-pointer"
                >
                  <Clock className="w-4 h-4 text-slate-950" />
                  <span>⚡ View Live Slot Availability Radar</span>
                </button>

                <div className="text-xs text-emerald-400 font-mono flex items-center gap-1.5 font-bold">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>{availableCount} of {stations.length} Rigs Open Right Now</span>
                </div>
              </div>
            )}
          </div>

          {/* Quick Virtual Queue CTA Card */}
          <div className="bg-slate-950/80 border border-slate-800 backdrop-blur-md rounded-2xl p-5 flex flex-col items-start gap-2.5 max-w-sm shrink-0">
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
                <Clock className="w-4 h-4" />
                <span>Need a Busy Station?</span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30">
                SMS BUZZER
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Join the virtual SMS waitlist to explore the mall. We&apos;ll text you the moment your station is sanitized and ready.
            </p>
            <button
              type="button"
              onClick={() => onOpenQueue()}
              className="mt-1 w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs shadow-md transition-all active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Join SMS Virtual Waitlist</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Mall Arena Feature Badges */}
        <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-slate-800 text-xs text-slate-300">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-cyan-400/10 text-cyan-400">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-white">Mall Level 2</div>
              <div className="text-[11px] text-slate-400">Suite #204, Central Mall</div>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-violet-400/10 text-violet-400">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-white">10:00 AM - 10:00 PM</div>
              <div className="text-[11px] text-slate-400">Open 7 Days a Week</div>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-400/10 text-emerald-400">
              <Tv className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-white">4K 120Hz + Direct Drive</div>
              <div className="text-[11px] text-slate-400">Tournament Hardware</div>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-400/10 text-indigo-400">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-white">Instant QR Pass</div>
              <div className="text-[11px] text-slate-400">SMS & Apple Wallet Ready</div>
            </div>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        
        {/* Category Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {categories.map(cat => (
            <button
              key={cat.label}
              type="button"
              onClick={() => setSelectedCategory(cat.label)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
                selectedCategory === cat.label
                  ? 'bg-cyan-600 dark:bg-cyan-500 text-white dark:text-slate-950 shadow-md shadow-cyan-500/20'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-800 shadow-xs'
              }`}
            >
              <span>{cat.icon}</span>
              <span>{cat.label}</span>
              <span className={`px-1.5 py-0.2 rounded-md text-[10px] font-mono font-bold ${
                selectedCategory === cat.label 
                  ? 'bg-black/20 text-white dark:bg-slate-950 dark:text-cyan-300' 
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
              }`}>
                {cat.count}
              </span>
            </button>
          ))}
        </div>

        {/* Quick Search */}
        <div className="relative min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search rigs, games (F1, Beat Saber...)"
            className="w-full pl-9 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-cyan-500 shadow-xs transition-colors"
          />
        </div>
      </div>

      {/* Station Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredStations.map(station => {
          const isOccupied = station.status === 'occupied';
          const isMaintenance = station.status === 'maintenance';

          return (
            <div
              key={station.id}
              className="bg-white dark:bg-slate-900/90 rounded-3xl overflow-hidden border border-slate-200/90 dark:border-slate-800 shadow-sm dark:shadow-xl hover:border-cyan-500/50 hover:shadow-md dark:hover:shadow-2xl dark:hover:shadow-cyan-500/10 transition-all duration-300 flex flex-col group"
            >
              {/* Card Image Banner with Status Badge */}
              <div className="relative h-48 sm:h-52 w-full overflow-hidden bg-slate-950">
                <img
                  src={station.image}
                  alt={station.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

                {/* Top Badges */}
                <div className="absolute top-3 left-3 flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold tracking-wide uppercase bg-slate-950/90 backdrop-blur-md text-cyan-300 border border-slate-700">
                    {station.code}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-indigo-600/90 text-white backdrop-blur-md">
                    {station.category}
                  </span>
                </div>

                {/* Status Indicator */}
                <div className="absolute top-3 right-3">
                  {isOccupied ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-500 text-slate-950 shadow-md">
                      <span className="w-2 h-2 rounded-full bg-slate-950 animate-pulse" />
                      In Play
                    </span>
                  ) : isMaintenance ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-500 text-white shadow-md">
                      Maintenance
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500 text-slate-950 shadow-md">
                      <span className="w-2 h-2 rounded-full bg-slate-950 animate-ping" />
                      Available Now
                    </span>
                  )}
                </div>

                {/* Bottom title & capacity */}
                <div className="absolute bottom-3 left-3 right-3 flex justify-between items-end text-white">
                  <div>
                    <h3 className="font-bold text-lg leading-snug group-hover:text-cyan-300 transition-colors">
                      {station.name}
                    </h3>
                  </div>
                  <div className="flex items-center gap-1 text-xs bg-slate-950/80 backdrop-blur-sm px-2 py-0.5 rounded-lg text-slate-300 border border-slate-800">
                    <Users className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{station.minPlayers === station.maxPlayers ? `${station.maxPlayers}P` : `${station.minPlayers}-${station.maxPlayers}P`}</span>
                  </div>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                    {station.description}
                  </p>

                  {/* Featured Games */}
                  <div>
                    <div className="text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                      <span>POPULAR TITLES</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {station.games.slice(0, 3).map((game, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-medium border border-slate-200 dark:border-slate-700/50"
                        >
                          {game}
                        </span>
                      ))}
                      {station.games.length > 3 && (
                        <span className="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 text-[11px]">
                          +{station.games.length - 3}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Hardware Specs */}
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                    <Zap className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 shrink-0" />
                    <span className="truncate">{station.specs.slice(0, 2).join(' • ')}</span>
                  </div>
                </div>

                {/* Pricing & Booking Action */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-mono font-semibold">Starting Rate</div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-lg font-black text-slate-900 dark:text-white">
                        {formatCurrency(station.pricing.rate30m)}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">/ 30m</span>
                    </div>
                  </div>

                  {isMaintenance ? (
                    <button
                      disabled
                      className="py-2.5 px-4 rounded-xl bg-slate-100 dark:bg-slate-800/60 text-slate-400 dark:text-slate-500 font-bold text-xs cursor-not-allowed border border-slate-200 dark:border-slate-800"
                    >
                      In Service
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleOpenBooking(station)}
                      className="py-2.5 px-4 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-white dark:text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-md shadow-cyan-500/20 transition-all hover:gap-2 active:scale-95 cursor-pointer"
                    >
                      <span>Book Slot</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredStations.length === 0 && (
        <div className="text-center py-16 bg-white dark:bg-slate-900/50 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-3 shadow-xs">
          <Gamepad2 className="w-10 h-10 text-slate-400 dark:text-slate-600 mx-auto" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">No stations found</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Try adjusting your search query or category filter</p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setSearchQuery('');
            }}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-white text-xs font-bold transition-colors cursor-pointer"
          >
            Clear Filters
          </button>
        </div>
      )}

      {/* Booking Modal */}
      {isBookingModalOpen && selectedStation && (
        <BookingFormModal
          isOpen={isBookingModalOpen}
          onClose={() => {
            setIsBookingModalOpen(false);
            setSelectedStation(null);
          }}
          station={selectedStation}
          concessions={concessions}
          onBookingSuccess={(booking) => {
            onBookingCreated(booking);
          }}
        />
      )}
    </div>
  );
};
