import React, { useState, useMemo } from 'react';
import { Station, ConcessionItem, Booking } from '../types';
import { api } from '../api';
import { formatCurrency, generateTimeSlots, formatTimeSlotDisplay } from '../utils/formatters';
import { QRCodePass } from './QRCodePass';
import confetti from 'canvas-confetti';
import {
  X,
  Calendar,
  Clock,
  Users,
  Sparkles,
  ChevronLeft,
  CheckCircle2,
  CreditCard,
  Smartphone,
  Check,
  Tag,
  ShieldCheck,
  Printer,
  Download,
  Share2,
  Copy,
  Info,
  MapPin,
  Trophy,
  Coffee,
  Sliders,
  Tv,
  ArrowRight,
  Flame,
  Star
} from 'lucide-react';

interface BookingFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  station: Station;
  concessions: ConcessionItem[];
  onBookingSuccess: (booking: Booking) => void;
}

type StepKey = 'datetime' | 'experience' | 'addons' | 'guest_payment';

export const BookingFormModal: React.FC<BookingFormModalProps> = ({
  isOpen,
  onClose,
  station,
  concessions,
  onBookingSuccess,
}) => {
  // Current active step
  const [currentStep, setCurrentStep] = useState<StepKey>('datetime');

  // Dates
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const tomorrowStr = useMemo(() => new Date(Date.now() + 86400000).toISOString().split('T')[0], []);

  // Form states
  const [date, setDate] = useState<string>(todayStr);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>('16:00');
  const [durationMinutes, setDurationMinutes] = useState<number>(60);
  const [playerCount, setPlayerCount] = useState<number>(station.minPlayers || 1);
  const [selectedGameFocus, setSelectedGameFocus] = useState<string>(station.games[0] || 'Open Session');
  const [equipmentPreference, setEquipmentPreference] = useState<string>('Standard Pro Setup');

  // Add-ons & VIP options
  const [selectedAddons, setSelectedAddons] = useState<{ [itemId: string]: number }>({});
  const [includeProRecording, setIncludeProRecording] = useState<boolean>(false);
  const [includeCoachAssist, setIncludeCoachAssist] = useState<boolean>(false);

  // Guest Details
  const [customerName, setCustomerName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [customerEmail, setCustomerEmail] = useState<string>('');
  const [specialRequests, setSpecialRequests] = useState<string>('');
  const [sendSmsReminder, setSendSmsReminder] = useState<boolean>(true);

  // Promo Code
  const [promoCodeInput, setPromoCodeInput] = useState<string>('');
  const [appliedPromo, setAppliedPromo] = useState<{ code: string; discountPercent: number } | null>(null);
  const [promoError, setPromoError] = useState<string>('');

  // Payment
  const [paymentMethod, setPaymentMethod] = useState<'credit_card' | 'apple_pay' | 'cash' | 'loyalty_points'>('credit_card');
  const [cardNumber, setCardNumber] = useState<string>('•••• •••• •••• 4242');
  const [cardExpiry, setCardExpiry] = useState<string>('12/28');
  const [cardCvv, setCardCvv] = useState<string>('923');

  // Submission & Confirmed State
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);
  const [activeTabNotice, setActiveTabNotice] = useState<'sms' | 'email'>('sms');
  const [copiedCode, setCopiedCode] = useState<boolean>(false);

  if (!isOpen) return null;

  // Time Slots grouped by period
  const allSlots = generateTimeSlots(10, 22, 30);
  const timeSlotsByPeriod = {
    afternoon: allSlots.filter(s => {
      const h = parseInt(s.split(':')[0], 10);
      return h >= 12 && h < 17;
    }),
    evening: allSlots.filter(s => {
      const h = parseInt(s.split(':')[0], 10);
      return h >= 17 && h < 20;
    }),
    night: allSlots.filter(s => {
      const h = parseInt(s.split(':')[0], 10);
      return h >= 20 || h < 12;
    })
  };

  // Pricing calculations
  const calculatePricing = () => {
    let baseTimeRate = station.pricing.rate60m;
    if (durationMinutes === 15) baseTimeRate = station.pricing.rate15m;
    else if (durationMinutes === 30) baseTimeRate = station.pricing.rate30m;
    else if (durationMinutes === 60) baseTimeRate = station.pricing.rate60m;
    else if (durationMinutes === 90) baseTimeRate = station.pricing.rateSession;

    // Party extra charge if over 2 players
    const extraPlayerFee = playerCount > 2 ? (playerCount - 2) * 5 : 0;

    // Concessions total
    let concessionsTotal = 0;
    Object.entries(selectedAddons).forEach(([itemId, qty]) => {
      const item = concessions.find(c => c.id === itemId);
      const numQty = Number(qty) || 0;
      if (item && numQty > 0) {
        concessionsTotal += item.price * numQty;
      }
    });

    // VIP upgrades
    const recordingFee = includeProRecording ? 5.00 : 0;
    const coachingFee = includeCoachAssist ? 10.00 : 0;
    const vipTotal = recordingFee + coachingFee;

    const subtotal = baseTimeRate + extraPlayerFee + concessionsTotal + vipTotal;
    
    // Promo discount
    const discountAmount = appliedPromo ? (subtotal * appliedPromo.discountPercent) / 100 : 0;
    const finalTotal = Math.max(0, subtotal - discountAmount);

    return {
      baseTimeRate,
      extraPlayerFee,
      concessionsTotal,
      vipTotal,
      subtotal,
      discountAmount,
      finalTotal,
      loyaltyPointsToEarn: Math.floor(finalTotal * 10)
    };
  };

  const pricing = calculatePricing();

  // Handle Promo Code Apply
  const handleApplyPromo = () => {
    setPromoError('');
    const clean = promoCodeInput.trim().toUpperCase();
    if (!clean) return;

    if (clean === 'WELCOME10' || clean === 'FIRSTPLAY') {
      setAppliedPromo({ code: clean, discountPercent: 10 });
    } else if (clean === 'VIP20' || clean === 'CLIENTDEMO') {
      setAppliedPromo({ code: clean, discountPercent: 20 });
    } else if (clean === 'GAMER50') {
      setAppliedPromo({ code: clean, discountPercent: 50 });
    } else {
      setPromoError('Invalid promo code. Try "WELCOME10" or "VIP20"');
    }
  };

  // Addon counter stepper
  const handleAddonDelta = (itemId: string, delta: number) => {
    setSelectedAddons(prev => {
      const cur = prev[itemId] || 0;
      const next = Math.max(0, cur + delta);
      return { ...prev, [itemId]: next };
    });
  };

  // Quick Demo Auto-fill for showcasing to clients!
  const handleQuickDemoFill = () => {
    setCustomerName('Alex Chen (VIP Guest)');
    setCustomerPhone('(555) 234-8921');
    setCustomerEmail('alex.chen@gamingdemo.com');
    setSpecialRequests('Please reserve the Pro direct-drive steering wheel and clean VR gasket.');
    setSelectedTimeSlot('17:30');
    setDurationMinutes(60);
    setPlayerCount(2);
    setIncludeProRecording(true);
    setAppliedPromo({ code: 'VIP20', discountPercent: 20 });
    setPromoCodeInput('VIP20');
  };

  const handleNextStep = () => {
    if (currentStep === 'datetime') setCurrentStep('experience');
    else if (currentStep === 'experience') setCurrentStep('addons');
    else if (currentStep === 'addons') setCurrentStep('guest_payment');
  };

  const handlePrevStep = () => {
    if (currentStep === 'guest_payment') setCurrentStep('addons');
    else if (currentStep === 'addons') setCurrentStep('experience');
    else if (currentStep === 'experience') setCurrentStep('datetime');
  };

  // Submit Booking
  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim()) {
      alert('Please provide your name and contact phone number to finalize your reservation pass.');
      return;
    }

    setIsSubmitting(true);
    try {
      const newBooking = await api.createBooking({
        stationId: station.id,
        stationName: station.name,
        category: station.category,
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim() || `${customerName.toLowerCase().replace(/\s+/g, '')}@guestmail.com`,
        customerPhone: customerPhone.trim(),
        date,
        timeSlot: selectedTimeSlot,
        durationMinutes,
        playerCount,
        paymentMethod,
        specialRequests: specialRequests.trim() + (includeProRecording ? ' [VIP 4K Recording]' : '') + (includeCoachAssist ? ' [Pro Coach Session]' : ''),
        totalPrice: pricing.finalTotal
      });

      onBookingSuccess(newBooking);
      setConfirmedBooking(newBooking);

      try {
        confetti({
          particleCount: 100,
          spread: 80,
          origin: { y: 0.5 }
        });
      } catch (err) {
        // ignore
      }
    } catch (err: any) {
      alert(err.message || 'Error processing reservation. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Copy Code to Clipboard
  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2500);
  };

  // Simulated calendar ICS download
  const handleDownloadCalendar = () => {
    if (!confirmedBooking) return;
    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Nexus Gaming Arena//EN
BEGIN:VEVENT
SUMMARY:Nexus Gaming: ${confirmedBooking.stationName}
DESCRIPTION:Reservation at Nexus Arena Mall Level 2. Pass Code: ${confirmedBooking.confirmationCode}
DTSTART:${confirmedBooking.date.replace(/-/g, '')}T${confirmedBooking.timeSlot.replace(':', '')}00
DURATION:PT${confirmedBooking.durationMinutes}M
LOCATION:Suite #204, Nexus Gaming Arena, Central Mall
END:VEVENT
END:VCALENDAR`;
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Nexus_Booking_${confirmedBooking.confirmationCode}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-y-auto bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 rounded-3xl shadow-2xl w-full max-w-5xl overflow-hidden flex flex-col max-h-[94vh] my-auto relative">
        
        {/* ========================================================================= */}
        {/* MODAL TOP HEADER BANNER */}
        {/* ========================================================================= */}
        <div className="relative bg-gradient-to-r from-slate-900 via-indigo-950/90 to-slate-900 p-4 sm:p-6 border-b border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0 text-white">
          <div className="flex items-center gap-3.5 relative z-10">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600/30 border border-indigo-500/30 flex items-center justify-center text-cyan-400 font-mono font-black text-sm shrink-0 shadow-inner">
              {station.code}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-cyan-400/20 text-cyan-300 border border-cyan-400/30">
                  {station.category}
                </span>
                <span className="text-xs text-slate-300 flex items-center gap-1 font-medium">
                  <MapPin className="w-3 h-3 text-violet-400" />
                  Mall Level 2 • Suite #204
                </span>
              </div>
              <h2 className="text-lg sm:text-2xl font-black text-white tracking-tight mt-0.5">
                {station.name}
              </h2>
            </div>
          </div>

          {/* Top Actions: Client Demo Autofill & Close */}
          <div className="flex items-center gap-2 self-end sm:self-center relative z-10">
            {!confirmedBooking && (
              <button
                type="button"
                onClick={handleQuickDemoFill}
                title="Populate demo customer & selections for client presentation"
                className="px-3 py-1.5 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 border border-amber-400/40 text-amber-300 text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs active:scale-95 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden xs:inline">Quick</span> Demo Fill
              </button>
            )}
            
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-colors cursor-pointer"
              title="Close Modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* STEPPER PROGRESS BAR (Hidden on confirmation screen) */}
        {/* ========================================================================= */}
        {!confirmedBooking && (
          <div className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-2.5 shrink-0">
            <div className="grid grid-cols-4 gap-2 text-xs">
              {[
                { id: 'datetime', label: '1. Date & Time', icon: Calendar },
                { id: 'experience', label: '2. Duration & Party', icon: Clock },
                { id: 'addons', label: '3. VIP & Concessions', icon: Coffee },
                { id: 'guest_payment', label: '4. Guest & Pay', icon: CreditCard },
              ].map((step, idx) => {
                const isCurrent = currentStep === step.id;
                const isPassed = 
                  (step.id === 'datetime' && currentStep !== 'datetime') ||
                  (step.id === 'experience' && (currentStep === 'addons' || currentStep === 'guest_payment')) ||
                  (step.id === 'addons' && currentStep === 'guest_payment');

                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => setCurrentStep(step.id as StepKey)}
                    className={`flex items-center justify-center sm:justify-start gap-2 py-2 px-2 sm:px-3 rounded-xl transition-all text-center sm:text-left cursor-pointer ${
                      isCurrent
                        ? 'bg-indigo-600 text-white font-bold shadow-md shadow-indigo-600/30'
                        : isPassed
                        ? 'bg-emerald-50 dark:bg-slate-800/80 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-slate-800 font-semibold'
                        : 'bg-slate-100 dark:bg-slate-900/40 text-slate-500 hover:text-slate-800 dark:hover:text-slate-400'
                    }`}
                  >
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] shrink-0 ${
                      isPassed ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400' : isCurrent ? 'bg-white/20 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                    }`}>
                      {isPassed ? <Check className="w-3 h-3" /> : idx + 1}
                    </div>
                    <span className="hidden sm:inline truncate">{step.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* MAIN BODY: 2-COLUMN RESPONSIVE LAYOUT */}
        {/* ========================================================================= */}
        <div className="flex-1 overflow-y-auto">
          {!confirmedBooking ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 min-h-full">
              
              {/* LEFT COLUMN: INTERACTIVE FORM STEPS (lg:col-span-7) */}
              <div className="lg:col-span-7 p-4 sm:p-6 md:p-8 space-y-6">
                
                {/* ------------------------------------------------------------------- */}
                {/* STEP 1: DATE & TIME */}
                {/* ------------------------------------------------------------------- */}
                {currentStep === 'datetime' && (
                  <div className="space-y-6 animate-in fade-in-50 duration-200">
                    <div>
                      <div className="flex items-center justify-between">
                        <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                          <Calendar className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                          Select Reservation Date
                        </h3>
                        <span className="text-xs text-indigo-700 dark:text-indigo-300 font-semibold bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-1 rounded-full border border-indigo-200 dark:border-indigo-800/40">
                          Instant Station Sync
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        Choose your day to play. Slots open 7 days in advance.
                      </p>
                    </div>

                    {/* Quick Date Selection Cards */}
                    <div className="grid grid-cols-3 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setDate(todayStr)}
                        className={`p-3.5 rounded-2xl border text-left transition-all relative overflow-hidden cursor-pointer ${
                          date === todayStr
                            ? 'bg-indigo-50 dark:bg-indigo-600/20 border-indigo-500 text-indigo-950 dark:text-white ring-2 ring-indigo-500/30'
                            : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700/70 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <div className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">Today</div>
                        <div className="text-sm font-bold mt-0.5">
                          {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                        </div>
                        <span className="inline-block mt-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">● Available Now</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setDate(tomorrowStr)}
                        className={`p-3.5 rounded-2xl border text-left transition-all relative overflow-hidden cursor-pointer ${
                          date === tomorrowStr
                            ? 'bg-indigo-50 dark:bg-indigo-600/20 border-indigo-500 text-indigo-950 dark:text-white ring-2 ring-indigo-500/30'
                            : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700/70 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <div className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">Tomorrow</div>
                        <div className="text-sm font-bold mt-0.5">
                          {new Date(Date.now() + 86400000).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                        </div>
                        <span className="inline-block mt-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">● Fast Booking</span>
                      </button>

                      <div className="relative">
                        <label className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-1">
                          Custom Date
                        </label>
                        <input
                          type="date"
                          value={date}
                          min={todayStr}
                          onChange={(e) => setDate(e.target.value)}
                          className="w-full p-2.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                    </div>

                    {/* Time Slots Section */}
                    <div className="space-y-4 pt-2">
                      <div className="flex items-center justify-between">
                        <label className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                          <Clock className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                          Choose Arrival Time Slot
                        </label>
                        <span className="text-xs font-bold text-cyan-700 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-950/60 px-2.5 py-0.5 rounded-full border border-cyan-200 dark:border-cyan-800/40">
                          Selected: {formatTimeSlotDisplay(selectedTimeSlot)}
                        </span>
                      </div>

                      {/* Afternoon Slots */}
                      <div className="space-y-2">
                        <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                          ☀️ Afternoon (12:00 PM – 5:00 PM)
                        </div>
                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                          {timeSlotsByPeriod.afternoon.map(slot => (
                            <button
                              key={slot}
                              type="button"
                              onClick={() => setSelectedTimeSlot(slot)}
                              className={`py-3 px-2 rounded-xl text-xs font-bold transition-all text-center flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                                selectedTimeSlot === slot
                                  ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-black shadow-md scale-[1.02]'
                                  : 'bg-white dark:bg-slate-800/80 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700/60'
                              }`}
                            >
                              <span>{formatTimeSlotDisplay(slot)}</span>
                              <span className={`text-[9px] ${selectedTimeSlot === slot ? 'text-cyan-100 font-extrabold' : 'text-emerald-600 dark:text-emerald-400 font-semibold'}`}>
                                Open Slot
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Prime Evening Slots */}
                      <div className="space-y-2 pt-2">
                        <div className="text-[11px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                          <Flame className="w-3.5 h-3.5" />
                          <span>🔥 Prime Evening (5:00 PM – 8:00 PM)</span>
                        </div>
                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                          {timeSlotsByPeriod.evening.map(slot => (
                            <button
                              key={slot}
                              type="button"
                              onClick={() => setSelectedTimeSlot(slot)}
                              className={`py-3 px-2 rounded-xl text-xs font-bold transition-all text-center flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                                selectedTimeSlot === slot
                                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white font-black shadow-md scale-[1.02]'
                                  : 'bg-white dark:bg-slate-800/80 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700/60'
                              }`}
                            >
                              <span>{formatTimeSlotDisplay(slot)}</span>
                              <span className={`text-[9px] ${selectedTimeSlot === slot ? 'text-amber-100 font-bold' : 'text-amber-600 dark:text-amber-400 font-semibold'}`}>
                                Peak Hour
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Late Night Slots */}
                      <div className="space-y-2 pt-2">
                        <div className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                          <span>🌙 Night Gaming (8:00 PM – 10:00 PM)</span>
                        </div>
                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                          {timeSlotsByPeriod.night.map(slot => (
                            <button
                              key={slot}
                              type="button"
                              onClick={() => setSelectedTimeSlot(slot)}
                              className={`py-3 px-2 rounded-xl text-xs font-bold transition-all text-center flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                                selectedTimeSlot === slot
                                  ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-black shadow-md scale-[1.02]'
                                  : 'bg-white dark:bg-slate-800/80 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700/60'
                              }`}
                            >
                              <span>{formatTimeSlotDisplay(slot)}</span>
                              <span className={`text-[9px] ${selectedTimeSlot === slot ? 'text-cyan-100 font-extrabold' : 'text-slate-500 dark:text-slate-400 font-semibold'}`}>
                                Chill Session
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* ------------------------------------------------------------------- */}
                {/* STEP 2: DURATION & EXPERIENCE SETTINGS */}
                {/* ------------------------------------------------------------------- */}
                {currentStep === 'experience' && (
                  <div className="space-y-6 animate-in fade-in-50 duration-200">
                    <div>
                      <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                        <Clock className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                        Duration & Party Configuration
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        Select play time length and player count for station setup.
                      </p>
                    </div>

                    {/* Duration Selection Cards */}
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                        Select Session Duration
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {[
                          { mins: 15, label: '15 Mins', tag: 'Sprint', price: station.pricing.rate15m },
                          { mins: 30, label: '30 Mins', tag: 'Standard', price: station.pricing.rate30m },
                          { mins: 60, label: '60 Mins', tag: 'Most Popular', price: station.pricing.rate60m, popular: true },
                          { mins: 90, label: '90 Mins', tag: 'Full Session', price: station.pricing.rateSession },
                        ].map(opt => (
                          <button
                            key={opt.mins}
                            type="button"
                            onClick={() => setDurationMinutes(opt.mins)}
                            className={`p-3.5 rounded-2xl border text-left transition-all relative cursor-pointer ${
                              durationMinutes === opt.mins
                                ? 'bg-indigo-50 dark:bg-indigo-600/30 border-indigo-500 text-slate-900 dark:text-white ring-2 ring-indigo-500/40 shadow-sm'
                                : 'bg-white dark:bg-slate-800/60 border-slate-200 dark:border-slate-700/80 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {opt.popular && (
                              <span className="absolute -top-2.5 right-2 px-2 py-0.5 bg-amber-400 text-[9px] font-black text-slate-950 rounded-full uppercase tracking-wider shadow-xs">
                                POPULAR
                              </span>
                            )}
                            <div className="text-xs font-bold text-slate-500 dark:text-slate-400">{opt.tag}</div>
                            <div className="text-base font-extrabold text-slate-900 dark:text-white mt-0.5">{opt.label}</div>
                            <div className="text-sm font-black text-cyan-600 dark:text-cyan-400 mt-1">
                              {formatCurrency(opt.price)}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Party Size Stepper */}
                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                            <Users className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                            Number of Players
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            Station supports {station.minPlayers === station.maxPlayers ? `${station.maxPlayers} player` : `${station.minPlayers} to ${station.maxPlayers} players`}
                          </p>
                        </div>

                        {/* Interactive Counter */}
                        <div className="flex items-center gap-3 bg-white dark:bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-xs">
                          <button
                            type="button"
                            onClick={() => setPlayerCount(Math.max(station.minPlayers, playerCount - 1))}
                            disabled={playerCount <= station.minPlayers}
                            className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 disabled:opacity-30 text-slate-800 dark:text-white font-bold flex items-center justify-center transition-all cursor-pointer"
                          >
                            -
                          </button>
                          <span className="font-mono font-black text-base text-cyan-600 dark:text-cyan-400 w-8 text-center">
                            {playerCount}
                          </span>
                          <button
                            type="button"
                            onClick={() => setPlayerCount(Math.min(station.maxPlayers, playerCount + 1))}
                            disabled={playerCount >= station.maxPlayers}
                            className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 disabled:opacity-30 text-slate-800 dark:text-white font-bold flex items-center justify-center transition-all cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Game Focus & Setup Pre-configuration */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                          <Tv className="w-3.5 h-3.5 text-violet-500 dark:text-violet-400" />
                          Pre-Load Game / Title
                        </label>
                        <select
                          value={selectedGameFocus}
                          onChange={(e) => setSelectedGameFocus(e.target.value)}
                          className="w-full p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                          {station.games.map(g => (
                            <option key={g} value={g}>{g}</option>
                          ))}
                          <option value="Open Custom Session">Any / Decide on Arrival</option>
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                          <Sliders className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
                          Hardware Calibration Mode
                        </label>
                        <select
                          value={equipmentPreference}
                          onChange={(e) => setEquipmentPreference(e.target.value)}
                          className="w-full p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                          <option value="Standard Pro Setup">Standard Pro Setup</option>
                          <option value="Direct Drive Max Force (Pro Drivers)">Direct Drive Max Force (Pro Drivers)</option>
                          <option value="Comfort Foam + Clean VR Headstrap">Comfort Foam + Clean VR Headstrap</option>
                          <option value="Tournament Esports Low-Latency">Tournament Esports Low-Latency</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {/* ------------------------------------------------------------------- */}
                {/* STEP 3: CONCESSIONS & VIP ADD-ONS */}
                {/* ------------------------------------------------------------------- */}
                {currentStep === 'addons' && (
                  <div className="space-y-6 animate-in fade-in-50 duration-200">
                    <div>
                      <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                        <Coffee className="w-5 h-5 text-amber-500 dark:text-amber-400" />
                        Snacks, Refreshments & VIP Upgrades
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        Enjoy chilled drinks and gourmet snacks served directly to your station while you play.
                      </p>
                    </div>

                    {/* VIP Enhancements */}
                    <div className="p-4 rounded-2xl bg-indigo-50/60 dark:bg-gradient-to-r dark:from-violet-950/40 dark:via-indigo-950/40 dark:to-slate-900 border border-indigo-200 dark:border-indigo-800/40 space-y-3">
                      <div className="text-xs font-bold text-indigo-700 dark:text-indigo-300 uppercase tracking-wider flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-amber-500 dark:text-amber-400" />
                        Arena VIP Enhancements
                      </div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {/* 4K Recording Option */}
                        <div
                          onClick={() => setIncludeProRecording(!includeProRecording)}
                          className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                            includeProRecording
                              ? 'bg-indigo-100 dark:bg-indigo-600/30 border-indigo-400 text-slate-900 dark:text-white'
                              : 'bg-white dark:bg-slate-800/50 border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                        >
                          <div className="space-y-0.5">
                            <div className="text-xs font-bold">📹 4K Gameplay Recording</div>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400">USB drive or cloud link of your session</div>
                          </div>
                          <div className="text-right">
                            <span className="text-xs font-black text-cyan-600 dark:text-cyan-400">+$5.00</span>
                            <div className={`w-4 h-4 rounded-md mx-auto mt-1 flex items-center justify-center text-[10px] ${includeProRecording ? 'bg-indigo-600 text-white' : 'border border-slate-300 dark:border-slate-600'}`}>
                              {includeProRecording && <Check className="w-3 h-3" />}
                            </div>
                          </div>
                        </div>

                        {/* Coach Option */}
                        <div
                          onClick={() => setIncludeCoachAssist(!includeCoachAssist)}
                          className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                            includeCoachAssist
                              ? 'bg-indigo-100 dark:bg-indigo-600/30 border-indigo-400 text-slate-900 dark:text-white'
                              : 'bg-white dark:bg-slate-800/50 border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                        >
                          <div className="space-y-0.5">
                            <div className="text-xs font-bold">🏆 Pro Coach & Lap Tuner</div>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400">1-on-1 tips to beat the arena leaderboard</div>
                          </div>
                          <div className="text-right">
                            <span className="text-xs font-black text-cyan-600 dark:text-cyan-400">+$10.00</span>
                            <div className={`w-4 h-4 rounded-md mx-auto mt-1 flex items-center justify-center text-[10px] ${includeCoachAssist ? 'bg-indigo-600 text-white' : 'border border-slate-300 dark:border-slate-600'}`}>
                              {includeCoachAssist && <Check className="w-3 h-3" />}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Concessions Grid */}
                    <div className="space-y-3">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                        Snack & Drink Menu
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-64 overflow-y-auto pr-1">
                        {concessions.map(item => {
                          const qty = selectedAddons[item.id] || 0;
                          return (
                            <div
                              key={item.id}
                              className={`p-3 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                                qty > 0
                                  ? 'bg-indigo-50 dark:bg-slate-800 border-indigo-400 dark:border-indigo-500/80 ring-1 ring-indigo-500/20'
                                  : 'bg-white dark:bg-slate-800/40 border-slate-200 dark:border-slate-700/60 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                {item.image ? (
                                  <img
                                    src={item.image}
                                    alt={item.name}
                                    className="w-10 h-10 rounded-xl object-cover shrink-0 border border-slate-200 dark:border-slate-700"
                                    referrerPolicy="no-referrer"
                                  />
                                ) : (
                                  <div className="w-10 h-10 rounded-xl bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-300 text-xs font-bold shrink-0">
                                    🍿
                                  </div>
                                )}
                                <div className="min-w-0">
                                  <div className="text-xs font-bold text-slate-900 dark:text-white truncate">{item.name}</div>
                                  <div className="text-[11px] text-cyan-700 dark:text-cyan-400 font-semibold">
                                    {formatCurrency(item.price)}
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-900 px-2 py-1 rounded-xl border border-slate-200 dark:border-slate-700 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => handleAddonDelta(item.id, -1)}
                                  className="w-6 h-6 rounded-lg bg-white dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-bold text-xs flex items-center justify-center cursor-pointer shadow-2xs"
                                >
                                  -
                                </button>
                                <span className="w-4 text-center font-bold text-xs text-slate-900 dark:text-white">
                                  {qty}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleAddonDelta(item.id, 1)}
                                  className="w-6 h-6 rounded-lg bg-white dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-bold text-xs flex items-center justify-center cursor-pointer shadow-2xs"
                                >
                                  +
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* ------------------------------------------------------------------- */}
                {/* STEP 4: GUEST INFORMATION & PAYMENT */}
                {/* ------------------------------------------------------------------- */}
                {currentStep === 'guest_payment' && (
                  <form onSubmit={handleFinalSubmit} className="space-y-6 animate-in fade-in-50 duration-200">
                    <div>
                      <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                        <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                        Guest Verification & Instant Pass
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        Enter contact info to receive your official digital pass and live SMS access alert.
                      </p>
                    </div>

                    {/* Guest Contact Inputs */}
                    <div className="space-y-3 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200 dark:border-slate-700/80">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider block mb-1">
                            Full Name <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Alex Mercer"
                            value={customerName}
                            onChange={(e) => setCustomerName(e.target.value)}
                            className="w-full p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                        </div>

                        <div>
                          <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider block mb-1">
                            Mobile Phone (for SMS Pass) <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="tel"
                            required
                            placeholder="(555) 000-0000"
                            value={customerPhone}
                            onChange={(e) => setCustomerPhone(e.target.value)}
                            className="w-full p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider block mb-1">
                            Email Address (for Wallet & Calendar)
                          </label>
                          <input
                            type="email"
                            placeholder="alex@example.com"
                            value={customerEmail}
                            onChange={(e) => setCustomerEmail(e.target.value)}
                            className="w-full p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                        </div>

                        <div>
                          <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider block mb-1">
                            Special Requests / Hardware Note
                          </label>
                          <input
                            type="text"
                            placeholder="Controller size, birthday group, etc."
                            value={specialRequests}
                            onChange={(e) => setSpecialRequests(e.target.value)}
                            className="w-full p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                        </div>
                      </div>

                      {/* SMS Toggle */}
                      <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer pt-1">
                        <input
                          type="checkbox"
                          checked={sendSmsReminder}
                          onChange={(e) => setSendSmsReminder(e.target.checked)}
                          className="w-4 h-4 rounded-sm border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-indigo-600 focus:ring-indigo-500"
                        />
                        <span>Send instant SMS reminder 15 minutes before station reservation</span>
                      </label>
                    </div>

                    {/* Promo Code System */}
                    <div className="p-3.5 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-700/80 space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                          <Tag className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
                          Have a Promo / VIP Voucher Code?
                        </label>
                        {appliedPromo && (
                          <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                            ✓ {appliedPromo.discountPercent}% Discount Applied
                          </span>
                        )}
                      </div>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Try WELCOME10 or VIP20"
                          value={promoCodeInput}
                          onChange={(e) => setPromoCodeInput(e.target.value)}
                          className="flex-1 p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono font-bold text-slate-900 dark:text-white uppercase placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                        <button
                          type="button"
                          onClick={handleApplyPromo}
                          className="px-4 py-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-900 dark:text-white text-xs font-bold transition-colors cursor-pointer"
                        >
                          Apply
                        </button>
                      </div>
                      {promoError && (
                        <p className="text-[11px] text-rose-500 font-medium">{promoError}</p>
                      )}
                    </div>

                    {/* Payment Method Selector */}
                    <div className="space-y-3">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider block">
                        Select Payment Method
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        {[
                          { id: 'credit_card', label: 'Credit Card', icon: CreditCard },
                          { id: 'apple_pay', label: 'Apple / G-Pay', icon: Smartphone },
                          { id: 'cash', label: 'Mall Desk', icon: MapPin },
                          { id: 'loyalty_points', label: 'VIP Points', icon: Star },
                        ].map(method => {
                          const MethodIcon = method.icon;
                          const isSel = paymentMethod === method.id;
                          return (
                            <button
                              key={method.id}
                              type="button"
                              onClick={() => setPaymentMethod(method.id as any)}
                              className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
                                isSel
                                  ? 'bg-indigo-600 text-white border-indigo-400 font-bold shadow-md shadow-indigo-600/20'
                                  : 'bg-white dark:bg-slate-800/60 border-slate-200 dark:border-slate-700/80 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              <MethodIcon className="w-4 h-4" />
                              <span className="text-xs font-semibold">{method.label}</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Interactive Credit Card Preview */}
                      {paymentMethod === 'credit_card' && (
                        <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 border border-slate-700 text-white space-y-3">
                          <div className="flex items-center justify-between text-xs text-slate-300">
                            <span className="font-mono">Nexus Secure Encrypted Checkout</span>
                            <span className="text-emerald-400 font-bold">256-Bit SSL</span>
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            <div className="col-span-2">
                              <label className="text-[10px] text-slate-300 uppercase font-semibold block mb-0.5">Card Number</label>
                              <input
                                type="text"
                                value={cardNumber}
                                onChange={(e) => setCardNumber(e.target.value)}
                                className="w-full p-2 rounded-lg bg-slate-800 border border-slate-700 text-xs font-mono text-white"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] text-slate-300 uppercase font-semibold block mb-0.5">Exp / CVV</label>
                              <div className="flex gap-1">
                                <input
                                  type="text"
                                  value={cardExpiry}
                                  onChange={(e) => setCardExpiry(e.target.value)}
                                  className="w-1/2 p-2 rounded-lg bg-slate-800 border border-slate-700 text-xs font-mono text-white text-center"
                                />
                                <input
                                  type="text"
                                  value={cardCvv}
                                  onChange={(e) => setCardCvv(e.target.value)}
                                  className="w-1/2 p-2 rounded-lg bg-slate-800 border border-slate-700 text-xs font-mono text-white text-center"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </form>
                )}

              </div>

              {/* RIGHT COLUMN: STICKY REAL-TIME ORDER TICKET SUMMARY (lg:col-span-5) */}
              <div className="lg:col-span-5 bg-slate-50 dark:bg-slate-950/80 p-4 sm:p-6 md:p-8 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 flex flex-col justify-between space-y-6">
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                      <Trophy className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                      Live Reservation Ticket
                    </h4>
                    <span className="text-[11px] font-bold text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950 px-2 py-0.5 rounded-full border border-indigo-200 dark:border-indigo-800">
                      Real-Time
                    </span>
                  </div>

                  {/* Station Preview Card */}
                  <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex gap-3 items-center shadow-xs">
                    <img
                      src={station.image}
                      alt={station.name}
                      className="w-16 h-16 rounded-xl object-cover shrink-0 border border-slate-200 dark:border-slate-700"
                      referrerPolicy="no-referrer"
                    />
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold text-cyan-700 dark:text-cyan-400 uppercase">{station.category}</div>
                      <div className="text-sm font-bold text-slate-900 dark:text-white truncate">{station.name}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {date} @ {formatTimeSlotDisplay(selectedTimeSlot)}
                      </div>
                    </div>
                  </div>

                  {/* Itemized Breakdown */}
                  <div className="space-y-2 text-xs pt-2 border-t border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">Station Play ({durationMinutes} mins):</span>
                      <span className="font-semibold text-slate-900 dark:text-white">{formatCurrency(pricing.baseTimeRate)}</span>
                    </div>

                    {playerCount > 2 && (
                      <div className="flex justify-between">
                        <span className="text-slate-500 dark:text-slate-400">Extra Players ({playerCount - 2}):</span>
                        <span className="font-semibold text-slate-900 dark:text-white">{formatCurrency(pricing.extraPlayerFee)}</span>
                      </div>
                    )}

                    {pricing.concessionsTotal > 0 && (
                      <div className="flex justify-between">
                        <span className="text-slate-500 dark:text-slate-400">Concessions & Refreshments:</span>
                        <span className="font-semibold text-slate-900 dark:text-white">{formatCurrency(pricing.concessionsTotal)}</span>
                      </div>
                    )}

                    {pricing.vipTotal > 0 && (
                      <div className="flex justify-between text-indigo-700 dark:text-indigo-300">
                        <span>VIP Enhancements:</span>
                        <span className="font-semibold">{formatCurrency(pricing.vipTotal)}</span>
                      </div>
                    )}

                    {pricing.discountAmount > 0 && (
                      <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-semibold">
                        <span>Promo Code ({appliedPromo?.code}):</span>
                        <span>-{formatCurrency(pricing.discountAmount)}</span>
                      </div>
                    )}

                    <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-baseline justify-between">
                      <div>
                        <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Estimated Total</div>
                        <div className="text-[11px] text-cyan-700 dark:text-cyan-400 font-medium flex items-center gap-1 mt-0.5">
                          <Star className="w-3 h-3 text-amber-500 dark:text-amber-400" />
                          Earns +{pricing.loyaltyPointsToEarn} VIP Points
                        </div>
                      </div>
                      <div className="text-2xl sm:text-3xl font-black text-cyan-600 dark:text-cyan-400">
                        {formatCurrency(pricing.finalTotal)}
                      </div>
                    </div>
                  </div>

                  {/* Cancellation / Guarantee Policy note */}
                  <div className="p-3 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 text-[11px] text-slate-500 dark:text-slate-400 flex items-start gap-2 shadow-2xs">
                    <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    <span>
                      Free cancellation up to 1 hour before start time. Instant SMS reminder included.
                    </span>
                  </div>
                </div>

                {/* Bottom Action / Navigation Buttons */}
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
                  {currentStep !== 'guest_payment' ? (
                    <div className="flex gap-2">
                      {currentStep !== 'datetime' && (
                        <button
                          type="button"
                          onClick={handlePrevStep}
                          className="py-3 px-4 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs transition-all flex items-center gap-1 cursor-pointer"
                        >
                          <ChevronLeft className="w-4 h-4" />
                          Back
                        </button>
                      )}
                      
                      <button
                        type="button"
                        onClick={handleNextStep}
                        className="flex-1 py-3 px-6 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-black text-xs uppercase tracking-wider shadow-md shadow-indigo-600/30 flex items-center justify-center gap-2 transition-all active:scale-[0.99] cursor-pointer"
                      >
                        <span>Continue to Next Step</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={handlePrevStep}
                        className="py-3 px-4 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs transition-all flex items-center gap-1 cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        Back
                      </button>

                      <button
                        type="button"
                        onClick={handleFinalSubmit}
                        disabled={isSubmitting}
                        className="flex-1 py-3.5 px-6 rounded-xl bg-gradient-to-r from-cyan-500 via-emerald-500 to-cyan-500 hover:from-cyan-400 hover:to-emerald-400 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-cyan-500/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50 active:scale-[0.99] cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4" />
                        <span>{isSubmitting ? 'Securing Station...' : 'Confirm & Reserve Pass'}</span>
                      </button>
                    </div>
                  )}
                </div>

              </div>

            </div>
          ) : (
            /* ========================================================================= */
            /* CONFIRMED BOOKING / OFFICIAL DIGITAL PASS SCREEN */
            /* ========================================================================= */
            <div className="p-6 sm:p-8 space-y-6 max-w-3xl mx-auto">
              
              <div className="text-center space-y-2">
                <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto shadow-md">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <h3 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
                  Reservation Confirmed!
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
                  Your station is locked in at Nexus Gaming Arena. Show this digital pass or SMS confirmation at the kiosk.
                </p>
              </div>

              {/* Digital Pass VIP Ticket Card */}
              <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-8 rounded-3xl shadow-2xl relative border border-slate-700 overflow-hidden">
                <div className="absolute top-0 right-0 w-40 h-40 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
                
                <div className="flex flex-col sm:flex-row justify-between items-center gap-6 relative z-10">
                  <div className="space-y-4 flex-1 text-center sm:text-left">
                    <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                      <span className="px-3 py-1 rounded-full bg-cyan-400/20 text-cyan-300 text-[10px] font-extrabold tracking-wider uppercase border border-cyan-400/30">
                        OFFICIAL NEXUS DIGITAL PASS
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                        ACTIVE • READY TO PLAY
                      </span>
                    </div>

                    <div>
                      <h4 className="text-2xl sm:text-3xl font-black text-white">{confirmedBooking.stationName}</h4>
                      <p className="text-xs text-slate-400 font-medium mt-0.5">Nexus Gaming Arena • Level 2 Cinema Wing</p>
                    </div>
                    
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-2">
                      <div className="bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/60">
                        <div className="text-slate-400 text-[9px] uppercase font-semibold">Date & Time</div>
                        <div className="font-bold text-cyan-300 text-xs mt-0.5">
                          {confirmedBooking.date} @ {formatTimeSlotDisplay(confirmedBooking.timeSlot)}
                        </div>
                      </div>

                      <div className="bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/60">
                        <div className="text-slate-400 text-[9px] uppercase font-semibold">Session Length</div>
                        <div className="font-bold text-white text-xs mt-0.5">{confirmedBooking.durationMinutes} Minutes</div>
                      </div>

                      <div className="bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/60">
                        <div className="text-slate-400 text-[9px] uppercase font-semibold">Guest Name</div>
                        <div className="font-bold text-white text-xs mt-0.5 truncate">{confirmedBooking.customerName}</div>
                      </div>

                      <div className="bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/60">
                        <div className="text-slate-400 text-[9px] uppercase font-semibold">Pass Code</div>
                        <div className="font-mono font-black text-cyan-400 text-xs mt-0.5">{confirmedBooking.confirmationCode}</div>
                      </div>
                    </div>
                  </div>

                  {/* QR Code Pass Box */}
                  <div className="shrink-0 flex flex-col items-center bg-white/5 p-4 rounded-2xl border border-white/10">
                    <QRCodePass code={confirmedBooking.confirmationCode} size={120} />
                    <span className="text-[10px] text-slate-400 mt-2 font-mono">Scan At Front Desk</span>
                    <button
                      type="button"
                      onClick={() => handleCopyCode(confirmedBooking.confirmationCode)}
                      className="mt-2 text-[10px] text-cyan-400 hover:text-cyan-300 font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Copy className="w-3 h-3" />
                      {copiedCode ? 'Copied!' : 'Copy Code'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Action Buttons: Calendar, Print, Share */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={handleDownloadCalendar}
                  className="py-3 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-xs cursor-pointer"
                >
                  <Download className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                  <span>Add to Calendar (.ics)</span>
                </button>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="py-3 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-xs cursor-pointer"
                >
                  <Printer className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                  <span>Print Digital Pass</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleCopyCode(`https://nexusarena.demo/pass/${confirmedBooking.confirmationCode}`)}
                  className="col-span-2 sm:col-span-1 py-3 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-xs cursor-pointer"
                >
                  <Share2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Share Pass Link</span>
                </button>
              </div>

              {/* Instant Notification Simulator */}
              <div className="space-y-3 bg-slate-100 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Smartphone className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    Instant Dispatch Alerts Preview
                  </span>
                  <div className="flex rounded-lg bg-slate-200 dark:bg-slate-800 p-0.5 text-[11px] font-semibold">
                    <button
                      type="button"
                      onClick={() => setActiveTabNotice('sms')}
                      className={`px-3 py-1 rounded-md transition-all cursor-pointer ${
                        activeTabNotice === 'sms' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      SMS Pass
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTabNotice('email')}
                      className={`px-3 py-1 rounded-md transition-all cursor-pointer ${
                        activeTabNotice === 'email' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      Email Receipt
                    </button>
                  </div>
                </div>

                {activeTabNotice === 'sms' ? (
                  <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-mono text-slate-800 dark:text-slate-300 space-y-1.5 shadow-2xs">
                    <div className="text-[10px] text-cyan-600 dark:text-cyan-400 font-bold">FROM: NEXUS-ARENA (555-019-4263)</div>
                    <p className="leading-relaxed">
                      💬 &quot;Hi {confirmedBooking.customerName}! Your station pass for {confirmedBooking.stationName} is active for {confirmedBooking.date} at {formatTimeSlotDisplay(confirmedBooking.timeSlot)}. Pass Code: {confirmedBooking.confirmationCode}. Head directly to Mall Level 2!&quot;
                    </p>
                  </div>
                ) : (
                  <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-300 space-y-1.5 shadow-2xs">
                    <div className="flex justify-between font-semibold text-[11px] text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 pb-1.5">
                      <span>To: {confirmedBooking.customerEmail}</span>
                      <span>Pass: {confirmedBooking.confirmationCode}</span>
                    </div>
                    <p className="leading-relaxed">
                      Your session reservation with Nexus Gaming Arena is confirmed. Calendar file attached. Total Paid: {formatCurrency(confirmedBooking.totalPrice)}.
                    </p>
                  </div>
                )}
              </div>

              {/* Done / Return Button */}
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full sm:w-auto py-3.5 px-8 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-black text-xs uppercase tracking-wider transition-all shadow-md shadow-indigo-600/30 cursor-pointer"
                >
                  Return to Arena Catalog
                </button>
              </div>

            </div>
          )}
        </div>

      </div>
    </div>
  );
};
