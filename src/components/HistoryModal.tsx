import { Gift, Trash2, Volume2, VolumeX, X } from 'lucide-react';
import { RoundHistoryItem } from '../types/game';
import { soundEngine } from '../utils/sound';

interface HistoryModalProps {
  isOpen: boolean;
  history: RoundHistoryItem[];
  isMuted: boolean;
  onToggleMute: () => void;
  onClaimBonus: (amount: number) => void;
  onClearHistory: () => void;
  onClose: () => void;
}

export function HistoryModal({
  isOpen,
  history,
  isMuted,
  onToggleMute,
  onClaimBonus,
  onClearHistory,
  onClose,
}: HistoryModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-[2px] p-4"
      onClick={onClose}
    >
      <div
        dir="rtl"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-xl bg-[#f7eedc] border-2 border-[#7c562c] shadow-2xl p-5 text-[#2c1d11] max-h-[82vh] flex flex-col"
      >
        <div className="flex items-center justify-between border-b border-[#c5ab7c] pb-3 mb-3 shrink-0">
          <h2 className="text-lg font-extrabold">المكافآت وسجل الجولات</h2>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={isMuted ? 'تشغيل الصوت' : 'كتم الصوت'}
              className="w-9 h-9 rounded-lg hover:bg-[#e7d6b6] flex items-center justify-center transition-colors cursor-pointer"
            >
              {isMuted ? (
                <VolumeX className="w-4 h-4 text-[#6b4d2b]" />
              ) : (
                <Volume2 className="w-4 h-4 text-[#2c1d11]" />
              )}
            </button>

            {history.length > 0 && (
              <button
                type="button"
                onClick={onClearHistory}
                aria-label="مسح السجل"
                className="px-2.5 py-1.5 rounded-lg text-xs font-bold text-red-800 hover:bg-red-100/80 flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                مسح
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق"
              className="w-9 h-9 rounded-lg hover:bg-[#e7d6b6] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Bonus Claim Card */}
        <div className="rounded-lg bg-[#ebd9b8] border border-[#c5ab7c] p-3 mb-3 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#a600ff] text-white flex items-center justify-center shrink-0">
              <Gift className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-extrabold">مكافأة الرصيد</div>
              <div className="text-xs text-[#6b4d2b]">
                احصل على 500.00 ج.م رصيد إضافي
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playCoinAdd();
              onClaimBonus(500);
            }}
            className="px-3.5 py-2 rounded-lg bg-[#559d24] hover:bg-[#5fae29] text-white font-bold text-xs transition-colors cursor-pointer shrink-0"
          >
            استلام
          </button>
        </div>

        {history.length === 0 ? (
          <div className="py-8 text-center text-sm text-[#6b4d2b]">
            لا توجد جولات مسجلة بعد. ابدأ أول جولة الآن!
          </div>
        ) : (
          <div className="overflow-y-auto space-y-2 pr-1">
            {history.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-lg bg-[#ebd9b8]/80 border border-[#c5ab7c] px-3 py-2.5 text-sm"
              >
                <div className="flex flex-col gap-0.5">
                  <div className="flex items-center gap-2 font-bold">
                    <span
                      className={
                        item.result === 'WON'
                          ? 'text-[#2f6b13]'
                          : 'text-[#9e1c1c]'
                      }
                    >
                      {item.result === 'WON' ? 'فوز' : 'خسارة'}
                    </span>
                    <span className="text-[#8a6a3f]">·</span>
                    <span
                      dir="ltr"
                      className="text-xs font-semibold text-[#5a3e1f]"
                    >
                      {item.difficulty}
                    </span>
                    <span className="text-[#8a6a3f]">·</span>
                    <span className="text-xs text-[#6b4d2b]">
                      {item.rowsCleared} صفوف
                    </span>
                  </div>
                  <div className="text-xs text-[#6b4d2b] tabular-nums">
                    الرهان: EGP {item.bet} · {item.timestamp}
                  </div>
                </div>

                <div
                  dir="ltr"
                  className={`font-extrabold tabular-nums whitespace-nowrap ${
                    item.result === 'WON' ? 'text-[#2f6b13]' : 'text-[#9e1c1c]'
                  }`}
                >
                  {item.result === 'WON'
                    ? `+EGP ${item.payout}`
                    : `-EGP ${item.bet}`}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
