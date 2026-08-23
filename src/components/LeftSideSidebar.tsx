import React from 'react';
import { 
  Gamepad2, 
  Clock, 
  LayoutDashboard, 
  BarChart3, 
  Award, 
  Sparkles, 
  Lock, 
  ShieldCheck, 
  ChevronRight, 
  ChevronLeft, 
  Sliders, 
  RefreshCw, 
  Calendar, 
  Users, 
  Zap, 
  X,
  Layers,
  Flame,
  CheckCircle2,
  Tv
} from 'lucide-react';
import { Station, QueueEntry, CustomerProfile } from '../types';
import { ThemeToggle } from '../context/ThemeContext';

export type PortalView = 'booking' | 'slots' | 'queue' | 'staff' | 'analytics' | 'loyalty';

interface LeftSideSidebarProps {
  activeView: PortalView;
  onSelectView: (view: PortalView) => void;
  isStaffAuthenticated: boolean;
  onOpenStaffAuth: (targetView: PortalView) => void;
  onLockStaffMode: () => void;
  stations: Station[];
  queue: QueueEntry[];
  activeCustomer: CustomerProfile | null;
  onResetDemo: () => void;
  isResetting: boolean;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export const LeftSideSidebar: React.FC<LeftSideSidebarProps> = ({
  activeView,
  onSelectView,
  isStaffAuthenticated,
  onOpenStaffAuth,
  onLockStaffMode,
  stations,
  queue,
  activeCustomer,
  onResetDemo,
  isResetting,
  isCollapsed,
  onToggleCollapse,
  isMobileOpen,
  onCloseMobile
}) => {
  const activeCount = stations.filter(s => s.status === 'occupied').length;
  const freeCount = stations.filter(s => s.status === 'available').length;
  const waitingCount = queue.filter(q => q.status === 'waiting').length;

  const handleTabClick = (view: PortalView, isProtected: boolean) => {
    if (isProtected && !isStaffAuthenticated) {
      onOpenStaffAuth(view);
    } else {
      onSelectView(view);
    }
    onCloseMobile();
  };

  const navItems = [
    {
      group: 'Customer Arena',
      items: [
        {
          id: 'booking' as PortalView,
          label: 'Book a Station',
          subLabel: 'VR, Simulators & Lounges',
          icon: Gamepad2,
          iconColor: 'text-cyan-600 dark:text-cyan-400',
          activeBg: 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-black shadow-md shadow-cyan-500/20',
          isProtected: false,
          badge: null
        },
        {
          id: 'slots' as PortalView,
          label: 'Slot Availability',
          subLabel: `${freeCount} Rigs Open Now`,
          icon: Calendar,
          iconColor: 'text-emerald-600 dark:text-emerald-400',
          activeBg: 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-black shadow-md shadow-emerald-500/20',
          isProtected: false,
          badge: { text: 'LIVE', color: 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30' }
        },
        {
          id: 'queue' as PortalView,
          label: 'Virtual Queue',
          subLabel: 'Live SMS Waitlist',
          icon: Clock,
          iconColor: 'text-amber-600 dark:text-amber-400',
          activeBg: 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-black shadow-md shadow-amber-500/20',
          isProtected: false,
          badge: waitingCount > 0 ? { text: `${waitingCount}`, color: 'bg-amber-400 text-slate-950 font-bold' } : null
        },
        {
          id: 'loyalty' as PortalView,
          label: 'VIP Passes & Rewards',
          subLabel: activeCustomer ? `${activeCustomer.points} pts available` : 'Punch card perks',
          icon: Award,
          iconColor: 'text-yellow-600 dark:text-yellow-400',
          activeBg: 'bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 font-black shadow-md shadow-amber-400/20',
          isProtected: false,
          badge: activeCustomer ? { text: `${activeCustomer.points}p`, color: 'bg-yellow-400/20 text-yellow-700 dark:text-yellow-300 border border-yellow-400/30' } : null
        }
      ]
    },
    {
      group: 'Staff & Operations',
      items: [
        {
          id: 'staff' as PortalView,
          label: 'Staff POS & Timers',
          subLabel: 'Walk-ins & Rig Timers',
          icon: LayoutDashboard,
          iconColor: 'text-indigo-600 dark:text-indigo-400',
          activeBg: 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-black shadow-md shadow-indigo-600/30',
          isProtected: true,
          badge: !isStaffAuthenticated ? { text: 'PIN', color: 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-300 dark:border-slate-700' } : null
        },
        {
          id: 'analytics' as PortalView,
          label: 'Owner Analytics',
          subLabel: 'Revenue & Maintenance',
          icon: BarChart3,
          iconColor: 'text-cyan-600 dark:text-cyan-400',
          activeBg: 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white font-black shadow-md shadow-indigo-500/30',
          isProtected: true,
          badge: !isStaffAuthenticated ? { text: 'PIN', color: 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-300 dark:border-slate-700' } : null
        }
      ]
    }
  ];

  const sidebarContent = (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-white select-none transition-colors duration-200">
      
      {/* Brand Header */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800/80 flex items-center justify-between">
        <div 
          onClick={() => handleTabClick('booking', false)}
          className="flex items-center gap-3 cursor-pointer overflow-hidden"
        >
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-500 via-indigo-600 to-violet-600 p-0.5 shadow-md shadow-cyan-500/20 shrink-0 flex items-center justify-center">
            <div className="w-full h-full bg-white dark:bg-slate-950 rounded-[14px] flex items-center justify-center">
              <Gamepad2 className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
            </div>
          </div>

          {!isCollapsed && (
            <div className="overflow-hidden">
              <div className="flex items-center gap-1.5">
                <span className="font-black text-base tracking-tight text-slate-900 dark:text-white uppercase truncate">
                  Nexus Arena
                </span>
                <span className="px-1.5 py-0.2 rounded-md text-[9px] font-mono font-bold bg-cyan-500/10 text-cyan-700 dark:bg-cyan-400/20 dark:text-cyan-300 border border-cyan-500/30">
                  MALL
                </span>
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1.5 truncate">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>Mall Level 2 • Suite 204</span>
              </div>
            </div>
          )}
        </div>

        {/* Collapse toggle (Desktop only) */}
        <button
          type="button"
          onClick={onToggleCollapse}
          className="hidden md:flex p-1.5 rounded-xl bg-slate-200/80 hover:bg-slate-300 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-300 dark:border-slate-800 transition-colors shrink-0"
          title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Mode Status Pill */}
      {!isCollapsed && (
        <div className="px-4 py-2.5 bg-slate-100 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800/80">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-slate-500 dark:text-slate-400 uppercase font-semibold">Mode:</span>
            {isStaffAuthenticated ? (
              <span className="flex items-center gap-1 font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/90 px-2 py-0.5 rounded-full border border-indigo-200 dark:border-indigo-700/60">
                <ShieldCheck className="w-3 h-3 text-indigo-600 dark:text-indigo-400" />
                Staff Session
              </span>
            ) : (
              <span className="flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/90 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-700/60">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Customer Portal
              </span>
            )}
          </div>
        </div>
      )}

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto p-3 space-y-6">
        {navItems.map((group, gIdx) => (
          <div key={gIdx} className="space-y-1">
            {!isCollapsed && (
              <div className="px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center justify-between">
                <span>{group.group}</span>
                {group.group.includes('Staff') && !isStaffAuthenticated && (
                  <span className="flex items-center gap-1 text-[9px] text-slate-500 dark:text-slate-400 font-normal">
                    <Lock className="w-2.5 h-2.5" /> Protected
                  </span>
                )}
              </div>
            )}

            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleTabClick(item.id, item.isProtected)}
                  className={`w-full p-2.5 rounded-2xl flex items-center gap-3 transition-all relative group ${
                    isActive
                      ? item.activeBg
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 dark:text-slate-300 dark:hover:bg-slate-900/90 dark:hover:text-white'
                  }`}
                  title={item.label}
                >
                  <div className={`p-2 rounded-xl transition-colors ${
                    isActive 
                      ? 'bg-slate-950/20 dark:bg-slate-950/90 ' + item.iconColor 
                      : 'bg-slate-200/70 text-slate-600 dark:bg-slate-900 dark:text-slate-400 group-hover:' + item.iconColor
                  }`}>
                    <Icon className="w-4 h-4" />
                  </div>

                  {!isCollapsed && (
                    <div className="text-left flex-1 truncate">
                      <div className="text-xs font-bold leading-tight flex items-center justify-between">
                        <span className="truncate">{item.label}</span>
                        {item.badge && (
                          <span className={`px-1.5 py-0.2 rounded-md text-[9px] font-mono uppercase tracking-wider shrink-0 ${item.badge.color}`}>
                            {item.badge.text}
                          </span>
                        )}
                      </div>
                      <div className={`text-[10px] truncate mt-0.5 ${
                        isActive ? (item.activeBg.includes('text-slate-950') ? 'text-slate-900/80 font-semibold' : 'text-white/90 font-medium') : 'text-slate-500 dark:text-slate-400'
                      }`}>
                        {item.subLabel}
                      </div>
                    </div>
                  )}

                  {/* Active Indicator bar */}
                  {isActive && isCollapsed && (
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-cyan-500 dark:bg-cyan-400 rounded-l-full" />
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* Telemetry, Theme Toggle & Quick Action Footer */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-900/70 space-y-2">
        
        {/* Arena Live Capacity Meter */}
        {!isCollapsed ? (
          <div className="bg-white dark:bg-slate-950 p-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-1.5 shadow-xs">
            <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1">
                <Zap className="w-3 h-3 text-cyan-600 dark:text-cyan-400" />
                ARENA CAPACITY
              </span>
              <span className="text-cyan-700 dark:text-cyan-400 font-bold">{activeCount}/{stations.length} BUSY</span>
            </div>
            <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden flex">
              <div
                className="bg-gradient-to-r from-cyan-500 to-indigo-500 h-full transition-all duration-500"
                style={{ width: `${(activeCount / Math.max(stations.length, 1)) * 100}%` }}
              />
            </div>
          </div>
        ) : (
          <div className="flex justify-center py-1">
            <div className="w-8 h-8 rounded-xl bg-slate-200 dark:bg-slate-900 text-cyan-700 dark:text-cyan-400 flex items-center justify-center text-[10px] font-mono font-bold" title={`${activeCount}/${stations.length} Rigs Busy`}>
              {activeCount}/{stations.length}
            </div>
          </div>
        )}

        {/* Theme Switcher in sidebar */}
        {!isCollapsed && (
          <div className="flex items-center justify-between px-1 py-1">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Theme</span>
            <ThemeToggle showLabel={true} />
          </div>
        )}

        {/* Staff Authentication Toggle */}
        {!isCollapsed ? (
          <>
            {isStaffAuthenticated ? (
              <button
                type="button"
                onClick={onLockStaffMode}
                className="w-full py-2 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/60 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Lock Staff Mode</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onOpenStaffAuth('staff')}
                className="w-full py-2 px-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800/60 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Staff Control Access</span>
              </button>
            )}

            <button
              type="button"
              onClick={onResetDemo}
              disabled={isResetting}
              className="w-full py-1.5 px-3 rounded-xl bg-white hover:bg-slate-200/80 dark:bg-slate-950 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 border border-slate-200 dark:border-slate-800 text-[11px] font-medium transition-colors flex items-center justify-center gap-1.5"
            >
              <RefreshCw className={`w-3 h-3 ${isResetting ? 'animate-spin' : ''}`} />
              <span>Reset Arena Demo</span>
            </button>
          </>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={() => isStaffAuthenticated ? onLockStaffMode() : onOpenStaffAuth('staff')}
              className="w-10 h-10 rounded-xl bg-slate-200 dark:bg-slate-900 hover:bg-slate-300 dark:hover:bg-slate-800 text-indigo-600 dark:text-indigo-400 flex items-center justify-center"
              title={isStaffAuthenticated ? 'Lock Staff Mode' : 'Staff Login'}
            >
              {isStaffAuthenticated ? <Lock className="w-4 h-4 text-rose-500 dark:text-rose-400" /> : <ShieldCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />}
            </button>
          </div>
        )}

      </div>
    </div>
  );

  return (
    <>
      {/* ============================================================ */}
      {/* DESKTOP / TABLET FIXED LEFT SIDEBAR */}
      {/* ============================================================ */}
      <aside
        className={`fixed top-0 left-0 z-40 hidden md:block h-screen border-r border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-2xl transition-all duration-300 ${
          isCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* ============================================================ */}
      {/* MOBILE SLIDE-OVER DRAWER */}
      {/* ============================================================ */}
      {isMobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex bg-slate-950/60 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-4/5 max-w-xs h-full bg-slate-50 dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col animate-in slide-in-from-left duration-300">
            <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Gamepad2 className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
                <span className="font-black text-base text-slate-900 dark:text-white">NEXUS ARENA</span>
              </div>
              <button
                type="button"
                onClick={onCloseMobile}
                className="p-2 rounded-xl bg-slate-200 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex-1 overflow-hidden">
              {sidebarContent}
            </div>
          </div>
          <div className="flex-1" onClick={onCloseMobile} />
        </div>
      )}
    </>
  );
};
