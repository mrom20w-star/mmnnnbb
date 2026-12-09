import { X } from 'lucide-react';
import { soundEngine } from '../utils/sound';

interface DepositModalProps {
  isOpen: boolean;
  currentBalance: number;
  onAddFunds: (amount: number) => void;
  onResetDefault: () => void;
  onClose: () => void;
}

const TOP_UP_OPTIONS = [1000, 5000, 25000, 100000];

export function DepositModal({
  isOpen,
  currentBalance,
  onAddFunds,
  onResetDefault,
  onClose,
}: DepositModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-[2px] p-4"
      onClick={onClose}
    >
      <div
        dir="rtl"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-xl bg-[#f7eedc] border-2 border-[#7c562c] shadow-2xl p-5 text-[#2c1d11]"
      >
        <div className="flex items-center justify-between border-b border-[#c5ab7c] pb-3 mb-4">
          <h2 className="text-lg font-extrabold">شحن الرصيد التجريبي</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="w-9 h-9 rounded-lg hover:bg-[#e7d6b6] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-[#ebd9b8] rounded-lg p-3 mb-4 text-center border border-[#c5ab7c]">
          <div className="text-xs text-[#6b4d2b] mb-0.5">الرصيد الحالي</div>
          <div className="text-xl font-extrabold tabular-nums">
            {currentBalance.toFixed(2)} ج.م
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 mb-4" dir="ltr">
          {TOP_UP_OPTIONS.map((amt) => (
            <button
              key={amt}
              type="button"
              onClick={() => {
                soundEngine.playCoinAdd();
                onAddFunds(amt);
                onClose();
              }}
              className="py-2.5 px-3 rounded-lg bg-[#7a5027] hover:bg-[#895a2d] text-white font-bold text-sm tabular-nums transition-colors cursor-pointer"
            >
              +{amt.toLocaleString()} EGP
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onResetDefault();
            onClose();
          }}
          className="w-full py-2.5 rounded-lg border border-[#7c562c] text-[#5c3d1e] hover:bg-[#ebd9b8] font-bold text-sm transition-colors cursor-pointer"
        >
          استعادة الرصيد الافتراضي (143217.98 ج.م)
        </button>
      </div>
    </div>
  );
}
