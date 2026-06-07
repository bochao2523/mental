'use client';

import type { EmotionType } from '@/lib/perceiveEmotionMessages';
import { EMOTION_COLORS, EMOTION_EMOJI, EMOTION_LABELS } from '@/lib/perceiveEmotionMessages';

type EmotionMessageOverlayProps = {
  emotion: EmotionType;
  message: string;
  onClose: () => void;
  onAnother: () => void;
};

export function EmotionMessageOverlay({
  emotion,
  message,
  onClose,
  onAnother,
}: EmotionMessageOverlayProps) {
  const colors = EMOTION_COLORS[emotion];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 px-5"
      onClick={onClose}>
      <div
        className="w-full max-w-md animate-[fadeIn_0.3s_ease-out] rounded-3xl p-6 shadow-lg"
        style={{ backgroundColor: colors.light }}
        onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center gap-2">
          <span className="text-2xl">{EMOTION_EMOJI[emotion]}</span>
          <span className="text-sm font-semibold" style={{ color: colors.text }}>
            {EMOTION_LABELS[emotion]}
          </span>
        </div>

        <p className="text-lg leading-relaxed text-[#4a3f35]">{message}</p>

        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={onAnother}
            className="flex-1 rounded-2xl py-3 text-sm font-semibold text-white"
            style={{ backgroundColor: colors.bg }}>
            换一句
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-2xl border border-[#e8ddd2] bg-white py-3 text-sm font-medium text-[#7a6555]">
            好的
          </button>
        </div>
      </div>
    </div>
  );
}
