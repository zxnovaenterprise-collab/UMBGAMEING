import React, { useState, useEffect } from 'react';
import { Station, ConcessionItem, QueueEntry, BillReceipt, ActiveSession } from '../types';
import { api } from '../api';
import { 
  formatCurrency, 
  calculateRemainingSeconds, 
  formatCountdown 
} from '../utils/formatters';
import { ReceiptModal } from './ReceiptModal';
import confetti from 'canvas-confetti';
import {
  Gamepad2,
  Clock,
  Plus,
  Coffee,
  Receipt,
  ArrowRightLeft,
  Wrench,
  CheckCircle2,
  AlertTriangle,
  Play,
  UserCheck,
  Smartphone,
  Sparkles,
  Users,
  Search,
  RefreshCw,
  Monitor,
  Maximize2,
  Sliders,
  DollarSign
} from 'lucide-react';

interface StaffDashboardProps {
  stations: Station[];
  concessions: ConcessionItem[];
  queue: QueueEntry[];
  onRefresh: () => void;
}

export const StaffDashboard: React.FC<StaffDashboardProps> = ({
  stations,
  concessions,
  queue,
  onRefresh
}) => {
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [isKioskMode, setIsKioskMode] = useState<boolean>(false);
  const [nowTimestamp, setNowTimestamp] = useState<number>(Date.now());

  // Modals state
  const [walkInStation, setWalkInStation] = useState<Station | null>(null);
  const [activeAddOnStation, setActiveAddOnStation] = useState<Station | null>(null);
  const [transferSourceStation, setTransferSourceStation] = useState<Station | null>(null);
  const [maintenanceStation, setMaintenanceStation] = useState<Station | null>(null);
  const [checkoutReceipt, setCheckoutReceipt] = useState<BillReceipt | null>(null);

  // Walk-in form state
  const [walkInCustomer, setWalkInCustomer] = useState('Walk-in Guest');
  const [walkInPhone, setWalkInPhone] = useState('');
  const [walkInDuration, setWalkInDuration] = useState<number>(30);
  const [walkInPricingType, setWalkInPricingType] = useState<string>('30m');
  const [walkInPlayers, setWalkInPlayers] = useState<number>(1);
  const [walkInNotes, setWalkInNotes] = useState('');

  // Maintenance form
  const [maintNotes, setMaintNotes] = useState('');
  const [maintTech, setMaintTech] = useState('Staff On-Duty');

  // Checkout form
  const [checkoutStation, setCheckoutStation] = useState<Station | null>(null);
  const [checkoutPaymentMethod, setCheckoutPaymentMethod] = useState('Credit Card');
  const [checkoutDiscount, setCheckoutDiscount] = useState<number>(0);
  const [checkoutDiscountReason, setCheckoutDiscountReason] = useState('');
  const [checkoutStaff, setCheckoutStaff] = useState('Devon K. (Front Desk)');

  // Live timer tick every 1000ms
  useEffect(() => {
    const timer = setInterval(() => {
      setNowTimestamp(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Filter stations
  const filteredStations = stations.filter(s => {
    if (filterCategory !== 'All' && s.category !== filterCategory) return false;
    if (filterStatus !== 'All' && s.status !== filterStatus) return false;
    return true;
  });

  // Handle Quick Walk-In
  const handleStartWalkIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!walkInStation) return;

    try {
      await api.startWalkIn({
        stationId: walkInStation.id,
        customerName: walkInCustomer.trim() || 'Walk-in Guest',
        customerPhone: walkInPhone.trim(),
        durationMinutes: walkInDuration,
        pricingType: walkInPricingType,
        playerCount: walkInPlayers,
        notes: walkInNotes.trim()
      });

      setWalkInStation(null);
      setWalkInCustomer('Walk-in Guest');
      setWalkInPhone('');
      setWalkInNotes('');
      onRefresh();
    } catch (err: any) {
      alert(err.message || 'Error starting walk-in session');
    }
  };

  // Handle Extension
  const handleExtend = async (stationId: string, minutes: number) => {
    try {
      await api.extendSession(stationId, minutes);
      onRefresh();
    } catch (err: any) {
      alert(err.message || 'Error extending session');
    }
  };

  // Handle Concession add
  const handleAddConcession = async (stationId: string, itemId: string, qty: number) => {
    try {
      await api.addConcessionToSession(stationId, itemId, qty);
      onRefresh();
    } catch (err: any) {
      alert(err.message || 'Error adding concession');
    }
  };

  // Handle Checkout & generate bill
  const handleExecuteCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutStation) return;

    try {
      const res = await api.checkoutSession(checkoutStation.id, {
        paymentMethod: checkoutPaymentMethod,
        staffName: checkoutStaff,
        discountAmount: checkoutDiscount,
        discountReason: checkoutDiscountReason
      });

      setCheckoutStation(null);
      setCheckoutReceipt(res.receipt);
      onRefresh();

      try {
        confetti({
          particleCount: 60,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch (err) {}
    } catch (err: any) {
      alert(err.message || 'Checkout failed');
    }
  };

  // Handle Transfer
  const handleTransfer = async (targetStationId: string) => {
    if (!transferSourceStation) return;
    try {
      await api.transferSession(transferSourceStation.id, targetStationId);
      setTransferSourceStation(null);
      onRefresh();
    } catch (err: any) {
      alert(err.message || 'Transfer failed');
    }
  };

  // Handle Maintenance toggle
  const handleSaveMaintenance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!maintenanceStation) return;
    try {
      const nextStatus = maintenanceStation.status === 'maintenance' ? 'available' : 'maintenance';
      await api.updateStationStatus(maintenanceStation.id, nextStatus, maintNotes, maintTech);
      setMaintenanceStation(null);
      setMaintNotes('');
      onRefresh();
    } catch (err: any) {
      alert(err.message || 'Failed to update maintenance status');
    }
  };

  // Seat customer from queue directly to a station
  const handleSeatFromQueue = async (queueId: string, stationId: string) => {
    try {
      await api.seatQueueCustomer(queueId, stationId, 30);
      onRefresh();
    } catch (err: any) {
      alert(err.message || 'Failed to seat queue customer');
    }
  };

  // Notify customer in queue via SMS
  const handleNotifyQueue = async (queueId: string) => {
    try {
      await api.notifyQueueCustomer(queueId);
      onRefresh();
      alert('SMS Buzz sent to customer!');
    } catch (err: any) {
      alert(err.message || 'Failed to send SMS');
    }
  };

  return (
    <div className={`space-y-6 max-w-7xl mx-auto pb-12 transition-all ${isKioskMode ? 'p-2' : ''}`}>
      {/* Front-Desk Top Control Bar */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-mono font-bold tracking-widest text-cyan-400 uppercase">
              LIVE ARENA OPERATIONS • POS HUB
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black">Front-Desk Staff Dashboard</h1>
          <p className="text-xs text-slate-400 font-medium">
            Live Station Timers • Walk-In Dispatch • Instant Extensions • Concession Billing
          </p>
        </div>

        {/* Quick Kiosk Toggle & Stats */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-3 bg-slate-800/80 px-4 py-2 rounded-2xl border border-slate-700 text-xs">
            <div>
              <span className="text-slate-400">Active: </span>
              <span className="font-bold text-cyan-400">
                {stations.filter(s => s.status === 'occupied').length}/{stations.length}
              </span>
            </div>
            <div className="w-px h-4 bg-slate-700" />
            <div>
              <span className="text-slate-400">Queue: </span>
              <span className="font-bold text-amber-400">
                {queue.filter(q => q.status === 'waiting').length}
              </span>
            </div>
          </div>

          <button
            onClick={() => setIsKioskMode(!isKioskMode)}
            className={`py-2 px-3.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
              isKioskMode 
                ? 'bg-cyan-400 text-slate-950 shadow-md shadow-cyan-400/30' 
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
            }`}
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>{isKioskMode ? 'Exit Kiosk' : 'Touch Kiosk Mode'}</span>
          </button>

          <button
            onClick={onRefresh}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
            title="Refresh Live Data"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filter Tabs Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
        {/* Status filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {['All', 'occupied', 'available', 'maintenance'].map(statusKey => {
            const label = statusKey === 'All' ? 'All Stations' : statusKey === 'occupied' ? 'Occupied (Live)' : statusKey === 'available' ? 'Available' : 'Maintenance';
            const count = statusKey === 'All' ? stations.length : stations.filter(s => s.status === statusKey).length;

            return (
              <button
                key={statusKey}
                onClick={() => setFilterStatus(statusKey)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  filterStatus === statusKey
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <span>{label}</span>
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                  filterStatus === statusKey ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Category filter */}
        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-400 font-semibold hidden sm:inline">Category:</span>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-slate-700 font-semibold rounded-xl px-3 py-1.5 text-xs focus:outline-hidden"
          >
            <option value="All">All Hardware Categories</option>
            <option value="VR Pod">VR Pods</option>
            <option value="Racing Simulator">Racing Simulators</option>
            <option value="Console Lounge">Console Lounges</option>
            <option value="Pool / Billiards">Pool & Billiards</option>
            <option value="Arcade & Rhythm">Arcade & Rhythm</option>
          </select>
        </div>
      </div>

      {/* Main Grid: Station Operations Grid */}
      <div className={`grid gap-5 ${
        isKioskMode 
          ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' 
          : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
      }`}>
        {filteredStations.map(station => {
          const session = station.currentSession;
          const isOccupied = station.status === 'occupied' && !!session;
          const isMaintenance = station.status === 'maintenance';
          const isAvailable = station.status === 'available';

          // Countdown details
          let countdown = { text: '--:--', isOvertime: false, isWarning: false };
          let progressPercent = 0;

          if (isOccupied && session) {
            const remSec = calculateRemainingSeconds(session.endTime);
            countdown = formatCountdown(remSec);

            // Calculate progress
            const startMs = new Date(session.startTime).getTime();
            const endMs = new Date(session.endTime).getTime();
            const totalMs = endMs - startMs;
            const elapsedMs = Math.max(0, nowTimestamp - startMs);
            progressPercent = Math.min(100, Math.round((elapsedMs / (totalMs || 1)) * 100));
          }

          return (
            <div
              key={station.id}
              className={`rounded-3xl border transition-all duration-200 overflow-hidden flex flex-col justify-between shadow-md ${
                isOccupied
                  ? countdown.isOvertime
                    ? 'bg-rose-50/70 border-rose-400 ring-2 ring-rose-400/30'
                    : countdown.isWarning
                    ? 'bg-amber-50/70 border-amber-400 ring-2 ring-amber-400/30'
                    : 'bg-white border-indigo-200 shadow-indigo-100/50'
                  : isMaintenance
                  ? 'bg-slate-100 border-slate-300 opacity-90'
                  : 'bg-white border-emerald-200 hover:border-emerald-300'
              }`}
            >
              {/* Card Header Bar */}
              <div className="p-4 border-b border-slate-100 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-lg font-mono font-bold text-xs bg-slate-900 text-cyan-300">
                    {station.code}
                  </span>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm leading-tight truncate">
                      {station.name}
                    </h3>
                    <div className="text-[10px] text-slate-500 font-medium">
                      {station.category}
                    </div>
                  </div>
                </div>

                {/* Status Badge */}
                {isOccupied ? (
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                    countdown.isOvertime
                      ? 'bg-rose-500 text-white animate-pulse'
                      : countdown.isWarning
                      ? 'bg-amber-500 text-slate-950 font-bold'
                      : 'bg-indigo-600 text-white'
                  }`}>
                    {countdown.isOvertime ? 'Overtime!' : 'In Session'}
                  </span>
                ) : isMaintenance ? (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-white">
                    Maintenance
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500 text-white flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                    Ready
                  </span>
                )}
              </div>

              {/* Card Middle: Active Timer or Ready state */}
              <div className="p-4 flex-1 space-y-3">
                {isOccupied && session ? (
                  <div className="space-y-3">
                    {/* Live Digital Timer Display */}
                    <div className={`p-3 rounded-2xl text-center border transition-colors ${
                      countdown.isOvertime
                        ? 'bg-rose-600 text-white border-rose-700 shadow-md'
                        : countdown.isWarning
                        ? 'bg-amber-400 text-slate-950 border-amber-500 font-black'
                        : 'bg-slate-900 text-cyan-400 border-slate-800'
                    }`}>
                      <div className="text-[10px] font-bold uppercase tracking-wider opacity-80">
                        {countdown.isOvertime ? 'Session Expired' : 'Remaining Time'}
                      </div>
                      <div className="text-3xl font-mono font-black tracking-tight my-0.5">
                        {countdown.text}
                      </div>
                      <div className="text-[10px] opacity-75 font-mono">
                        Ends at {new Date(session.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                      <div
                        className={`h-full transition-all duration-1000 ${
                          countdown.isOvertime ? 'bg-rose-500' : 'bg-indigo-600'
                        }`}
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>

                    {/* Guest & Concession Items Info */}
                    <div className="space-y-1.5 text-xs bg-slate-50 p-2.5 rounded-xl border border-slate-200/80">
                      <div className="flex justify-between items-center">
                        <span className="font-semibold text-slate-800 truncate">
                          👤 {session.customerName}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          {session.playerCount}P
                        </span>
                      </div>

                      {/* Add-ons list if any */}
                      {session.addOns && session.addOns.length > 0 ? (
                        <div className="pt-1 border-t border-slate-200/60 flex items-center justify-between text-[11px] text-indigo-700">
                          <span>
                            🍿 {session.addOns.reduce((sum, a) => sum + a.quantity, 0)} snacks added
                          </span>
                          <span className="font-bold">
                            +{formatCurrency(session.addOns.reduce((sum, a) => sum + a.item.price * a.quantity, 0))}
                          </span>
                        </div>
                      ) : (
                        <div className="text-[10px] text-slate-400">No snacks on tab yet</div>
                      )}
                    </div>
                  </div>
                ) : isMaintenance ? (
                  <div className="py-4 text-center space-y-2">
                    <Wrench className="w-8 h-8 mx-auto text-slate-400 animate-bounce" />
                    <div className="text-xs font-bold text-slate-700">Service Underway</div>
                    <p className="text-[11px] text-slate-500 line-clamp-2 px-2">
                      {station.maintenanceNotes || 'Routine inspection in progress'}
                    </p>
                  </div>
                ) : (
                  <div className="py-6 text-center space-y-2">
                    <CheckCircle2 className="w-10 h-10 mx-auto text-emerald-500" />
                    <div className="text-xs font-bold text-slate-800">Station Clear & Clean</div>
                    <div className="text-[11px] text-slate-500 font-mono">
                      Rate: {formatCurrency(station.pricing.rate30m)}/30m • {formatCurrency(station.pricing.rate60m)}/hr
                    </div>
                  </div>
                )}
              </div>

              {/* Card Footer: Action Buttons */}
              <div className="p-3 bg-slate-50/80 border-t border-slate-100 space-y-2">
                {isOccupied ? (
                  <div className="space-y-1.5">
                    {/* Extension buttons */}
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        onClick={() => handleExtend(station.id, 15)}
                        className="py-1.5 px-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold border border-indigo-200 transition-colors flex items-center justify-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        +15 Min
                      </button>
                      <button
                        onClick={() => handleExtend(station.id, 30)}
                        className="py-1.5 px-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold border border-indigo-200 transition-colors flex items-center justify-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        +30 Min
                      </button>
                    </div>

                    {/* Snacks & Checkout */}
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        onClick={() => setActiveAddOnStation(station)}
                        className="py-2 px-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold border border-slate-200 transition-colors flex items-center justify-center gap-1 shadow-2xs"
                      >
                        <Coffee className="w-3.5 h-3.5 text-amber-500" />
                        + Snacks POS
                      </button>

                      <button
                        onClick={() => setCheckoutStation(station)}
                        className="py-2 px-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors flex items-center justify-center gap-1 shadow-xs"
                      >
                        <Receipt className="w-3.5 h-3.5 text-cyan-300" />
                        Bill & Close
                      </button>
                    </div>

                    {/* Transfer / Maintenance small links */}
                    <div className="flex justify-between items-center pt-1 text-[10px] text-slate-400">
                      <button
                        onClick={() => setTransferSourceStation(station)}
                        className="hover:text-indigo-600 font-medium flex items-center gap-1"
                      >
                        <ArrowRightLeft className="w-3 h-3" />
                        Transfer Station
                      </button>
                      <button
                        onClick={() => setMaintenanceStation(station)}
                        className="hover:text-rose-600 font-medium flex items-center gap-1"
                      >
                        <Wrench className="w-3 h-3" />
                        Log Issue
                      </button>
                    </div>
                  </div>
                ) : isMaintenance ? (
                  <div>
                    <button
                      onClick={() => setMaintenanceStation(station)}
                      className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      Complete Service & Open
                    </button>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <button
                      onClick={() => {
                        setWalkInStation(station);
                        setWalkInDuration(30);
                        setWalkInPricingType('30m');
                        setWalkInPlayers(station.minPlayers || 1);
                      }}
                      className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-md shadow-slate-900/10"
                    >
                      <Play className="w-3.5 h-3.5 text-cyan-300 fill-current" />
                      Quick Walk-In Dispatch
                    </button>

                    <div className="flex justify-between items-center pt-1 text-[10px] text-slate-400">
                      <button
                        onClick={() => setMaintenanceStation(station)}
                        className="hover:text-slate-700 font-medium flex items-center gap-1"
                      >
                        <Wrench className="w-3 h-3" />
                        Maintenance Mode
                      </button>

                      {/* If queue has someone waiting for this category */}
                      {queue.find(q => q.status === 'waiting' && (q.requestedCategory === 'Any Available' || q.requestedCategory === station.category)) && (
                        <button
                          onClick={() => {
                            const queued = queue.find(q => q.status === 'waiting' && (q.requestedCategory === 'Any Available' || q.requestedCategory === station.category));
                            if (queued) handleSeatFromQueue(queued.id, station.id);
                          }}
                          className="text-amber-600 font-bold hover:underline flex items-center gap-1"
                        >
                          <UserCheck className="w-3 h-3" />
                          Seat from Queue
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Front-Desk Queue & Waiting List Panel */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex justify-between items-center pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-indigo-600" />
            <h2 className="text-lg font-bold text-slate-900">Virtual Queue Dispatch Center</h2>
          </div>
          <span className="text-xs text-slate-500 font-medium">
            {queue.filter(q => q.status === 'waiting').length} Waiting Parties
          </span>
        </div>

        {queue.filter(q => q.status === 'waiting' || q.status === 'notified').length === 0 ? (
          <div className="text-center py-6 text-slate-400 text-xs">
            Queue is currently empty. Walk-ins can be seated directly!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {queue.filter(q => q.status === 'waiting' || q.status === 'notified').map((entry, idx) => (
              <div
                key={entry.id}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between gap-3 text-xs"
              >
                <div>
                  <div className="flex justify-between items-start">
                    <span className="font-bold text-slate-900 text-sm">
                      #{idx + 1} {entry.customerName}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-700 font-semibold text-[10px]">
                      {entry.partySize} Players
                    </span>
                  </div>
                  <div className="text-slate-500 mt-1">
                    Pref: <span className="font-medium text-slate-700">{entry.requestedCategory}</span> • {entry.customerPhone}
                  </div>
                  {entry.notes && <div className="text-[11px] text-slate-400 italic mt-0.5">&quot;{entry.notes}&quot;</div>}
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-slate-200">
                  <button
                    onClick={() => handleNotifyQueue(entry.id)}
                    className="flex-1 py-2 px-2 rounded-xl bg-white hover:bg-slate-100 text-indigo-600 font-bold text-[11px] border border-indigo-200 flex items-center justify-center gap-1 shadow-2xs"
                  >
                    <Smartphone className="w-3 h-3" />
                    SMS Buzzer
                  </button>

                  {/* Quick Seat dropdown */}
                  <select
                    onChange={(e) => {
                      if (e.target.value) handleSeatFromQueue(entry.id, e.target.value);
                    }}
                    defaultValue=""
                    className="flex-1 py-2 px-2 rounded-xl bg-slate-900 text-white font-bold text-[11px] border-none focus:outline-hidden"
                  >
                    <option value="" disabled>Seat Station...</option>
                    {stations.filter(s => s.status === 'available').map(st => (
                      <option key={st.id} value={st.id}>
                        {st.code} ({st.name})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ============================================================ */}
      {/* QUICK WALK-IN MODAL */}
      {/* ============================================================ */}
      {walkInStation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl p-6 border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setWalkInStation(null)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600"
            >
              ✕
            </button>

            <div className="space-y-1 mb-4">
              <div className="inline-block px-2.5 py-0.5 rounded-full bg-cyan-100 text-cyan-800 text-[10px] font-bold font-mono">
                WALK-IN DISPATCH
              </div>
              <h3 className="text-xl font-black text-slate-900">
                Start Session on {walkInStation.name} ({walkInStation.code})
              </h3>
              <p className="text-xs text-slate-500">
                Instant front-desk check-in without prior online booking.
              </p>
            </div>

            <form onSubmit={handleStartWalkIn} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Customer / Group Name *</label>
                  <input
                    type="text"
                    required
                    value={walkInCustomer}
                    onChange={(e) => setWalkInCustomer(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-indigo-600/20 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Mobile Phone (Optional)</label>
                  <input
                    type="tel"
                    placeholder="(555) 000-0000"
                    value={walkInPhone}
                    onChange={(e) => setWalkInPhone(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-indigo-600/20 focus:outline-hidden"
                  />
                </div>
              </div>

              {/* Duration & Pricing Type */}
              <div>
                <label className="font-bold text-slate-700 block mb-1.5">Select Time & Rate</label>
                <div className="grid grid-cols-4 gap-2 text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setWalkInDuration(15);
                      setWalkInPricingType('15m');
                    }}
                    className={`p-2 rounded-xl border transition-all ${
                      walkInDuration === 15 ? 'bg-indigo-50 border-indigo-600 text-indigo-900 font-bold' : 'border-slate-200'
                    }`}
                  >
                    <div>15 Min</div>
                    <div className="font-bold text-indigo-600 mt-0.5">{formatCurrency(walkInStation.pricing.rate15m)}</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setWalkInDuration(30);
                      setWalkInPricingType('30m');
                    }}
                    className={`p-2 rounded-xl border transition-all ${
                      walkInDuration === 30 ? 'bg-indigo-50 border-indigo-600 text-indigo-900 font-bold' : 'border-slate-200'
                    }`}
                  >
                    <div>30 Min</div>
                    <div className="font-bold text-indigo-600 mt-0.5">{formatCurrency(walkInStation.pricing.rate30m)}</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setWalkInDuration(60);
                      setWalkInPricingType('60m');
                    }}
                    className={`p-2 rounded-xl border transition-all ${
                      walkInDuration === 60 ? 'bg-indigo-50 border-indigo-600 text-indigo-900 font-bold' : 'border-slate-200'
                    }`}
                  >
                    <div>60 Min</div>
                    <div className="font-bold text-indigo-600 mt-0.5">{formatCurrency(walkInStation.pricing.rate60m)}</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setWalkInDuration(90);
                      setWalkInPricingType('session');
                    }}
                    className={`p-2 rounded-xl border transition-all ${
                      walkInDuration === 90 ? 'bg-indigo-50 border-indigo-600 text-indigo-900 font-bold' : 'border-slate-200'
                    }`}
                  >
                    <div>Full (90m)</div>
                    <div className="font-bold text-indigo-600 mt-0.5">{formatCurrency(walkInStation.pricing.rateSession)}</div>
                  </button>
                </div>
              </div>

              {/* Players count */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Player Count</label>
                  <select
                    value={walkInPlayers}
                    onChange={(e) => setWalkInPlayers(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-white font-medium focus:outline-hidden"
                  >
                    {Array.from({ length: walkInStation.maxPlayers }, (_, i) => i + 1).map(n => (
                      <option key={n} value={n}>{n} Player{n > 1 ? 's' : ''}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Special Game Note</label>
                  <input
                    type="text"
                    placeholder="e.g. F1 Monza, Tekken 8"
                    value={walkInNotes}
                    onChange={(e) => setWalkInNotes(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 font-medium focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold uppercase tracking-wider transition-all"
                >
                  Start Session & Start Countdown
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* CONCESSIONS POS DRAWER / MODAL */}
      {/* ============================================================ */}
      {activeAddOnStation && activeAddOnStation.currentSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl p-6 border border-slate-200 animate-in fade-in zoom-in-95 duration-200 max-h-[85vh] flex flex-col">
            <button
              onClick={() => setActiveAddOnStation(null)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600"
            >
              ✕
            </button>

            <div className="space-y-1 mb-4">
              <div className="inline-block px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                SNACKS & BEVERAGES POS
              </div>
              <h3 className="text-xl font-black text-slate-900">
                Add Items to {activeAddOnStation.name} Tab
              </h3>
              <p className="text-xs text-slate-500">
                Guest: <span className="font-bold text-slate-800">{activeAddOnStation.currentSession.customerName}</span>
              </p>
            </div>

            {/* Concession Grid */}
            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {concessions.map(item => {
                const currentQty = activeAddOnStation.currentSession?.addOns.find(a => a.item.id === item.id)?.quantity || 0;

                return (
                  <div
                    key={item.id}
                    className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="font-bold text-slate-900">{item.name}</div>
                      <div className="text-[11px] text-indigo-600 font-semibold">
                        {formatCurrency(item.price)} • {item.category}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleAddConcession(activeAddOnStation.id, item.id, -1)}
                        disabled={currentQty <= 0}
                        className="w-7 h-7 rounded-lg bg-white border border-slate-300 text-slate-700 font-bold flex items-center justify-center disabled:opacity-30"
                      >
                        -
                      </button>
                      <span className="w-5 text-center font-bold text-slate-900 text-sm">
                        {currentQty}
                      </span>
                      <button
                        onClick={() => handleAddConcession(activeAddOnStation.id, item.id, 1)}
                        className="w-7 h-7 rounded-lg bg-slate-900 text-white font-bold flex items-center justify-center"
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-4 mt-3 border-t border-slate-100 flex justify-between items-center">
              <div>
                <div className="text-[10px] text-slate-400 uppercase font-semibold">Concessions Total on Tab</div>
                <div className="text-lg font-black text-indigo-600">
                  {formatCurrency(activeAddOnStation.currentSession.addOns.reduce((sum, a) => sum + a.item.price * a.quantity, 0))}
                </div>
              </div>
              <button
                onClick={() => setActiveAddOnStation(null)}
                className="py-2.5 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
              >
                Done Updating Tab
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* CHECKOUT & BILL GENERATOR MODAL */}
      {/* ============================================================ */}
      {checkoutStation && checkoutStation.currentSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl p-6 border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setCheckoutStation(null)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600"
            >
              ✕
            </button>

            <div className="space-y-1 mb-4">
              <div className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                SESSION CHECKOUT & BILLING
              </div>
              <h3 className="text-xl font-black text-slate-900">
                Checkout: {checkoutStation.name}
              </h3>
              <p className="text-xs text-slate-500">
                Customer: <span className="font-bold text-slate-800">{checkoutStation.currentSession.customerName}</span>
              </p>
            </div>

            <form onSubmit={handleExecuteCheckout} className="space-y-4 text-xs">
              {/* Itemized preview */}
              <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-2">
                <div className="flex justify-between text-slate-700">
                  <span>Base Play Time ({checkoutStation.currentSession.durationMinutes} min)</span>
                  <span className="font-semibold">{formatCurrency(checkoutStation.currentSession.baseCost)}</span>
                </div>

                {checkoutStation.currentSession.extensions.map((ext, idx) => (
                  <div key={idx} className="flex justify-between text-indigo-600">
                    <span>+ Extension (+{ext.minutes}m)</span>
                    <span className="font-semibold">+{formatCurrency(ext.cost)}</span>
                  </div>
                ))}

                {checkoutStation.currentSession.addOns.map((addon, idx) => (
                  <div key={idx} className="flex justify-between text-slate-600">
                    <span>{addon.quantity}x {addon.item.name}</span>
                    <span>{formatCurrency(addon.item.price * addon.quantity)}</span>
                  </div>
                ))}

                <div className="pt-2 border-t border-slate-200 flex justify-between font-bold text-slate-900 text-sm">
                  <span>Estimated Total (incl. 8% tax)</span>
                  <span className="text-indigo-600 text-base">
                    {formatCurrency(
                      (
                        checkoutStation.currentSession.baseCost +
                        checkoutStation.currentSession.extensions.reduce((sum, e) => sum + e.cost, 0) +
                        checkoutStation.currentSession.addOns.reduce((sum, a) => sum + a.item.price * a.quantity, 0) -
                        checkoutDiscount
                      ) * 1.08
                    )}
                  </span>
                </div>
              </div>

              {/* Discount / Loyalty adjustment */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Discount ($)</label>
                  <input
                    type="number"
                    min={0}
                    step="0.5"
                    value={checkoutDiscount}
                    onChange={(e) => setCheckoutDiscount(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Discount Reason</label>
                  <input
                    type="text"
                    placeholder="e.g. Loyalty Stamp 5, Promo"
                    value={checkoutDiscountReason}
                    onChange={(e) => setCheckoutDiscountReason(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-hidden"
                  />
                </div>
              </div>

              {/* Payment Method */}
              <div>
                <label className="font-bold text-slate-700 block mb-1">Payment Method</label>
                <select
                  value={checkoutPaymentMethod}
                  onChange={(e) => setCheckoutPaymentMethod(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-white font-medium focus:outline-hidden"
                >
                  <option value="Credit Card (Visa/MasterCard)">💳 Credit / Debit Card</option>
                  <option value="Apple Pay / Google Pay">🍎 Apple Pay / Google Pay</option>
                  <option value="Cash Tendered">💵 Cash</option>
                  <option value="Mall Gift Card">🎁 Mall Gift Card</option>
                  <option value="Loyalty Points Credit">👑 Loyalty Points</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Staff Attendant</label>
                <input
                  type="text"
                  value={checkoutStaff}
                  onChange={(e) => setCheckoutStaff(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-hidden"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2"
                >
                  <Receipt className="w-4 h-4 text-cyan-300" />
                  Process Payment & Print Official Receipt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* STATION TRANSFER MODAL */}
      {/* ============================================================ */}
      {transferSourceStation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 border border-slate-200">
            <button
              onClick={() => setTransferSourceStation(null)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-slate-400"
            >
              ✕
            </button>
            <h3 className="text-lg font-black text-slate-900 mb-1">Transfer Active Session</h3>
            <p className="text-xs text-slate-500 mb-4">
              Move {transferSourceStation.currentSession?.customerName} from {transferSourceStation.code} to another open station:
            </p>

            <div className="space-y-2">
              {stations.filter(s => s.status === 'available').length === 0 ? (
                <div className="p-4 text-center text-xs text-rose-600 bg-rose-50 rounded-xl">
                  No other stations currently available for transfer.
                </div>
              ) : (
                stations.filter(s => s.status === 'available').map(st => (
                  <button
                    key={st.id}
                    onClick={() => handleTransfer(st.id)}
                    className="w-full p-3 rounded-2xl bg-slate-50 hover:bg-indigo-50 hover:border-indigo-300 border border-slate-200 flex items-center justify-between text-xs text-left transition-all"
                  >
                    <div>
                      <span className="font-bold text-slate-900">{st.code}</span> - {st.name}
                      <div className="text-[10px] text-slate-500">{st.category}</div>
                    </div>
                    <ArrowRightLeft className="w-4 h-4 text-indigo-600" />
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MAINTENANCE TOGGLE MODAL */}
      {/* ============================================================ */}
      {maintenanceStation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 border border-slate-200">
            <button
              onClick={() => setMaintenanceStation(null)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-slate-400"
            >
              ✕
            </button>
            <h3 className="text-lg font-black text-slate-900 mb-1">
              {maintenanceStation.status === 'maintenance' ? 'Reopen Station' : 'Set to Maintenance'}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Station: {maintenanceStation.name} ({maintenanceStation.code})
            </p>

            <form onSubmit={handleSaveMaintenance} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Service / Issue Notes</label>
                <textarea
                  required
                  rows={3}
                  placeholder="e.g. Lens sanitization, steering calibration, sensor replacement"
                  value={maintNotes}
                  onChange={(e) => setMaintNotes(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-hidden"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Technician / Staff Name</label>
                <input
                  type="text"
                  value={maintTech}
                  onChange={(e) => setMaintTech(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-hidden"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold uppercase tracking-wider"
                >
                  {maintenanceStation.status === 'maintenance' ? 'Complete Service & Set Available' : 'Confirm Maintenance Mode'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Official Receipt Modal */}
      <ReceiptModal
        receipt={checkoutReceipt}
        onClose={() => setCheckoutReceipt(null)}
      />
    </div>
  );
};
