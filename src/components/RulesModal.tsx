import { X } from 'lucide-react';
import { getRowMultipliers } from '../utils/multipliers';

interface RulesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function RulesModal({ isOpen, onClose }: RulesModalProps) {
  if (!isOpen) return null;

  const mult2x = getRowMultipliers('2x');
  const mult3x = getRowMultipliers('3x');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-[2px] p-4"
      onClick={onClose}
    >
      <div
        dir="rtl"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-xl bg-[#f7eedc] border-2 border-[#7c562c] shadow-2xl p-5 text-[#2c1d11]"
      >
        <div className="flex items-center justify-between border-b border-[#c5ab7c] pb-3 mb-4">
          <h2 className="text-lg font-extrabold">طريقة اللعب — ذهب الغرب</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="w-9 h-9 rounded-lg hover:bg-[#e7d6b6] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3 text-sm leading-relaxed">
          <p>
            <strong>١. اختر الصعوبة والرهان:</strong> حدد مستوى الصعوبة (
            <span dir="ltr" className="font-bold">2x</span> أو{' '}
            <span dir="ltr" className="font-bold">3x</span>) واضبط قيمة رهانك
            من زر العملات أو المربع السفلي، ثم اضغط على زر التشغيل الأخضر.
          </p>
          <p>
            <strong>٢. اعثر على الذهب:</strong> في كل صف من الأسفل إلى الأعلى،
            تحتوي خانة واحدة على الذهب والأخرى على الديناميت. اختر الخانة
            الصحيحة لمضاعفة أرباحك والانتقال للصف التالي.
          </p>
          <p>
            <strong>٣. تحصيل الأرباح:</strong> يمكنك سحب أرباحك في أي وقت بعد
            اجتياز صف واحد على الأقل بالضغط على{' '}
            <span className="font-bold text-[#356f15]">«تحصيل الأرباح»</span>،
            أو المخاطرة للصعود حتى الصف الخامس!
          </p>
        </div>

        <div className="mt-4 pt-3 border-t border-[#c5ab7c]">
          <h3 className="text-xs font-bold text-[#5e4223] mb-2">
            جدول المضاعفات عبر الصفوف الخمسة:
          </h3>
          <div className="grid grid-cols-2 gap-3 text-xs tabular-nums" dir="ltr">
            <div className="bg-[#ebd9b8] rounded-lg p-2.5 border border-[#c5ab7c]">
              <div className="font-bold text-[#4a3016] mb-1 text-center">
                2x (خانتان)
              </div>
              <div className="space-y-0.5 text-center text-[#3a2511]">
                {mult2x.map((m, i) => (
                  <div key={m}>
                    Row {i + 1}: <span className="font-bold">{m}x</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-[#ebd9b8] rounded-lg p-2.5 border border-[#c5ab7c]">
              <div className="font-bold text-[#4a3016] mb-1 text-center">
                3x (٣ خانات)
              </div>
              <div className="space-y-0.5 text-center text-[#3a2511]">
                {mult3x.map((m, i) => (
                  <div key={m}>
                    Row {i + 1}: <span className="font-bold">{m}x</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full py-2.5 rounded-lg bg-[#4e8f24] hover:bg-[#579d2a] text-white font-bold text-sm transition-colors cursor-pointer"
        >
          فهمت، لنبدأ!
        </button>
      </div>
    </div>
  );
}
