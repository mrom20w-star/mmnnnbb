import { useState } from 'react';
import { Coins } from 'lucide-react';

interface WinModalProps {
  isOpen: boolean;
  winAmount: number;
  goldSackImage: string;
  onClose: () => void;
}

export function WinModal({
  isOpen,
  winAmount,
  goldSackImage,
  onClose,
}: WinModalProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="absolute inset-0 z-30 flex items-center justify-center p-3 cursor-pointer"
      role="dialog"
      aria-modal="true"
      aria-label="نافذة الفوز"
    >
      {/* Matches 00:10-00:14: text on left, gold sack on right inside dark translucent card */}
      <div
        dir="ltr"
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        className="w-full max-w-[320px] rounded-2xl bg-[#181818]/86 backdrop-blur-[2px] shadow-2xl px-5 py-4 flex items-center justify-between gap-3"
      >
        {/* Text side (Left in visual frame, RTL text inside) */}
        <div
          dir="rtl"
          className="flex flex-col items-center justify-center flex-1 min-w-0 text-center"
        >
          <h2 className="text-[22px] font-bold text-white leading-snug">
            الفوز!
          </h2>
          <p className="text-sm font-medium text-neutral-200 mt-1">
            لقد فزت:
          </p>
          <p
            dir="ltr"
            className="text-xl font-extrabold text-[#f5d04c] tabular-nums mt-0.5 whitespace-nowrap"
          >
            EGP {winAmount % 1 === 0 ? winAmount : winAmount.toFixed(2)}
          </p>
        </div>

        {/* Gold sack artwork (Right in visual frame) */}
        <div className="w-24 h-24 rounded-xl overflow-hidden bg-[#1b1916] shrink-0 flex items-center justify-center">
          {!imgFailed ? (
            <img
              src={goldSackImage}
              alt="كيس الذهب"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-amber-700/40 to-amber-950/80">
              <Coins className="w-10 h-10 text-amber-400" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
