import React, { useState } from 'react';
import { ShieldCheck, Lock, KeyRound, X, AlertCircle, Sparkles, CheckCircle2, UserCheck } from 'lucide-react';

interface StaffAccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  targetViewName?: string;
}

export const StaffAccessModal: React.FC<StaffAccessModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  targetViewName = 'Staff Management Dashboard'
}) => {
  const [pin, setPin] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [isVerifying, setIsVerifying] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleKeyPress = (num: string) => {
    if (pin.length < 4) {
      const newPin = pin + num;
      setPin(newPin);
      setError('');
      if (newPin.length === 4) {
        verifyPin(newPin);
      }
    }
  };

  const handleBackspace = () => {
    setPin(prev => prev.slice(0, -1));
    setError('');
  };

  const handleClear = () => {
    setPin('');
    setError('');
  };

  const verifyPin = (code: string) => {
    setIsVerifying(true);
    setTimeout(() => {
      // Standard demo PINs accepted: 1234, 9999, 0000, 7777
      if (code === '1234' || code === '9999' || code === '0000' || code === '7777') {
        setIsVerifying(false);
        setPin('');
        onSuccess();
      } else {
        setIsVerifying(false);
        setError('Incorrect Staff PIN. Use demo code: 1234');
        setPin('');
      }
    }, 400);
  };

  const handleQuickDemoUnlock = () => {
    setPin('1234');
    verifyPin('1234');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 text-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden relative p-6 sm:p-8 space-y-6">
        
        {/* Glowing background accent */}
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Lock className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-cyan-400 bg-cyan-950/80 px-2 py-0.5 rounded-full border border-cyan-800/50">
                RESTRICTED PORTAL
              </span>
              <h3 className="text-lg font-black text-white mt-1">
                Staff Authentication
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Explanatory text */}
        <div className="text-xs text-slate-300 relative z-10 leading-relaxed bg-slate-800/50 p-3.5 rounded-2xl border border-slate-700/60">
          <p>
            <strong className="text-white">Customer Access Protected:</strong> The <span className="text-cyan-300 font-semibold">{targetViewName}</span> is reserved for Arena Staff and Store Managers. Customers cannot view internal station controls or financials.
          </p>
        </div>

        {/* PIN Display Circles */}
        <div className="flex justify-center items-center gap-4 py-2 relative z-10">
          {[0, 1, 2, 3].map(idx => (
            <div
              key={idx}
              className={`w-4 h-4 rounded-full transition-all duration-200 ${
                pin.length > idx
                  ? 'bg-cyan-400 ring-4 ring-cyan-400/30 scale-110'
                  : 'bg-slate-800 border border-slate-700'
              }`}
            />
          ))}
        </div>

        {/* Error message */}
        {error && (
          <div className="flex items-center justify-center gap-1.5 text-xs text-rose-400 font-semibold bg-rose-950/40 p-2 rounded-xl border border-rose-800/40 animate-shake">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Numeric Keypad */}
        <div className="grid grid-cols-3 gap-2.5 relative z-10 max-w-xs mx-auto">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(num => (
            <button
              key={num}
              type="button"
              onClick={() => handleKeyPress(num)}
              disabled={isVerifying}
              className="h-14 rounded-2xl bg-slate-800/80 hover:bg-slate-700/90 active:scale-95 border border-slate-700/80 text-lg font-black text-white transition-all shadow-sm flex items-center justify-center hover:border-indigo-500/50 disabled:opacity-50"
            >
              {num}
            </button>
          ))}
          <button
            type="button"
            onClick={handleClear}
            className="h-14 rounded-2xl bg-slate-800/40 hover:bg-slate-800 border border-slate-700/50 text-xs font-bold text-slate-400 hover:text-slate-200 transition-all flex items-center justify-center"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={() => handleKeyPress('0')}
            disabled={isVerifying}
            className="h-14 rounded-2xl bg-slate-800/80 hover:bg-slate-700/90 active:scale-95 border border-slate-700/80 text-lg font-black text-white transition-all shadow-sm flex items-center justify-center hover:border-indigo-500/50 disabled:opacity-50"
          >
            0
          </button>
          <button
            type="button"
            onClick={handleBackspace}
            className="h-14 rounded-2xl bg-slate-800/40 hover:bg-slate-800 border border-slate-700/50 text-xs font-bold text-slate-400 hover:text-slate-200 transition-all flex items-center justify-center"
          >
            ⌫
          </button>
        </div>

        {/* Quick Demo Staff Bypass Button */}
        <div className="pt-2 border-t border-slate-800 relative z-10 flex flex-col gap-2">
          <button
            type="button"
            onClick={handleQuickDemoUnlock}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20 transition-all active:scale-98"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>Quick Staff Login (PIN: 1234)</span>
          </button>
          
          <button
            type="button"
            onClick={onClose}
            className="text-center text-xs text-slate-400 hover:text-slate-300 font-medium py-1"
          >
            Return to Customer Booking Portal
          </button>
        </div>

      </div>
    </div>
  );
};
