import React, { useState, useEffect } from 'react';
import { Station, Booking, QueueEntry, ConcessionItem, CustomerProfile, StationCategory } from './types';
import { api } from './api';
import { CustomerBooking } from './components/CustomerBooking';
import { SlotAvailabilityMatrix } from './components/SlotAvailabilityMatrix';
import { VirtualQueue } from './components/VirtualQueue';
import { StaffDashboard } from './components/StaffDashboard';
import { OwnerDashboard } from './components/OwnerDashboard';
import { CustomerAccounts } from './components/CustomerAccounts';
import { LeftSideSidebar, PortalView } from './components/LeftSideSidebar';
import { StaffAccessModal } from './components/StaffAccessModal';
import { BookingFormModal } from './components/BookingFormModal';
import { ThemeToggle } from './context/ThemeContext';
import {
  Gamepad2,
  Clock,
  LayoutDashboard,
  BarChart3,
  Award,
  RefreshCw,
  MapPin,
  ShieldCheck,
  Lock,
  Calendar,
  Zap,
  Menu,
  ChevronRight,
  Flame,
  Search,
  Sparkles,
  Sliders
} from 'lucide-react';

export default function App() {
  const [activeView, setActiveView] = useState<PortalView>('booking');
  const [stations, setStations] = useState<Station[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [queue, setQueue] = useState<QueueEntry[]>([]);
  const [concessions, setConcessions] = useState<ConcessionItem[]>([]);
  const [customers, setCustomers] = useState<CustomerProfile[]>([]);
  const [activeCustomer, setActiveCustomer] = useState<CustomerProfile | null>(null);
  
  // App state
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isResetting, setIsResetting] = useState<boolean>(false);
  const [queuePrefCategory, setQueuePrefCategory] = useState<StationCategory | undefined>(undefined);
  
  // Left Sidebar state
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);

  // Security & Role isolation
  const [isStaffAuthenticated, setIsStaffAuthenticated] = useState<boolean>(false);
  const [isStaffAuthModalOpen, setIsStaffAuthModalOpen] = useState<boolean>(false);
  const [pendingStaffTargetView, setPendingStaffTargetView] = useState<PortalView>('staff');

  // Direct Slot-Booking Trigger Modal
  const [slotBookingStation, setSlotBookingStation] = useState<Station | null>(null);
  const [isSlotBookingModalOpen, setIsSlotBookingModalOpen] = useState<boolean>(false);

  // Load all initial data from backend API
  const fetchAllData = async (isInitial = false) => {
    try {
      if (isInitial) setIsLoading(true);
      const [stData, bkData, qData, conData, custData] = await Promise.all([
        api.getStations(),
        api.getBookings(),
        api.getQueue(),
        api.getConcessions(),
        api.getCustomers()
      ]);

      setStations(stData);
      setBookings(bkData);
      setQueue(qData);
      setConcessions(conData);
      setCustomers(custData);

      if (custData.length > 0 && (!activeCustomer || isInitial)) {
        setActiveCustomer(custData[0]);
      }
    } catch (err) {
      console.error('Error fetching gaming zone data:', err);
    } finally {
      if (isInitial) setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData(true);
    // Poll data every 4 seconds for live synchronized countdowns
    const interval = setInterval(() => {
      fetchAllData(false);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleResetDemo = async () => {
    if (!confirm('Reset all gaming stations, bookings, and receipts to default demo data?')) return;
    try {
      setIsResetting(true);
      await api.resetDemoData();
      await fetchAllData(true);
    } catch (err) {
      alert('Failed to reset demo data');
    } finally {
      setIsResetting(false);
    }
  };

  const handleOpenQueue = (category?: StationCategory) => {
    setQueuePrefCategory(category);
    setActiveView('queue');
  };

  const handleSelectView = (view: PortalView) => {
    // If trying to access staff or analytics without auth, trigger modal
    if ((view === 'staff' || view === 'analytics') && !isStaffAuthenticated) {
      setPendingStaffTargetView(view);
      setIsStaffAuthModalOpen(true);
      return;
    }
    setActiveView(view);
  };

  const handleOpenStaffAuth = (targetView: PortalView) => {
    setPendingStaffTargetView(targetView);
    setIsStaffAuthModalOpen(true);
  };

  const handleStaffAuthSuccess = () => {
    setIsStaffAuthenticated(true);
    setIsStaffAuthModalOpen(false);
    setActiveView(pendingStaffTargetView);
  };

  const handleLockStaffMode = () => {
    setIsStaffAuthenticated(false);
    setActiveView('booking');
  };

  const handleSelectStationSlot = (station: Station, _date: string, _timeSlot: string) => {
    setSlotBookingStation(station);
    setIsSlotBookingModalOpen(true);
  };

  const activeStationsCount = stations.filter(s => s.status === 'occupied').length;
  const freeStationsCount = stations.filter(s => s.status === 'available').length;
  const waitingQueueCount = queue.filter(q => q.status === 'waiting').length;

  const getViewMeta = () => {
    switch (activeView) {
      case 'booking':
        return {
          title: 'Station Booking Portal',
          subtitle: 'Choose premium VR pods, F1 racing rigs, console lounges & billiard tables',
          icon: Gamepad2,
          color: 'text-cyan-600 dark:text-cyan-400',
          badge: 'Online Booking'
        };
      case 'slots':
        return {
          title: 'Live Slot Availability Radar',
          subtitle: 'Real-time schedule timeline & instant direct slot reservations',
          icon: Calendar,
          color: 'text-emerald-600 dark:text-emerald-400',
          badge: `${freeStationsCount} Open Now`
        };
      case 'queue':
        return {
          title: 'Virtual SMS Waitlist',
          subtitle: 'Real-time queue tracking & automated notification system',
          icon: Clock,
          color: 'text-amber-600 dark:text-amber-400',
          badge: `${waitingQueueCount} Waiting`
        };
      case 'loyalty':
        return {
          title: 'VIP Passes & Loyalty Club',
          subtitle: 'Earn credits, redeem free gaming hours & punch card perks',
          icon: Award,
          color: 'text-yellow-600 dark:text-yellow-400',
          badge: 'VIP Club'
        };
      case 'staff':
        return {
          title: 'Staff Operations & Front-Desk POS',
          subtitle: 'Live rig timers, billing receipts, snack orders & walk-in kiosk management',
          icon: LayoutDashboard,
          color: 'text-indigo-600 dark:text-indigo-400',
          badge: 'Staff Protected'
        };
      case 'analytics':
        return {
          title: 'Owner Business Analytics',
          subtitle: 'Revenue streams, peak gaming hours, station utilization & hardware telemetry',
          icon: BarChart3,
          color: 'text-cyan-600 dark:text-cyan-400',
          badge: 'Owner Protected'
        };
    }
  };

  const currentMeta = getViewMeta();
  const HeaderIcon = currentMeta.icon;

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex font-sans selection:bg-cyan-500 selection:text-white dark:selection:text-slate-950 transition-colors duration-200">
      
      {/* ============================================================ */}
      {/* LEFT SIDEBAR NAVIGATION SLIDER */}
      {/* ============================================================ */}
      <LeftSideSidebar
        activeView={activeView}
        onSelectView={handleSelectView}
        isStaffAuthenticated={isStaffAuthenticated}
        onOpenStaffAuth={handleOpenStaffAuth}
        onLockStaffMode={handleLockStaffMode}
        stations={stations}
        queue={queue}
        activeCustomer={activeCustomer}
        onResetDemo={handleResetDemo}
        isResetting={isResetting}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(prev => !prev)}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      {/* ============================================================ */}
      {/* MAIN VIEWPORT WITH FLUID ADJUSTMENT TO LEFT SIDEBAR */}
      {/* ============================================================ */}
      <div className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${
        isSidebarCollapsed ? 'md:pl-20' : 'md:pl-64'
      }`}>
        
        {/* Sleek Top App Header (Clean, dashboard-style without cluttered tabs) */}
        <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-950/90 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white shadow-xs dark:shadow-xl transition-colors">
          
          {/* Staff Session Status Banner (when staff mode is unlocked) */}
          {isStaffAuthenticated && (
            <div className="bg-gradient-to-r from-violet-700 via-indigo-700 to-slate-900 dark:from-violet-900 dark:via-indigo-900 dark:to-slate-900 px-4 py-1.5 border-b border-indigo-500/50 dark:border-indigo-700/50 flex items-center justify-between text-xs text-white">
              <div className="flex items-center gap-2 font-mono text-indigo-100">
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-300 animate-pulse" />
                <span className="font-bold uppercase tracking-wider">STAFF CONTROL SESSION ACTIVE:</span>
                <span className="hidden sm:inline">Devon K. (Front Desk POS)</span>
              </div>
              
              <button
                onClick={handleLockStaffMode}
                className="px-2.5 py-0.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 border border-rose-400/40 text-[11px] font-bold flex items-center gap-1 transition-colors"
              >
                <Lock className="w-3 h-3" />
                <span>Lock Session</span>
              </button>
            </div>
          )}

          <div className="px-4 sm:px-6 lg:px-8 py-3.5">
            <div className="flex items-center justify-between gap-4">
              
              {/* Left Title & Breadcrumb + Mobile Menu Toggle */}
              <div className="flex items-center gap-3 min-w-0">
                {/* Mobile Menu Button */}
                <button
                  type="button"
                  onClick={() => setIsMobileSidebarOpen(true)}
                  className="md:hidden p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 text-slate-700 dark:text-slate-300 dark:hover:text-white border border-slate-200 dark:border-slate-800 transition-colors"
                  aria-label="Open Navigation"
                >
                  <Menu className="w-5 h-5" />
                </button>

                <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hidden sm:flex items-center justify-center shrink-0">
                  <HeaderIcon className={`w-5 h-5 ${currentMeta.color}`} />
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h1 className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight truncate">
                      {currentMeta.title}
                    </h1>
                    <span className="hidden sm:inline-block px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-slate-100 dark:bg-slate-800 text-cyan-700 dark:text-cyan-300 border border-slate-200 dark:border-slate-700 uppercase">
                      {currentMeta.badge}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block truncate">
                    {currentMeta.subtitle}
                  </p>
                </div>
              </div>

              {/* Right Side Status, Theme Switcher & User Info */}
              <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                
                {/* Live Mall Schedule badge */}
                <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-xs">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="font-mono text-slate-700 dark:text-slate-300 font-bold">{freeStationsCount} Rigs Available</span>
                  <span className="text-slate-300 dark:text-slate-600">•</span>
                  <span className="text-slate-500 dark:text-slate-400">Mall Level 2</span>
                </div>

                {/* VIP Customer Profile Pill */}
                {activeCustomer && (
                  <button
                    onClick={() => handleSelectView('loyalty')}
                    className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 transition-colors text-left"
                  >
                    <div className="w-6 h-6 rounded-lg bg-amber-400/20 text-amber-600 dark:text-amber-300 flex items-center justify-center font-bold text-xs">
                      ★
                    </div>
                    <div className="hidden sm:block">
                      <div className="text-xs font-bold text-slate-800 dark:text-white leading-tight truncate max-w-[100px]">
                        {activeCustomer.name}
                      </div>
                      <div className="text-[10px] text-cyan-600 dark:text-cyan-400 font-mono font-medium">
                        {activeCustomer.points} pts
                      </div>
                    </div>
                  </button>
                )}

                {/* Dark / Light Theme Toggle */}
                <ThemeToggle showLabel={false} />

                {/* Staff Lock / Unlock Quick Button */}
                <button
                  type="button"
                  onClick={() => {
                    if (isStaffAuthenticated) {
                      handleLockStaffMode();
                    } else {
                      handleOpenStaffAuth('staff');
                    }
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 ${
                    isStaffAuthenticated
                      ? 'bg-indigo-50 dark:bg-indigo-950/90 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-700/60 hover:bg-indigo-100 dark:hover:bg-indigo-900'
                      : 'bg-white hover:bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 dark:hover:bg-slate-800'
                  }`}
                  title={isStaffAuthenticated ? 'Lock Staff Portal' : 'Staff Access'}
                >
                  {isStaffAuthenticated ? (
                    <>
                      <ShieldCheck className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                      <span className="hidden sm:inline">Staff Mode</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                      <span className="hidden sm:inline">Staff Login</span>
                    </>
                  )}
                </button>
              </div>

            </div>
          </div>
        </header>

        {/* Main Workspace Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {isLoading ? (
            <div className="py-24 text-center text-slate-500 space-y-3">
              <RefreshCw className="w-8 h-8 mx-auto animate-spin text-cyan-600 dark:text-cyan-500" />
              <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">Synchronizing Nexus Gaming Arena Systems...</p>
            </div>
          ) : (
            <>
              {/* 1. Customer Online Rig Booking */}
              {activeView === 'booking' && (
                <CustomerBooking
                  stations={stations}
                  concessions={concessions}
                  onBookingCreated={(newBooking) => {
                    setBookings(prev => [newBooking, ...prev]);
                    fetchAllData();
                  }}
                  onOpenQueue={handleOpenQueue}
                  onViewSlots={() => setActiveView('slots')}
                />
              )}

              {/* 2. Real-Time Slot Availability Radar */}
              {activeView === 'slots' && (
                <SlotAvailabilityMatrix
                  stations={stations}
                  bookings={bookings}
                  onSelectStationSlot={handleSelectStationSlot}
                  onOpenQueue={handleOpenQueue}
                />
              )}

              {/* 3. Virtual Queue */}
              {activeView === 'queue' && (
                <VirtualQueue
                  queue={queue}
                  stations={stations}
                  onQueueUpdated={() => fetchAllData()}
                  defaultCategory={queuePrefCategory}
                />
              )}

              {/* 4. Staff POS & Timers (Protected) */}
              {activeView === 'staff' && (
                <StaffDashboard
                  stations={stations}
                  concessions={concessions}
                  queue={queue}
                  onRefresh={() => fetchAllData()}
                />
              )}

              {/* 5. Owner Analytics (Protected) */}
              {activeView === 'analytics' && (
                <OwnerDashboard />
              )}

              {/* 6. VIP Loyalty & Passes */}
              {activeView === 'loyalty' && (
                <CustomerAccounts
                  customers={customers}
                  bookings={bookings}
                  activeCustomer={activeCustomer}
                  onSelectCustomer={(c) => setActiveCustomer(c)}
                  onCustomerUpdated={() => fetchAllData()}
                />
              )}
            </>
          )}
        </main>

        {/* Arena Footer */}
        <footer className="bg-white dark:bg-slate-950 text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-slate-900 text-xs py-8 px-4 text-center space-y-2 mt-auto transition-colors">
          <div className="flex items-center justify-center gap-2 font-bold text-slate-800 dark:text-white text-sm">
            <Gamepad2 className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
            <span>Nexus Gaming Arena & Mall Simulator Hub</span>
          </div>
          <p className="text-slate-500 dark:text-slate-400">
            Level 2, Suite #204, Central City Mall • High-Speed 10Gbps LAN • Direct Drive VR & Simulators
          </p>
          <p className="text-slate-400 dark:text-slate-500 text-[11px]">
            Front-Desk Touchscreen Kiosk & Customer Mobile Online Booking System • All rights reserved
          </p>
        </footer>
      </div>

      {/* ============================================================ */}
      {/* RESTRICTED STAFF ACCESS PIN MODAL */}
      {/* ============================================================ */}
      <StaffAccessModal
        isOpen={isStaffAuthModalOpen}
        onClose={() => setIsStaffAuthModalOpen(false)}
        onSuccess={handleStaffAuthSuccess}
        targetViewName={
          pendingStaffTargetView === 'analytics'
            ? 'Owner Business Analytics'
            : 'Staff POS & Rig Timers'
        }
      />

      {/* ============================================================ */}
      {/* DIRECT SLOT-BOOKING MODAL (TRIGGERED FROM SLOT MATRIX) */}
      {/* ============================================================ */}
      {isSlotBookingModalOpen && slotBookingStation && (
        <BookingFormModal
          isOpen={isSlotBookingModalOpen}
          onClose={() => {
            setIsSlotBookingModalOpen(false);
            setSlotBookingStation(null);
          }}
          station={slotBookingStation}
          concessions={concessions}
          onBookingSuccess={(booking) => {
            setBookings(prev => [booking, ...prev]);
            fetchAllData();
            setIsSlotBookingModalOpen(false);
            setSlotBookingStation(null);
          }}
        />
      )}

    </div>
  );
}

