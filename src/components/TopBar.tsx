import { ArrowRight, Plus } from 'lucide-react';

interface TopBarProps {
  balance: number;
  onOpenDeposit: () => void;
  onOpenBonus: () => void;
  onResetGame: () => void;
}

// Exact scalloped starburst BONUS+ badge matching the reference screenshot
function BonusBadgeIcon() {
  return (
    <svg
      width="34"
      height="34"
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
    >
      {/* 20-point starburst seal outline */}
      <path
        d="M18 2.5L20.3 5.1L23.6 3.5L24.8 6.8L28.4 6.5L28.3 10.1L31.7 11.1L30.3 14.4L33 16.6L30.5 19.1L32.2 22.2L29 23.6L29.4 27.1L25.9 27.2L25 30.6L21.7 29.4L19.6 32.2L17.1 29.9L14.1 31.8L12.7 28.6L9.2 29.1L9.1 25.6L5.6 24.8L6.8 21.5L3.9 19.4L6.2 16.9L4.3 13.8L7.5 12.4L7 8.9L10.5 8.8L11.3 5.4L14.6 6.6L16.7 3.8L18 2.5Z"
        stroke="#5d6473"
        strokeWidth="1.6"
        strokeLinejoin="round"
        fill="white"
      />
      <text
        x="17.8"
        y="19.6"
        textAnchor="middle"
        fill="#5d6473"
        fontSize="6.4"
        fontWeight="800"
        fontFamily="system-ui, -apple-system, sans-serif"
        letterSpacing="0.2"
      >
        BONUS
      </text>
      {/* Small filled plus circle on bottom-right */}
      <circle cx="28" cy="27.5" r="5.5" fill="#5d6473" stroke="white" strokeWidth="1" />
      <path
        d="M28 24.8V30.2M25.3 27.5H30.7"
        stroke="white"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function TopBar({
  balance,
  onOpenDeposit,
  onOpenBonus,
  onResetGame,
}: TopBarProps) {
  return (
    <header
      dir="ltr"
      className="w-full bg-white px-4 sm:px-6 h-14 flex items-center justify-between z-30 shrink-0"
    >
      {/* Left: Scalloped BONUS+ badge */}
      <button
        type="button"
        onClick={onOpenBonus}
        aria-label="المكافآت والسجل"
        title="المكافآت والسجل"
        className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-neutral-100 active:scale-95 transition-all cursor-pointer shrink-0"
      >
        <BonusBadgeIcon />
      </button>

      {/* Center: Gray outer capsule with Purple + button & Dark charcoal balance */}
      <div className="flex items-center bg-[#929292] rounded-full p-[4px] gap-1.5 shadow-2xs">
        <button
          type="button"
          onClick={onOpenDeposit}
          aria-label="إضافة رصيد"
          title="إضافة رصيد"
          className="w-[50px] h-[34px] rounded-[15px] bg-[#e52525] hover:bg-[#cc1e1e] active:scale-95 text-white flex items-center justify-center transition-all cursor-pointer shrink-0"
        >
          <Plus className="w-5 h-5 stroke-[2.5]" />
        </button>

        <div
          dir="rtl"
          className="h-[34px] px-4 rounded-[15px] bg-[#4f4f4f] flex items-center justify-center text-white font-bold text-[15px] tabular-nums whitespace-nowrap"
        >
          {balance.toFixed(2)} ج.م
        </div>
      </div>

      {/* Right: Slate-gray arrow icon */}
      <button
        type="button"
        onClick={onResetGame}
        aria-label="رجوع"
        title="إعادة ضبط اللعبة"
        className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-neutral-100 active:scale-95 text-[#5d6473] transition-all cursor-pointer shrink-0"
      >
        <ArrowRight className="w-6 h-6 stroke-[2.2]" />
      </button>
    </header>
  );
}
