import React from 'react';
import { BillReceipt } from '../types';
import { formatCurrency } from '../utils/formatters';
import { Printer, Share2, Check, X, Sparkles, Smartphone, Gamepad2 } from 'lucide-react';

interface ReceiptModalProps {
  receipt: BillReceipt | null;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({ receipt, onClose }) => {
  const [copied, setCopied] = React.useState(false);
  const [smsSent, setSmsSent] = React.useState(false);

  if (!receipt) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(`https://nexusarena.game/receipt/${receipt.receiptId}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleSendSMS = () => {
    setSmsSent(true);
    setTimeout(() => setSmsSent(false), 4000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-md bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 animate-in fade-in zoom-in-95 duration-200">
        {/* Header Ribbon */}
        <div className="bg-gradient-to-r from-cyan-950 via-slate-900 to-indigo-950 p-6 text-white text-center relative border-b border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-cyan-400/20 backdrop-blur-md mb-2 border border-cyan-400/30">
            <Gamepad2 className="w-7 h-7 text-cyan-400" />
          </div>
          <h3 className="text-xl font-black tracking-tight uppercase text-white">Nexus Gaming Arena</h3>
          <p className="text-xs text-slate-400 font-medium">Mall Level 2 • Suite #204 • (555) 019-4263</p>
          <div className="mt-2 inline-block px-3 py-0.5 rounded-full bg-cyan-400/20 text-cyan-300 text-xs font-mono font-bold border border-cyan-400/30">
            Official Gaming Receipt
          </div>
        </div>

        {/* Receipt Content Body */}
        <div className="p-6 space-y-4 text-sm bg-slate-50 dark:bg-slate-950">
          <div className="flex justify-between items-center text-xs text-slate-500 dark:text-slate-400 pb-3 border-b border-dashed border-slate-200 dark:border-slate-800">
            <div>
              <span className="font-semibold text-slate-700 dark:text-slate-300">Receipt #:</span> <span className="font-mono">{receipt.receiptId}</span>
            </div>
            <div className="font-mono text-slate-500 dark:text-slate-400">
              {receipt.transactionDate}
            </div>
          </div>

          {/* Customer & Station Info */}
          <div className="grid grid-cols-2 gap-3 text-xs bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <div>
              <div className="text-slate-500 dark:text-slate-400 font-medium uppercase text-[10px] tracking-wider font-mono">Customer</div>
              <div className="font-bold text-slate-900 dark:text-white text-sm truncate">{receipt.customerName}</div>
              {receipt.customerPhone && <div className="text-slate-500 dark:text-slate-400 font-mono text-[11px]">{receipt.customerPhone}</div>}
            </div>
            <div>
              <div className="text-slate-500 dark:text-slate-400 font-medium uppercase text-[10px] tracking-wider font-mono">Station / Rig</div>
              <div className="font-bold text-cyan-600 dark:text-cyan-400 text-sm truncate">{receipt.stationName}</div>
              <div className="text-slate-500 dark:text-slate-400 font-mono text-[11px]">Code: {receipt.stationCode}</div>
            </div>
          </div>

          {/* Time & Station Charges */}
          <div className="space-y-2">
            <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider font-mono">Gaming Session Charges</div>
            <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-slate-700 dark:text-slate-300 font-medium">
                  Base Session ({receipt.durationMinutes} min • {receipt.startTime} - {receipt.endTime})
                </span>
                <span className="font-semibold text-slate-900 dark:text-white font-mono">{formatCurrency(receipt.timeCharge)}</span>
              </div>
              {receipt.extensionCharges > 0 && (
                <div className="flex justify-between items-center text-cyan-700 dark:text-cyan-300 font-mono">
                  <span>Session Time Extension</span>
                  <span className="font-semibold">+{formatCurrency(receipt.extensionCharges)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Concessions / Add-on Items */}
          {receipt.items && receipt.items.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider font-mono">Concessions & Add-Ons</div>
              <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5 text-xs">
                {receipt.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center">
                    <span className="text-slate-700 dark:text-slate-300">
                      {item.quantity}x {item.name}
                    </span>
                    <span className="font-medium text-slate-900 dark:text-white font-mono">{formatCurrency(item.total)}</span>
                  </div>
                ))}
                <div className="pt-1.5 border-t border-slate-100 dark:border-slate-800 flex justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>Concessions Subtotal</span>
                  <span className="font-medium font-mono text-slate-800 dark:text-slate-200">{formatCurrency(receipt.itemsSubtotal)}</span>
                </div>
              </div>
            </div>
          )}

          {/* Totals & Breakdown */}
          <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
            <div className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>Subtotal</span>
              <span className="font-mono">{formatCurrency(receipt.subtotal + receipt.discount)}</span>
            </div>
            {receipt.discount > 0 && (
              <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-medium font-mono">
                <span>Loyalty / Member Discount</span>
                <span>-{formatCurrency(receipt.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>Sales Tax (8%)</span>
              <span className="font-mono">{formatCurrency(receipt.tax)}</span>
            </div>
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-base font-black text-slate-900 dark:text-white">
              <span>Grand Total</span>
              <span className="text-cyan-600 dark:text-cyan-400 text-lg font-mono">{formatCurrency(receipt.total)}</span>
            </div>
          </div>

          {/* Payment & Loyalty footer */}
          <div className="flex items-center justify-between text-xs bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
              <span className="font-medium text-slate-500 dark:text-slate-400">Paid via:</span>
              <span className="font-bold text-slate-900 dark:text-white">{receipt.paymentMethod}</span>
            </div>
            {receipt.loyaltyPointsEarned > 0 && (
              <div className="flex items-center gap-1.5 font-bold text-cyan-700 dark:text-cyan-300 bg-slate-50 dark:bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-800 font-mono">
                <Sparkles className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
                +{receipt.loyaltyPointsEarned} Pts Earned
              </div>
            )}
          </div>

          {/* SMS Notice */}
          {smsSent && (
            <div className="bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300 text-xs p-2.5 rounded-xl text-center flex items-center justify-center gap-2 animate-in fade-in duration-200">
              <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              Receipt copy sent via SMS to {receipt.customerPhone || 'customer phone'}!
            </div>
          )}

          {/* Barcode visual */}
          <div className="text-center pt-1 pb-1">
            <div className="inline-flex flex-col items-center">
              <div className="h-8 flex items-center gap-0.5 opacity-75">
                {[2, 1, 3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 1, 3, 1, 2, 1, 3, 2, 4, 1, 2, 3].map((w, i) => (
                  <div
                    key={i}
                    className="bg-slate-800 dark:bg-cyan-400 h-full"
                    style={{ width: `${w * 1.5}px` }}
                  />
                ))}
              </div>
              <span className="text-[10px] font-mono tracking-widest text-slate-500 mt-1">
                {receipt.receiptId}
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="p-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 grid grid-cols-3 gap-2 text-xs">
          <button
            type="button"
            onClick={handlePrint}
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-white dark:text-slate-950 font-black transition-colors shadow-md active:scale-95 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print</span>
          </button>
          <button
            type="button"
            onClick={handleSendSMS}
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-cyan-700 dark:text-cyan-300 font-bold border border-slate-200 dark:border-slate-700 transition-colors active:scale-95 cursor-pointer"
          >
            <Smartphone className="w-4 h-4" />
            <span>SMS Copy</span>
          </button>
          <button
            type="button"
            onClick={handleCopyLink}
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold border border-slate-200 dark:border-slate-700 transition-colors active:scale-95 cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> : <Share2 className="w-4 h-4" />}
            <span>{copied ? 'Copied' : 'Share'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
