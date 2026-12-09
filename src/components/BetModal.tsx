import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { soundEngine } from '../utils/sound';

interface BetModalProps {
  isOpen: boolean;
  currentBet: number;
  maxBalance: number;
  parchmentBg: string;
  onConfirm: (newBet: number) => void;
  onClose: () => void;
}

// Exact 2x3 preset grid from video 00:02: [20, 10], [100, 50], [1000, 400]
const PRESET_AMOUNTS = [20, 10, 100, 50, 1000, 400];

export function BetModal({
  isOpen,
  currentBet,
  maxBalance,
  parchmentBg,
  onConfirm,
  onClose,
}: BetModalProps) {
  const [draftValue, setDraftValue] = useState<string>(String(currentBet));

  useEffect(() => {
    if (isOpen) {
      setDraftValue(String(currentBet));
    }
  }, [isOpen, currentBet]);

  if (!isOpen) return null;

  const numericDraft = Math.max(0, Number(draftValue) || 0);

  const handleAddPreset = (amount: number) => {
    soundEngine.playCoinAdd();
    const next = Math.min(Math.floor(maxBalance), numericDraft + amount);
    setDraftValue(String(next));
  };

  const handleClear = () => {
    soundEngine.playClick();
    setDraftValue('0');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clamped = Math.max(
      1,
      Math.min(Math.floor(maxBalance), Math.round(numericDraft))
    );
    soundEngine.playClick();
    onConfirm(clamped);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <form
        dir="ltr"
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[320px] rounded-lg overflow-hidden shadow-[0_14px_34px_rgba(0,0,0,0.45)] p-4 sm:p-5"
        style={{
          backgroundImage: `linear-gradient(rgba(232, 214, 178, 0.92), rgba(223, 200, 158, 0.94)), url(${parchmentBg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        {/* Top cream input row with black X on left and number on right */}
        <div className="flex items-center bg-[#f4ebd8] rounded-[4px] px-2.5 h-11 shadow-inner mb-3.5 border border-[#c3aa7b]">
          <button
            type="button"
            onClick={handleClear}
            aria-label="مسح الرهان"
            className="w-8 h-8 flex items-center justify-center text-[#1f160d] hover:text-red-700 rounded transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4 stroke-[3]" />
          </button>
          <input
            type="number"
            min={1}
            max={Math.max(1, Math.floor(maxBalance))}
            step={1}
            value={draftValue}
            onChange={(e) => setDraftValue(e.target.value)}
            className="w-full bg-transparent text-right text-base font-bold text-[#1f160d] tabular-nums outline-none pr-1"
            aria-label="قيمة الرهان"
          />
        </div>

        {/* 2x3 dark wood preset buttons */}
        <div className="grid grid-cols-2 gap-2 mb-3.5">
          {PRESET_AMOUNTS.map((amount) => (
            <button
              key={amount}
              type="button"
              onClick={() => handleAddPreset(amount)}
              className="h-11 rounded-[5px] bg-[#6e461e] hover:bg-[#7d5124] active:scale-[0.98] text-white font-bold text-[17px] tabular-nums shadow-xs transition-all cursor-pointer"
            >
              {amount}
            </button>
          ))}
        </div>

        {/* Full-width green confirm button */}
        <button
          type="submit"
          disabled={maxBalance < 1}
          className="w-full h-12 rounded-[5px] bg-[#559d24] hover:bg-[#5fae29] disabled:opacity-50 active:scale-[0.99] text-white font-bold text-[17px] shadow-sm transition-all cursor-pointer"
        >
          وضع الرهان
        </button>
      </form>
    </div>
  );
}
