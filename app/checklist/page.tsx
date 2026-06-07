'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';

import { AddGoalModal } from '@/components/checklist/AddGoalModal';
import { DateStrip } from '@/components/checklist/DateStrip';
import { TierSection } from '@/components/checklist/TierSection';
import { DAY_STATUS_COLORS, TIER_ORDER } from '@/lib/checklistConstants';
import { buildStatusMapForRange } from '@/lib/checklistStatus';
import {
  addGoal,
  deleteGoal,
  getDayDataFromSnapshot,
  loadChecklistSnapshot,
  patchSnapshotCompletion,
  toggleCompletion,
  updateGoal,
  type ChecklistSnapshot,
} from '@/lib/checklistStorage';
import type { Goal } from '@/lib/checklistTypes';
import { addDaysToDate, formatWeekdayShort, getTodayDateString } from '@/lib/moodDate';
import { createClient } from '@/lib/supabase/client';

const STRIP_DAYS = 21;

function ChecklistContent() {
  const searchParams = useSearchParams();
  const dateParam = searchParams.get('date');
  const today = getTodayDateString();

  const [selectedDate, setSelectedDate] = useState(
    dateParam && dateParam <= today ? dateParam : today,
  );
  const [snapshot, setSnapshot] = useState<ChecklistSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const reloadSnapshot = useCallback(async () => {
    const supabase = createClient();
    const data = await loadChecklistSnapshot(supabase);
    setSnapshot(data);
  }, []);

  useEffect(() => {
    if (dateParam && dateParam <= today) {
      setSelectedDate(dateParam);
    }
  }, [dateParam, today]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    reloadSnapshot()
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadSnapshot]);

  const dayData = useMemo(() => {
    if (!snapshot) return null;
    return getDayDataFromSnapshot(snapshot, selectedDate);
  }, [snapshot, selectedDate]);

  const stripStatusMap = useMemo(() => {
    if (!snapshot) return {};
    const startDate = addDaysToDate(today, -(STRIP_DAYS - 1));
    return buildStatusMapForRange(snapshot.goals, snapshot.completions, startDate, today);
  }, [snapshot, today]);

  async function handleAdd(input: { text: string; tier: Goal['tier']; frequency: Goal['frequency'] }) {
    const supabase = createClient();
    await addGoal(supabase, {
      ...input,
      createdAt: selectedDate,
      date: input.frequency === 'once' ? selectedDate : undefined,
    });
    await reloadSnapshot();
  }

  async function handleToggle(goalId: string) {
    if (!snapshot || !dayData) return;

    const nextCompleted = { ...dayData.completed };
    if (nextCompleted[goalId]) {
      delete nextCompleted[goalId];
    } else {
      nextCompleted[goalId] = true;
    }

    const optimistic = patchSnapshotCompletion(snapshot, selectedDate, nextCompleted);
    setSnapshot(optimistic);

    const supabase = createClient();
    try {
      await toggleCompletion(supabase, selectedDate, goalId, dayData.completed);
    } catch {
      setSnapshot(snapshot);
    }
  }

  async function handleDeactivate(goalId: string) {
    if (!snapshot) return;
    const goal = snapshot.goals.find((g) => g.id === goalId);
    const supabase = createClient();
    await updateGoal(supabase, goalId, { active: false }, goal);
    await reloadSnapshot();
  }

  async function handleDelete(goalId: string) {
    const supabase = createClient();
    await deleteGoal(supabase, goalId);
    await reloadSnapshot();
  }

  const goals = dayData?.goals ?? [];
  const completed = dayData?.completed ?? {};
  const dayStatus = dayData?.status ?? 'none';

  const goalsByTier = TIER_ORDER.map((tier) => ({
    tier,
    goals: goals.filter((g) => g.tier === tier),
  }));

  return (
    <main className="mx-auto max-w-lg space-y-5 px-4 py-5">
      <DateStrip
        selectedDate={selectedDate}
        onSelectDate={setSelectedDate}
        statusMap={stripStatusMap}
      />

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-[#6b4423]">{formatWeekdayShort(selectedDate)}</h2>
          <p className="text-sm text-[#9a8b7a]">
            {goals.length === 0 ? '还没有目标' : `共 ${goals.length} 个目标`}
          </p>
        </div>
        <span
          className="rounded-full px-3 py-1 text-xs font-medium text-white"
          style={{ backgroundColor: DAY_STATUS_COLORS[dayStatus] }}>
          {dayStatus === 'none'
            ? '未完成'
            : dayStatus === 'basic'
              ? '基础通关'
              : dayStatus === 'improve'
                ? '提升通关'
                : '全部通关'}
        </span>
      </div>

      {loading ? (
        <div className="py-12 text-center text-[#9a8b7a]">加载中...</div>
      ) : goals.length === 0 ? (
        <div className="rounded-2xl bg-[#fff8f0] px-5 py-10 text-center">
          <p className="font-medium text-[#6b4423]">今天还没有目标</p>
          <p className="mt-2 text-sm text-[#9a8b7a]">点击下方按钮，添加第一个小目标吧</p>
        </div>
      ) : (
        <div className="space-y-5">
          {goalsByTier.map(({ tier, goals: tierGoals }) => (
            <TierSection
              key={tier}
              tier={tier}
              goals={tierGoals}
              completed={completed}
              onToggle={handleToggle}
              onDeactivate={handleDeactivate}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={() => setModalOpen(true)}
        className="w-full rounded-2xl bg-[#8b5e3c] py-3.5 font-semibold text-[#fff8f0]">
        + 添加目标
      </button>

      <AddGoalModal
        open={modalOpen}
        selectedDate={selectedDate}
        onClose={() => setModalOpen(false)}
        onSubmit={handleAdd}
      />
    </main>
  );
}

export default function ChecklistPage() {
  return (
    <Suspense fallback={<div className="py-16 text-center text-[#9a8b7a]">加载中...</div>}>
      <ChecklistContent />
    </Suspense>
  );
}
