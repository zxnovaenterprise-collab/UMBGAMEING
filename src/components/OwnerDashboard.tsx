import React, { useState, useEffect } from 'react';
import { AnalyticsData, api } from '../api';
import { MaintenanceRecord, BillReceipt } from '../types';
import { formatCurrency } from '../utils/formatters';
import { ReceiptModal } from './ReceiptModal';
import {
  DollarSign,
  Users,
  Activity,
  Award,
  Wrench,
  Download,
  Plus,
  FileText,
  ArrowUpRight,
  Sparkles,
  X
} from 'lucide-react';

export const OwnerDashboard: React.FC = () => {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [maintenanceRecords, setMaintenanceRecords] = useState<MaintenanceRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [viewReceipt, setViewReceipt] = useState<BillReceipt | null>(null);

  // New maintenance form
  const [stationId, setStationId] = useState('st-1');
  const [technician, setTechnician] = useState('Alex Wong (Tech Lead)');
  const [description, setDescription] = useState('');
  const [cost, setCost] = useState<number>(75);
  const [status, setStatus] = useState<'Completed' | 'Pending' | 'Scheduled'>('Completed');

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [analyticsData, maintData] = await Promise.all([
        api.getAnalytics(),
        api.getMaintenanceRecords()
      ]);
      setAnalytics(analyticsData);
      setMaintenanceRecords(maintData);
    } catch (err) {
      console.error('Failed to load owner analytics:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddMaintenance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;

    try {
      await api.addMaintenanceRecord({
        stationId,
        technician: technician.trim(),
        description: description.trim(),
        cost,
        status
      });
      setIsLogModalOpen(false);
      setDescription('');
      loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to save maintenance record');
    }
  };

  const handleExportCSV = () => {
    if (!analytics) return;
    const rows = [
      ['Station Name', 'Station Code', 'Category', 'Lifetime Hours', 'Total Revenue ($)'],
      ...analytics.revenueByStation.map(s => [s.name, s.code, s.category, s.playHours, s.revenue])
    ];

    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map(e => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `nexus_arena_revenue_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (isLoading || !analytics) {
    return (
      <div className="py-20 text-center text-slate-500 dark:text-slate-400 space-y-3">
        <Activity className="w-8 h-8 mx-auto animate-spin text-cyan-500 dark:text-cyan-400" />
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Aggregating Mall Gaming Analytics...</p>
      </div>
    );
  }

  const { today, hourlyData, revenueByStation, categoryPopularity, popularGames, recentReceipts } = analytics;

  // Max value for hourly chart
  const maxHourlyRevenue = Math.max(...hourlyData.map(h => h.revenue), 100);
  const maxStationRevenue = Math.max(...revenueByStation.map(s => s.revenue), 1000);

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12 animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-8 rounded-3xl border border-slate-800 shadow-2xl relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-950/40 via-slate-900/90 to-indigo-950/40" />
        <div className="relative z-10 space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-cyan-400/20 text-cyan-300 text-xs font-mono font-bold border border-cyan-400/30">
            <Sparkles className="w-3.5 h-3.5" />
            <span>EXECUTIVE INTELLIGENCE • MALL LEVEL 2</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">Owner Business Intelligence</h1>
          <p className="text-xs text-slate-300 max-w-xl">
            Real-time station revenue, hourly footfall, game popularity, and equipment maintenance logs.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsLogModalOpen(true)}
            className="py-2.5 px-4 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-md transition-all active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>+ Log Maintenance</span>
          </button>

          <button
            type="button"
            onClick={handleExportCSV}
            className="py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-700 flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Download className="w-4 h-4 text-cyan-400" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Today's Revenue */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-xl space-y-2 text-slate-900 dark:text-white">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase font-mono">Today&apos;s Revenue</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white font-mono">
            {formatCurrency(today.totalRevenue)}
          </div>
          <div className="flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>+14.2% vs yesterday</span>
          </div>
        </div>

        {/* Occupancy Rate */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-xl space-y-2 text-slate-900 dark:text-white">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase font-mono">Arena Occupancy</span>
            <div className="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 flex items-center justify-center">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white font-mono">
            {today.activeOccupancyRate}%
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
            {today.occupiedStations} of {today.totalStations} stations active right now
          </div>
        </div>

        {/* Total Bookings & Walk-ins */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-xl space-y-2 text-slate-900 dark:text-white">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase font-mono">Today&apos;s Sessions</span>
            <div className="w-8 h-8 rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white font-mono">
            {today.totalBookings}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
            Avg. Spend: <span className="font-bold text-cyan-600 dark:text-cyan-300 font-mono">{formatCurrency(today.avgSpendPerVisit)}</span>
          </div>
        </div>

        {/* Repeat Customer Rate */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-xl space-y-2 text-slate-900 dark:text-white">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase font-mono">Loyalty Repeat Rate</span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white font-mono">
            {today.repeatCustomerRate}%
          </div>
          <div className="text-[11px] text-amber-600 dark:text-amber-400 font-medium">
            Punch-card & VIP member returns
          </div>
        </div>
      </div>

      {/* Charts Section: Hourly Footfall & Station Revenue */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Hourly Mall Trend Chart */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-xl space-y-4 text-slate-900 dark:text-white">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base">Hourly Mall Footfall & Revenue ($)</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Operating hours 10:00 AM - 10:00 PM</p>
            </div>
            <span className="text-xs font-bold font-mono text-cyan-700 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-400/10 border border-cyan-200 dark:border-cyan-400/20 px-2.5 py-1 rounded-lg">
              Peak: 6 PM - 8 PM
            </span>
          </div>

          {/* SVG Bar Chart */}
          <div className="h-56 w-full flex items-end justify-between gap-2 pt-6 pb-2 px-1">
            {hourlyData.map((item, idx) => {
              const heightPercent = Math.round((item.revenue / maxHourlyRevenue) * 100);

              return (
                <div key={idx} className="flex-1 flex flex-col items-center gap-1 group relative">
                  {/* Tooltip on hover */}
                  <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-white text-[10px] py-1 px-2 rounded-lg pointer-events-none whitespace-nowrap z-20 shadow-md border border-slate-800">
                    {item.hour}: {formatCurrency(item.revenue)} ({item.bookings} sessions)
                  </div>

                  <div className="w-full bg-slate-100 dark:bg-slate-950 rounded-t-lg h-40 flex items-end overflow-hidden border border-slate-200 dark:border-slate-800/80">
                    <div
                      className="w-full bg-gradient-to-t from-indigo-600 via-cyan-500 to-cyan-400 group-hover:from-indigo-500 group-hover:to-cyan-300 transition-all rounded-t-md"
                      style={{ height: `${heightPercent}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono font-medium truncate w-full text-center">
                    {item.hour.replace(' ', '')}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Revenue by Station Bar Ranking */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-xl space-y-4 text-slate-900 dark:text-white">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base">Revenue by Station Rig ($)</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Lifetime play hours & gross earnings</p>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">{revenueByStation.length} Rigs</span>
          </div>

          <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
            {revenueByStation.map((station, idx) => {
              const widthPercent = Math.round((station.revenue / maxStationRevenue) * 100);

              return (
                <div key={idx} className="space-y-1 text-xs">
                  <div className="flex justify-between text-slate-700 dark:text-slate-300">
                    <span className="font-bold">
                      <span className="text-cyan-600 dark:text-cyan-400 font-mono">{station.code}</span> • {station.name}
                    </span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">
                      {formatCurrency(station.revenue)}
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-200 dark:border-slate-800">
                    <div
                      className="bg-gradient-to-r from-cyan-500 to-indigo-500 h-full rounded-full transition-all duration-500"
                      style={{ width: `${widthPercent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Category Breakdown & Game Popularity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Category Share */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-xl space-y-4 text-slate-900 dark:text-white">
          <h3 className="font-bold text-slate-900 dark:text-white text-base">Category Revenue Share</h3>
          <div className="space-y-3">
            {categoryPopularity.map((cat, idx) => (
              <div key={idx} className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">{cat.category}</span>
                  <span className="font-bold text-slate-900 dark:text-white font-mono">{cat.share}%</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-200 dark:border-slate-800">
                  <div
                    className={`h-full rounded-full ${
                      idx === 0 ? 'bg-cyan-500' : idx === 1 ? 'bg-indigo-500' : idx === 2 ? 'bg-violet-500' : idx === 3 ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}
                    style={{ width: `${cat.share * 2.5}%` }}
                  />
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 flex justify-between font-mono">
                  <span>{cat.sessions} sessions logged</span>
                  <span>{formatCurrency(cat.revenue)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Most Popular Games Ranking */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-xl space-y-4 text-slate-900 dark:text-white">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-slate-900 dark:text-white text-base">Top Player Game Titles</h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">Ranked by session requests</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {popularGames.map((game, idx) => (
              <div
                key={idx}
                className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-lg bg-white dark:bg-slate-800 text-cyan-600 dark:text-cyan-400 font-mono font-bold text-[11px] flex items-center justify-center border border-slate-200 dark:border-slate-700 shadow-2xs">
                    {idx + 1}
                  </span>
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">{game.name}</div>
                    <div className="text-[10px] text-indigo-600 dark:text-indigo-400 font-medium">{game.category}</div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="font-bold text-slate-700 dark:text-slate-300 font-mono">{game.playCount} Plays</div>
                  <div className="text-[10px] text-amber-500 dark:text-amber-400 font-bold">★ {game.rating} / 5.0</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Equipment Maintenance Logs Section */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-xl p-6 space-y-4 text-slate-900 dark:text-white">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base flex items-center gap-2">
              <Wrench className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
              <span>Hardware Maintenance & Service Records</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Audit trail of sanitization, firmware updates, optic calibrations, and mechanical repairs.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsLogModalOpen(true)}
            className="py-2 px-3.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-white dark:text-slate-950 text-xs font-bold self-start sm:self-auto shadow-md transition-all active:scale-95 cursor-pointer"
          >
            + Add Service Log
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
            <thead className="bg-slate-100 dark:bg-slate-950 text-slate-600 dark:text-slate-400 uppercase font-semibold text-[10px] font-mono">
              <tr>
                <th className="p-3 rounded-l-xl">Service Date</th>
                <th className="p-3">Station Rig</th>
                <th className="p-3">Technician / Vendor</th>
                <th className="p-3">Service Description</th>
                <th className="p-3">Cost ($)</th>
                <th className="p-3 rounded-r-xl">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {maintenanceRecords.map(rec => (
                <tr key={rec.id} className="hover:bg-slate-50 dark:hover:bg-slate-950/60 transition-colors">
                  <td className="p-3 font-mono text-slate-500 dark:text-slate-400">{rec.serviceDate}</td>
                  <td className="p-3 font-bold text-slate-900 dark:text-white">{rec.stationName}</td>
                  <td className="p-3 text-slate-500 dark:text-slate-400">{rec.technician}</td>
                  <td className="p-3 text-slate-700 dark:text-slate-300 max-w-xs">{rec.description}</td>
                  <td className="p-3 font-mono font-medium">{formatCurrency(rec.cost || 0)}</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      rec.status === 'Completed'
                        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20'
                        : rec.status === 'Pending'
                        ? 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20'
                        : 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20'
                    }`}>
                      {rec.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Receipts Ledger */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-xl p-6 space-y-4 text-slate-900 dark:text-white">
        <div className="flex justify-between items-center pb-3 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base flex items-center gap-2">
              <FileText className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
              <span>Recent Checkout Transactions & Invoices</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Live transaction history processed at front desk</p>
          </div>
          <span className="text-xs font-mono font-bold text-slate-500 dark:text-slate-400">
            {recentReceipts.length} Receipts
          </span>
        </div>

        <div className="space-y-2">
          {recentReceipts.map(rec => (
            <div
              key={rec.receiptId}
              className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800/80 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-white dark:bg-slate-900 text-cyan-600 dark:text-cyan-300 font-mono font-bold flex items-center justify-center text-[10px] border border-slate-200 dark:border-slate-800 shadow-2xs">
                  {rec.stationCode}
                </div>
                <div>
                  <div className="font-bold text-slate-900 dark:text-white">{rec.customerName}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {rec.stationName} • {rec.durationMinutes} min • {rec.transactionDate}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className="font-black text-slate-900 dark:text-white text-sm font-mono">{formatCurrency(rec.total)}</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">{rec.paymentMethod}</div>
                </div>
                <button
                  type="button"
                  onClick={() => setViewReceipt(rec)}
                  className="py-1.5 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-cyan-700 dark:text-cyan-300 font-bold text-[11px] shadow-xs transition-colors cursor-pointer"
                >
                  View Receipt
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* New Maintenance Log Modal */}
      {isLogModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-6 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white">
            <button
              type="button"
              onClick={() => setIsLogModalOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-lg font-black text-slate-900 dark:text-white mb-1">Add Station Maintenance Log</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Record equipment maintenance or repairs.</p>

            <form onSubmit={handleAddMaintenance} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Station Rig</label>
                <select
                  value={stationId}
                  onChange={(e) => setStationId(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:border-cyan-500"
                >
                  {revenueByStation.map((st, i) => (
                    <option key={i} value={`st-${i+1}`}>{st.code} - {st.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Technician / Lead</label>
                <input
                  type="text"
                  required
                  value={technician}
                  onChange={(e) => setTechnician(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Work Description *</label>
                <textarea
                  required
                  rows={3}
                  placeholder="e.g. Lens sanitization, fan dust clearance, load-cell replacement"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white placeholder-slate-400 font-medium focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Cost ($)</label>
                  <input
                    type="number"
                    min={0}
                    value={cost}
                    onChange={(e) => setCost(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white font-medium focus:outline-none focus:border-cyan-500"
                  >
                    <option value="Completed">Completed</option>
                    <option value="Pending">Pending</option>
                    <option value="Scheduled">Scheduled</option>
                  </select>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-white dark:text-slate-950 font-black uppercase tracking-wider shadow-md transition-all active:scale-95 cursor-pointer"
                >
                  Save Maintenance Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Receipt preview modal */}
      <ReceiptModal
        receipt={viewReceipt}
        onClose={() => setViewReceipt(null)}
      />
    </div>
  );
};
