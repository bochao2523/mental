'use client';

import { useEffect, useState } from 'react';

import { TIER_COLORS, TIER_LABELS, TIER_ORDER } from '@/lib/checklistConstants';
import type { GoalFrequency, Tier } from '@/lib/checklistTypes';

type AddGoalModalProps = {
  open: boolean;
  selectedDate: string;
  onClose: () => void;
  onSubmit: (input: { text: string; tier: Tier; frequency: GoalFrequency }) => Promise<void>;
};

export function AddGoalModal({ open, selectedDate, onClose, onSubmit }: AddGoalModalProps) {
  const [text, setText] = useState('');
  const [tier, setTier] = useState<Tier>('basic');
  const [frequency, setFrequency] = useState<GoalFrequency>('daily');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) {
      setText('');
      setTier('basic');
      setFrequency('daily');
    }
  }, [open]);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;

    setLoading(true);
    try {
      await onSubmit({ text: trimmed, tier, frequency });
      onClose();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center"
      onClick={onClose}>
      <div
        className="w-full max-w-lg rounded-t-2xl bg-[#fffbf7] p-6 sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}>
        <h2 className="mb-1 text-lg font-semibold text-[#6b4423]">添加目标</h2>
        <p className="mb-4 text-sm text-[#9a8b7a]">添加到 {selectedDate}</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block space-y-2">
            <span className="text-sm font-medium text-[#7a6555]">目标内容</span>
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="今天想完成什么？"
              autoFocus
              className="w-full rounded-xl border border-[#e8ddd2] bg-white px-4 py-3 outline-none focus:border-[#8b5e3c]"
            />
          </label>

          <div className="space-y-2">
            <span className="text-sm font-medium text-[#7a6555]">层级</span>
            <div className="flex gap-2">
              {TIER_ORDER.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTier(t)}
                  className={`flex-1 rounded-xl py-2 text-sm font-medium transition ${
                    tier === t ? 'text-white' : 'bg-white text-[#6b4423]'
                  }`}
                  style={tier === t ? { backgroundColor: TIER_COLORS[t] } : undefined}>
                  {TIER_LABELS[t]}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-sm font-medium text-[#7a6555]">频率</span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setFrequency('daily')}
                className={`flex-1 rounded-xl py-2 text-sm font-medium ${
                  frequency === 'daily'
                    ? 'bg-[#8b5e3c] text-white'
                    : 'bg-white text-[#6b4423]'
                }`}>
                每天循环
              </button>
              <button
                type="button"
                onClick={() => setFrequency('once')}
                className={`flex-1 rounded-xl py-2 text-sm font-medium ${
                  frequency === 'once'
                    ? 'bg-[#8b5e3c] text-white'
                    : 'bg-white text-[#6b4423]'
                }`}>
                仅今天
              </button>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-[#e8ddd2] py-3 text-[#7a6555]">
              取消
            </button>
            <button
              type="submit"
              disabled={loading || !text.trim()}
              className="flex-1 rounded-xl bg-[#8b5e3c] py-3 font-semibold text-white disabled:opacity-60">
              {loading ? '添加中...' : '添加'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
