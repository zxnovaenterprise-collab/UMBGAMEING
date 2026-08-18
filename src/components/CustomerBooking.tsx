import React, { useState } from 'react';
import { Station, StationCategory, Booking, ConcessionItem } from '../types';
import { formatCurrency, formatTimeSlotDisplay } from '../utils/formatters';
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
  Zap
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
  const [selectedStation, setSelectedStation] = useState<Station | null>(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);

  // Categories list
  const categories: Array<{ label: string; count: number }> = [
    { label: 'All', count: stations.length },
    { label: 'VR Pod', count: stations.filter(s => s.category === 'VR Pod').length },
    { label: 'Racing Simulator', count: stations.filter(s => s.category === 'Racing Simulator').length },
    { label: 'Console Lounge', count: stations.filter(s => s.category === 'Console Lounge').length },
    { label: 'Pool / Billiards', count: stations.filter(s => s.category === 'Pool / Billiards').length },
    { label: 'Arcade & Rhythm', count: stations.filter(s => s.category === 'Arcade & Rhythm').length },
  ];

  const filteredStations = stations.filter(s => {
    if (selectedCategory === 'All') return true;
    return s.category === selectedCategory;
  });

  const handleOpenBooking = (station: Station) => {
    setSelectedStation(station);
    setIsBookingModalOpen(true);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Hero Welcome Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-slate-900 border border-slate-800 shadow-2xl p-8 sm:p-10 text-white">
        <div className="absolute inset-0 bg-gradient-to-r from-violet-950/80 via-slate-900/90 to-cyan-950/70 z-0" />
        <div className="absolute -right-16 -top-16 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-16 -bottom-16 w-80 h-80 bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-400/10 text-cyan-400 text-xs font-semibold tracking-wide border border-cyan-400/20">
              <Sparkles className="w-3.5 h-3.5" />
              PREMIUM MALL GAMING & ENTERTAINMENT
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Reserve Your Station & Play Instantly
            </h1>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Step into high-end VR pods, hydraulic F1 racing simulators, private 4K console lounges, and championship billiard tables. Instant digital pass & real-time slots.
            </p>
            {onViewSlots && (
              <div className="pt-2 flex items-center gap-3">
                <button
                  type="button"
                  onClick={onViewSlots}
                  className="py-2.5 px-4 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black text-xs shadow-lg shadow-cyan-400/20 flex items-center gap-2 transition-all active:scale-95"
                >
                  <Clock className="w-4 h-4 text-slate-950" />
                  <span>⚡ View Live Slot Availability Radar</span>
                </button>
              </div>
            )}
          </div>

          {/* Quick Virtual Queue CTA */}
          <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-2xl p-4 sm:p-5 flex flex-col items-start sm:items-center text-center gap-2">
            <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
              <Clock className="w-4 h-4" />
              Are Stations Busy?
            </div>
            <p className="text-xs text-slate-300">Join the live virtual queue to be notified the moment a station opens up.</p>
            <button
              onClick={() => onOpenQueue()}
              className="mt-1 w-full py-2 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-bold text-xs shadow-lg transition-all"
            >
              Join Virtual Queue
            </button>
          </div>
        </div>

        {/* Mall Specs Bar */}
        <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-white/10 text-xs text-slate-300">
          <div className="flex items-center gap-2.5">
            <MapPin className="w-4 h-4 text-cyan-400" />
            <div>
              <div className="font-semibold text-white">Mall Level 2 (Near Cinema)</div>
              <div className="text-[11px] text-slate-400">Suite #204, Central Mall</div>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <Clock className="w-4 h-4 text-violet-400" />
            <div>
              <div className="font-semibold text-white">10:00 AM - 10:00 PM</div>
              <div className="text-[11px] text-slate-400">Open 7 Days a Week</div>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <Tv className="w-4 h-4 text-emerald-400" />
            <div>
              <div className="font-semibold text-white">4K OLED + Direct-Drive</div>
              <div className="text-[11px] text-slate-400">Pro Gaming Hardware</div>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-indigo-400" />
            <div>
              <div className="font-semibold text-white">Instant Confirmation</div>
              <div className="text-[11px] text-slate-400">Digital Pass + SMS Alerts</div>
            </div>
          </div>
        </div>
      </div>

      {/* Category Pills Filter */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {categories.map(cat => (
          <button
            key={cat.label}
            onClick={() => setSelectedCategory(cat.label)}
            className={`px-4 py-2.5 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 ${
              selectedCategory === cat.label
                ? 'bg-slate-900 text-white shadow-md shadow-slate-900/20'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <span>{cat.label}</span>
            <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
              selectedCategory === cat.label ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
            }`}>
              {cat.count}
            </span>
          </button>
        ))}
      </div>

      {/* Station Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredStations.map(station => {
          const isOccupied = station.status === 'occupied';
          const isMaintenance = station.status === 'maintenance';

          return (
            <div
              key={station.id}
              className="bg-white rounded-3xl overflow-hidden border border-slate-200/80 shadow-md hover:shadow-xl transition-all duration-200 flex flex-col group"
            >
              {/* Card Image Banner with Status Badge */}
              <div className="relative h-48 sm:h-52 w-full overflow-hidden bg-slate-900">
                <img
                  src={station.image}
                  alt={station.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-black/30" />

                {/* Top badges */}
                <div className="absolute top-3 left-3 flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide uppercase bg-slate-900/80 backdrop-blur-md text-white border border-white/10">
                    {station.code}
                  </span>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-indigo-600/90 text-white backdrop-blur-md">
                    {station.category}
                  </span>
                </div>

                {/* Status Indicator */}
                <div className="absolute top-3 right-3">
                  {isOccupied ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-500/90 text-slate-950 shadow-md">
                      <span className="w-2 h-2 rounded-full bg-slate-950 animate-pulse" />
                      In Play (Live)
                    </span>
                  ) : isMaintenance ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-500 text-white shadow-md">
                      Under Maintenance
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500 text-white shadow-md">
                      <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                      Available Now
                    </span>
                  )}
                </div>

                {/* Bottom title & capacity */}
                <div className="absolute bottom-3 left-3 right-3 flex justify-between items-end text-white">
                  <div>
                    <h3 className="font-bold text-lg leading-snug">{station.name}</h3>
                  </div>
                  <div className="flex items-center gap-1 text-xs bg-black/50 backdrop-blur-sm px-2 py-0.5 rounded-lg text-slate-200">
                    <Users className="w-3.5 h-3.5" />
                    <span>{station.minPlayers === station.maxPlayers ? `${station.maxPlayers}P` : `${station.minPlayers}-${station.maxPlayers}P`}</span>
                  </div>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {station.description}
                  </p>

                  {/* Featured Games */}
                  <div>
                    <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                      Popular Titles
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {station.games.slice(0, 3).map((game, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-medium"
                        >
                          {game}
                        </span>
                      ))}
                      {station.games.length > 3 && (
                        <span className="px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-500 text-[11px]">
                          +{station.games.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Hardware Specs */}
                  <div className="pt-2 border-t border-slate-100 flex items-center gap-1.5 text-[11px] text-slate-500">
                    <Zap className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span className="truncate">{station.specs.slice(0, 2).join(' • ')}</span>
                  </div>
                </div>

                {/* Pricing & Booking Action */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[10px] text-slate-400 uppercase font-semibold">Starting from</div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-lg font-black text-slate-900">
                        {formatCurrency(station.pricing.rate30m)}
                      </span>
                      <span className="text-xs text-slate-500 font-medium">/ 30 min</span>
                    </div>
                  </div>

                  {isMaintenance ? (
                    <button
                      disabled
                      className="py-2.5 px-4 rounded-xl bg-slate-100 text-slate-400 font-semibold text-xs cursor-not-allowed"
                    >
                      Service in Progress
                    </button>
                  ) : (
                    <button
                      onClick={() => handleOpenBooking(station)}
                      className="py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-slate-900/10 transition-all hover:gap-2"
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

      {/* ============================================================ */}
      {/* SHOWCASE-READY MOBILE-RESPONSIVE BOOKING MODAL */}
      {/* ============================================================ */}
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
