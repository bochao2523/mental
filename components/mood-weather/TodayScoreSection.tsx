'use client';

import { useEffect, useState } from 'react';

import { scoreToBackgroundColor, scoreToTextColor } from '@/lib/moodColor';
import { getTodayDateString } from '@/lib/moodDate';
import { getEntryByDate, saveEntry } from '@/lib/moodStorage';
import { createClient } from '@/lib/supabase/client';

type TodayScoreSectionProps = {
  onSaved?: () => void;
};

export function TodayScoreSection({ onSaved }: TodayScoreSectionProps) {
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const today = getTodayDateString();
  const textColor = scoreToTextColor(score);
  const backgroundColor = scoreToBackgroundColor(score);

  useEffect(() => {
    let active = true;
    const supabase = createClient();

    async function load() {
      try {
        const entry = await getEntryByDate(supabase, today);
        if (active && entry) setScore(entry.score);
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [today]);

  async function handleSave() {
    setSaving(true);
    setMessage(null);
    const supabase = createClient();

    try {
      await saveEntry(supabase, today, score);
      setMessage('已保存今日情绪');
      onSaved?.();
    } catch {
      setMessage('保存失败，请稍后再试');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="py-10 text-center text-[#9a8b7a]">加载中...</div>;
  }

  return (
    <section className="space-y-4">
      <h2 className="text-lg font-semibold text-[#6b4423]">今日打分</h2>

      <div className="rounded-2xl px-5 py-7 text-center" style={{ backgroundColor }}>
        <p className="text-5xl font-bold leading-none" style={{ color: textColor }}>
          {score}
        </p>
        <p className="mt-2 text-sm text-[#7a6555]">拖动滑块记录此刻的感受</p>
      </div>

      <input
        type="range"
        min={-10}
        max={10}
        step={1}
        value={score}
        onChange={(e) => setScore(Number(e.target.value))}
        className="w-full accent-[#8b5e3c]"
      />

      <div className="flex justify-between text-xs text-[#9a8b7a]">
        <span>-10 低落</span>
        <span>0 平稳</span>
        <span>+10 愉悦</span>
      </div>

      <button
        type="button"
        onClick={handleSave}
        disabled={saving}
        className="w-full rounded-2xl bg-[#8b5e3c] py-3.5 font-semibold text-[#fff8f0] disabled:opacity-60">
        {saving ? '保存中...' : '保存今日记录'}
      </button>

      {message ? <p className="text-center text-sm text-[#8b5e3c]">{message}</p> : null}
    </section>
  );
}
