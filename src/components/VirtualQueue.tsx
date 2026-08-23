import React, { useState } from 'react';
import { QueueEntry, StationCategory, Station } from '../types';
import { api } from '../api';
import { Clock, Users, Smartphone, CheckCircle, Bell, ArrowRight, X, Sparkles, AlertCircle, Shield, MessageSquare } from 'lucide-react';
import confetti from 'canvas-confetti';

interface VirtualQueueProps {
  queue: QueueEntry[];
  stations: Station[];
  onQueueUpdated: () => void;
  defaultCategory?: StationCategory;
}

export const VirtualQueue: React.FC<VirtualQueueProps> = ({
  queue,
  stations,
  onQueueUpdated,
  defaultCategory
}) => {
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [partySize, setPartySize] = useState(2);
  const [requestedCategory, setRequestedCategory] = useState<StationCategory | 'Any Available'>(
    defaultCategory || 'Any Available'
  );
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [myQueueEntry, setMyQueueEntry] = useState<QueueEntry | null>(null);

  const waitingEntries = queue.filter(q => q.status === 'waiting' || q.status === 'notified');
  const availableStationsCount = stations.filter(s => s.status === 'available').length;

  const handleJoinQueue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim()) {
      alert('Please enter your name and phone number for SMS notifications.');
      return;
    }

    setIsSubmitting(true);
    try {
      const entry = await api.joinQueue({
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        partySize,
        requestedCategory,
        notes: notes.trim()
      });

      setMyQueueEntry(entry);
      setIsJoinModalOpen(false);
      onQueueUpdated();

      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.6 }
        });
      } catch (err) {}
    } catch (err: any) {
      alert(err.message || 'Failed to join queue.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLeaveQueue = async (id: string) => {
    if (!confirm('Are you sure you want to leave the virtual queue?')) return;
    try {
      await api.leaveQueue(id);
      if (myQueueEntry?.id === id) {
        setMyQueueEntry(null);
      }
      onQueueUpdated();
    } catch (err: any) {
      alert(err.message || 'Error leaving queue.');
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12 animate-in fade-in duration-300 transition-colors duration-200">
      
      {/* Header Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-slate-900 border border-slate-800 shadow-xl p-6 sm:p-10 text-white">
        <div className="absolute inset-0 bg-gradient-to-r from-amber-950/90 via-slate-900/90 to-indigo-950/80" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 text-xs font-semibold border border-amber-400/30">
              <Clock className="w-3.5 h-3.5" />
              <span>LIVE VIRTUAL WAITLIST & SMART SMS BUZZER</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight">Nexus Smart Virtual Queue</h1>
            <p className="text-slate-300 text-xs sm:text-sm max-w-xl leading-relaxed">
              Don&apos;t stand in line! Join the queue, explore mall shops or grab food, and we&apos;ll send an automated SMS text when your rig is sanitized and ready.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsJoinModalOpen(true)}
            className="py-3 px-6 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-xl shadow-amber-500/20 transition-all hover:scale-105 active:scale-95 shrink-0 cursor-pointer"
          >
            + Join Virtual Queue Now
          </button>
        </div>

        {/* Quick Stats Bar */}
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6 pt-6 border-t border-slate-800 text-xs">
          <div className="flex items-center gap-3 bg-slate-950/60 p-3 rounded-2xl border border-slate-800/80">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 font-bold text-lg">
              {waitingEntries.length}
            </div>
            <div>
              <div className="font-bold text-white text-sm">Parties in Line</div>
              <div className="text-slate-400 text-[11px]">Average turnaround ~10 min</div>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-slate-950/60 p-3 rounded-2xl border border-slate-800/80">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 font-bold text-lg">
              {availableStationsCount}
            </div>
            <div>
              <div className="font-bold text-white text-sm">Stations Ready</div>
              <div className="text-slate-400 text-[11px]">Immediate seating possible</div>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-slate-950/60 p-3 rounded-2xl border border-slate-800/80">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 font-bold text-lg">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-white text-sm">SMS Smart Buzzers</div>
              <div className="text-slate-400 text-[11px]">Free real-time text alert</div>
            </div>
          </div>
        </div>
      </div>

      {/* User's Active Queue Status Card (if joined) */}
      {myQueueEntry && (
        <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 p-6 rounded-3xl text-slate-950 shadow-2xl relative overflow-hidden animate-in slide-in-from-top-4 duration-300">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-slate-950 text-amber-400 text-xs font-black uppercase">
                <Sparkles className="w-3.5 h-3.5" />
                <span>You Are Active in Line!</span>
              </div>
              <h3 className="text-2xl font-black">
                {myQueueEntry.customerName}, your party ({myQueueEntry.partySize}P) is queued
              </h3>
              <p className="text-xs font-bold text-slate-900">
                Requested: <span className="underline">{myQueueEntry.requestedCategory}</span> • SMS alert enabled on {myQueueEntry.customerPhone}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="bg-slate-950 text-white px-5 py-3 rounded-2xl text-center shadow-md">
                <div className="text-[10px] text-amber-400 font-bold uppercase font-mono">Estimated Wait</div>
                <div className="text-2xl font-black font-mono">~{myQueueEntry.estimatedWaitMinutes}m</div>
              </div>

              <button
                type="button"
                onClick={() => handleLeaveQueue(myQueueEntry.id)}
                className="py-3 px-4 rounded-xl bg-slate-950/20 hover:bg-slate-950/30 text-slate-950 font-bold text-xs transition-colors cursor-pointer"
              >
                Leave Queue
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Live Waitlist Board */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-xl p-6 space-y-4">
        <div className="flex justify-between items-center pb-3 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Live Virtual Queue Board</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Real-time queue tracking for Mall Level 2 arena</p>
          </div>
          <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-cyan-700 dark:text-cyan-400 text-xs font-bold font-mono border border-slate-200 dark:border-slate-700">
            {waitingEntries.length} waiting
          </span>
        </div>

        {waitingEntries.length === 0 ? (
          <div className="py-12 text-center text-slate-400 dark:text-slate-500 space-y-2">
            <Clock className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-600 stroke-1" />
            <p className="font-bold text-sm text-slate-700 dark:text-slate-300">No one currently in queue</p>
            <p className="text-xs text-slate-500">All gaming stations are either ready or have open slots right now!</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {waitingEntries.map((entry, index) => {
              const isNotified = entry.status === 'notified';

              return (
                <div
                  key={entry.id}
                  className="py-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-cyan-700 dark:text-cyan-300 font-mono font-black text-xs flex items-center justify-center">
                      #{index + 1}
                    </div>
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-2">
                        <span>{entry.customerName}</span>
                        {isNotified && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30 animate-pulse flex items-center gap-1">
                            <Bell className="w-3 h-3" />
                            SMS Sent - Ready to Seat
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 mt-0.5">
                        <span className="font-semibold text-cyan-600 dark:text-cyan-400">{entry.requestedCategory}</span>
                        <span>•</span>
                        <span>Party of {entry.partySize}</span>
                        {entry.notes && (
                          <>
                            <span>•</span>
                            <span className="italic text-slate-600 dark:text-slate-400">&quot;{entry.notes}&quot;</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
                    <div className="text-right">
                      <div className="text-xs font-bold text-amber-600 dark:text-amber-400 font-mono">
                        ~{Math.max(2, entry.estimatedWaitMinutes - index * 3)} min wait
                      </div>
                      <div className="text-[10px] text-slate-400 dark:text-slate-500">
                        Joined {new Date(entry.joinedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleLeaveQueue(entry.id)}
                      className="text-xs text-slate-400 hover:text-rose-500 dark:text-slate-500 dark:hover:text-rose-400 p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                      title="Remove from queue"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Join Queue Modal */}
      {isJoinModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-6 border border-slate-200 dark:border-slate-800 animate-in fade-in zoom-in-95 duration-200 text-slate-900 dark:text-white">
            <button
              type="button"
              onClick={() => setIsJoinModalOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-2 mb-5">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-700 dark:text-amber-400 text-[11px] font-bold border border-amber-400/30">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Virtual Buzzer Pass</span>
              </div>
              <h3 className="text-xl font-black text-slate-900 dark:text-white">Join Arena Waitlist</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">We will hold your spot and text you when a station opens.</p>
            </div>

            <form onSubmit={handleJoinQueue} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Your Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Jordan Smith"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 font-medium focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Mobile Phone (for SMS alert) *</label>
                <input
                  type="tel"
                  required
                  placeholder="(555) 000-0000"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 font-medium focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Party Size</label>
                  <select
                    value={partySize}
                    onChange={(e) => setPartySize(Number(e.target.value))}
                    className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white font-medium focus:outline-none focus:border-amber-400"
                  >
                    {[1, 2, 3, 4, 5, 6].map(n => (
                      <option key={n} value={n}>{n} Player{n > 1 ? 's' : ''}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Desired Station</label>
                  <select
                    value={requestedCategory}
                    onChange={(e) => setRequestedCategory(e.target.value as any)}
                    className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white font-medium focus:outline-none focus:border-amber-400"
                  >
                    <option value="Any Available">Any First Open</option>
                    <option value="VR Pod">VR Odyssey Pod</option>
                    <option value="Racing Simulator">Apex F1 Motion Rig</option>
                    <option value="Console Lounge">PS5 / Xbox VIP Lounge</option>
                    <option value="Pool / Billiards">Championship Pool Table</option>
                    <option value="Arcade & Rhythm">Retro Arcade / DDR</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Notes / Preferences</label>
                <input
                  type="text"
                  placeholder="e.g. Beat Saber co-op, F1 Monaco track"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 font-medium focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all disabled:opacity-50 shadow-lg cursor-pointer"
                >
                  {isSubmitting ? 'Joining Waitlist...' : 'Confirm & Get SMS Buzzer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
