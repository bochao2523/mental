'use client';

import { useState } from 'react';

import { TIER_EMOJI } from '@/lib/checklistConstants';
import type { Goal } from '@/lib/checklistTypes';

type GoalRowProps = {
  goal: Goal;
  completed: boolean;
  onToggle: () => Promise<void>;
  onDeactivate?: () => Promise<void>;
  onDelete?: () => Promise<void>;
};

export function GoalRow({ goal, completed, onToggle, onDeactivate, onDelete }: GoalRowProps) {
  const [animating, setAnimating] = useState(false);
  const [busy, setBusy] = useState(false);

  async function handleToggle() {
    if (busy) return;
    setBusy(true);
    setAnimating(true);
    try {
      await onToggle();
    } finally {
      setBusy(false);
      setTimeout(() => setAnimating(false), 300);
    }
  }

  async function handleDeactivate() {
    if (!onDeactivate || !confirm('停用后该目标不再出现在每日清单中，确定吗？')) return;
    setBusy(true);
    try {
      await onDeactivate();
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (!onDelete || !confirm('删除后无法恢复，确定吗？')) return;
    setBusy(true);
    try {
      await onDelete();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className={`flex items-center gap-3 rounded-xl px-3 py-3 transition ${
        completed ? 'bg-[#f5f0ea]' : 'bg-white'
      }`}>
      <button
        type="button"
        onClick={handleToggle}
        disabled={busy}
        className="flex min-w-0 flex-1 items-center gap-3 text-left disabled:opacity-60">
        <span
          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition ${
            completed
              ? 'border-[#5BA678] bg-[#5BA678] text-white'
              : 'border-[#d4c8bc] bg-white'
          } ${animating ? 'scale-125' : 'scale-100'}`}>
          {completed ? '✓' : ''}
        </span>
        <span className={`flex-1 text-sm ${completed ? 'text-[#9a8b7a] line-through' : 'text-[#4a3f35]'}`}>
          {goal.text}
        </span>
        {completed ? <span className="text-lg">{TIER_EMOJI[goal.tier]}</span> : null}
      </button>

      <div className="flex shrink-0 gap-1">
        {goal.frequency === 'daily' && onDeactivate ? (
          <button
            type="button"
            onClick={handleDeactivate}
            disabled={busy}
            className="rounded-lg px-2 py-1 text-xs text-[#9a8b7a] hover:bg-[#f0e8df] disabled:opacity-60"
            title="停用">
            停用
          </button>
        ) : null}
        {onDelete ? (
          <button
            type="button"
            onClick={handleDelete}
            disabled={busy}
            className="rounded-lg px-2 py-1 text-xs text-[#c45c5c] hover:bg-[#fdeaea] disabled:opacity-60"
            title="删除">
            删除
          </button>
        ) : null}
      </div>
    </div>
  );
}
