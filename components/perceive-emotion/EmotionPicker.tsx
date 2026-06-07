'use client';

import { useState } from 'react';

import { EmotionMessageOverlay } from '@/components/perceive-emotion/EmotionMessageOverlay';
import {
  EMOTION_COLORS,
  EMOTION_EMOJI,
  EMOTION_LABELS,
  pickRandomMessage,
  type EmotionType,
} from '@/lib/perceiveEmotionMessages';

const EMOTIONS: EmotionType[] = ['anxiety', 'depression', 'restlessness'];

export function EmotionPicker() {
  const [activeEmotion, setActiveEmotion] = useState<EmotionType | null>(null);
  const [message, setMessage] = useState('');

  function openEmotion(emotion: EmotionType) {
    setActiveEmotion(emotion);
    setMessage(pickRandomMessage(emotion));
  }

  function closeOverlay() {
    setActiveEmotion(null);
    setMessage('');
  }

  function pickAnother() {
    if (!activeEmotion) return;
    setMessage(pickRandomMessage(activeEmotion, message));
  }

  return (
    <>
      <p className="text-center text-sm text-[#9a8b7a]">
        此刻，你更接近哪一种感受？点一下，会有一句温柔的话陪你
      </p>

      <div className="space-y-4">
        {EMOTIONS.map((emotion) => {
          const colors = EMOTION_COLORS[emotion];
          return (
            <button
              key={emotion}
              type="button"
              onClick={() => openEmotion(emotion)}
              className="flex w-full items-center gap-4 rounded-2xl border border-white/60 p-5 text-left transition hover:opacity-90 active:scale-[0.98]"
              style={{ backgroundColor: colors.light }}>
              <span className="text-3xl">{EMOTION_EMOJI[emotion]}</span>
              <div className="flex-1">
                <p className="text-lg font-semibold" style={{ color: colors.text }}>
                  {EMOTION_LABELS[emotion]}
                </p>
                <p className="text-sm text-[#9a8b7a]">点击获取一句陪伴的话</p>
              </div>
              <span className="text-xl" style={{ color: colors.bg }}>
                ›
              </span>
            </button>
          );
        })}
      </div>

      {activeEmotion && message ? (
        <EmotionMessageOverlay
          emotion={activeEmotion}
          message={message}
          onClose={closeOverlay}
          onAnother={pickAnother}
        />
      ) : null}
    </>
  );
}
