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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-md bg-white text-slate-900 rounded-3xl shadow-2xl overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
        {/* Header Ribbon */}
        <div className="bg-gradient-to-r from-violet-600 via-indigo-600 to-cyan-500 p-6 text-white text-center relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md mb-2 border border-white/20">
            <Gamepad2 className="w-7 h-7 text-cyan-300" />
          </div>
          <h3 className="text-xl font-black tracking-tight uppercase">Nexus Gaming Arena</h3>
          <p className="text-xs text-indigo-100 font-medium">Mall Level 2 • Suite #204 • (555) 019-4263</p>
          <div className="mt-2 inline-block px-3 py-0.5 rounded-full bg-cyan-400/20 text-cyan-200 text-xs font-mono font-bold">
            Official Gaming Receipt
          </div>
        </div>

        {/* Receipt Content Body */}
        <div className="p-6 space-y-4 text-sm bg-slate-50/50">
          <div className="flex justify-between items-center text-xs text-slate-500 pb-3 border-b border-dashed border-slate-300">
            <div>
              <span className="font-semibold text-slate-700">Receipt #:</span> {receipt.receiptId}
            </div>
            <div>
              {receipt.transactionDate}
            </div>
          </div>

          {/* Customer & Station Info */}
          <div className="grid grid-cols-2 gap-3 text-xs bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-xs">
            <div>
              <div className="text-slate-400 font-medium uppercase text-[10px] tracking-wider">Customer</div>
              <div className="font-bold text-slate-800 text-sm">{receipt.customerName}</div>
              {receipt.customerPhone && <div className="text-slate-500">{receipt.customerPhone}</div>}
            </div>
            <div>
              <div className="text-slate-400 font-medium uppercase text-[10px] tracking-wider">Station / Rig</div>
              <div className="font-bold text-indigo-600 text-sm">{receipt.stationName}</div>
              <div className="text-slate-500 font-mono">Code: {receipt.stationCode}</div>
            </div>
          </div>

          {/* Time & Station Charges */}
          <div className="space-y-2">
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Gaming Session Charges</div>
            <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-1.5 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-slate-700 font-medium">
                  Base Session ({receipt.durationMinutes} min • {receipt.startTime} - {receipt.endTime})
                </span>
                <span className="font-semibold text-slate-900">{formatCurrency(receipt.timeCharge)}</span>
              </div>
              {receipt.extensionCharges > 0 && (
                <div className="flex justify-between items-center text-indigo-600">
                  <span>Session Time Extension</span>
                  <span className="font-semibold">+{formatCurrency(receipt.extensionCharges)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Concessions / Add-on Items */}
          {receipt.items && receipt.items.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Concessions & Add-Ons</div>
              <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-1.5 text-xs">
                {receipt.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center">
                    <span className="text-slate-700">
                      {item.quantity}x {item.name}
                    </span>
                    <span className="font-medium text-slate-900">{formatCurrency(item.total)}</span>
                  </div>
                ))}
                <div className="pt-1.5 border-t border-slate-100 flex justify-between text-xs text-slate-500">
                  <span>Concessions Subtotal</span>
                  <span className="font-medium">{formatCurrency(receipt.itemsSubtotal)}</span>
                </div>
              </div>
            </div>
          )}

          {/* Totals & Breakdown */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>{formatCurrency(receipt.subtotal + receipt.discount)}</span>
            </div>
            {receipt.discount > 0 && (
              <div className="flex justify-between text-emerald-600 font-medium">
                <span>Loyalty / Member Discount</span>
                <span>-{formatCurrency(receipt.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>Sales Tax (8%)</span>
              <span>{formatCurrency(receipt.tax)}</span>
            </div>
            <div className="pt-2 border-t border-slate-200 flex justify-between items-center text-base font-black text-slate-900">
              <span>Grand Total</span>
              <span className="text-indigo-600 text-lg">{formatCurrency(receipt.total)}</span>
            </div>
          </div>

          {/* Payment & Loyalty footer */}
          <div className="flex items-center justify-between text-xs bg-indigo-50/80 p-3 rounded-xl border border-indigo-100">
            <div className="flex items-center gap-2 text-indigo-900">
              <span className="font-medium">Paid via:</span>
              <span className="font-bold">{receipt.paymentMethod}</span>
            </div>
            {receipt.loyaltyPointsEarned > 0 && (
              <div className="flex items-center gap-1.5 font-bold text-indigo-700 bg-white px-2.5 py-1 rounded-lg shadow-xs border border-indigo-200">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                +{receipt.loyaltyPointsEarned} Pts Earned
              </div>
            )}
          </div>

          {/* Mock SMS Notice */}
          {smsSent && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs p-2.5 rounded-xl text-center flex items-center justify-center gap-2">
              <Check className="w-4 h-4 text-emerald-600" />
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
                    className="bg-slate-900 h-full"
                    style={{ width: `${w * 1.5}px` }}
                  />
                ))}
              </div>
              <span className="text-[10px] font-mono tracking-widest text-slate-400 mt-1">
                {receipt.receiptId}
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="p-4 bg-white border-t border-slate-200 grid grid-cols-3 gap-2 text-xs">
          <button
            onClick={handlePrint}
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold transition-colors"
          >
            <Printer className="w-4 h-4" />
            Print
          </button>
          <button
            onClick={handleSendSMS}
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold border border-indigo-200 transition-colors"
          >
            <Smartphone className="w-4 h-4" />
            SMS Receipt
          </button>
          <button
            onClick={handleCopyLink}
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4" />}
            {copied ? 'Copied' : 'Share'}
          </button>
        </div>
      </div>
    </div>
  );
};
