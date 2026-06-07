import type { SupabaseClient } from '@supabase/supabase-js';

import {
  buildStatusMapForRange,
  computeDayStatus,
  filterGoalsForDate,
} from '@/lib/checklistStatus';
import type {
  AddGoalInput,
  DailyCompletion,
  DayStatus,
  Goal,
  UpdateGoalInput,
} from '@/lib/checklistTypes';
import { addDaysToDate, getTodayDateString } from '@/lib/moodDate';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

type GoalRow = {
  id: string;
  text: string;
  tier: Goal['tier'];
  frequency: Goal['frequency'];
  date: string | null;
  created_at: string;
  active: boolean;
};

export type ChecklistSnapshot = {
  goals: Goal[];
  completions: DailyCompletion[];
};

export type DayData = {
  goals: Goal[];
  completed: Record<string, boolean>;
  status: DayStatus;
};

function assertValidDate(date: string): void {
  if (!DATE_PATTERN.test(date)) {
    throw new Error(`Invalid date format: "${date}". Expected YYYY-MM-DD.`);
  }
}

async function requireUserId(supabase: SupabaseClient): Promise<string> {
  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();
  if (error || !session?.user) {
    throw new Error('Not authenticated');
  }
  return session.user.id;
}

function mapGoal(row: GoalRow): Goal {
  return {
    id: row.id,
    text: row.text,
    tier: row.tier,
    frequency: row.frequency,
    date: row.date ?? undefined,
    createdAt: row.created_at,
    active: row.active,
  };
}

function mapCompletion(row: { date: string; completed: unknown }): DailyCompletion {
  return {
    date: row.date,
    completed: (row.completed as Record<string, boolean>) ?? {},
  };
}

export function getDayDataFromSnapshot(snapshot: ChecklistSnapshot, date: string): DayData {
  const goals = filterGoalsForDate(snapshot.goals, date);
  const completion = snapshot.completions.find((c) => c.date === date);
  const completed = completion?.completed ?? {};
  return {
    goals,
    completed,
    status: computeDayStatus(goals, completed),
  };
}

export function patchSnapshotCompletion(
  snapshot: ChecklistSnapshot,
  date: string,
  completed: Record<string, boolean>,
): ChecklistSnapshot {
  const nextCompletions = snapshot.completions.filter((c) => c.date !== date);
  if (Object.keys(completed).length > 0) {
    nextCompletions.push({ date, completed });
  }
  return { ...snapshot, completions: nextCompletions };
}

export async function loadChecklistSnapshot(supabase: SupabaseClient): Promise<ChecklistSnapshot> {
  const userId = await requireUserId(supabase);

  const [goalsResult, completionsResult] = await Promise.all([
    supabase
      .from('goals')
      .select('id, text, tier, frequency, date, created_at, active')
      .eq('user_id', userId),
    supabase.from('daily_completions').select('date, completed').eq('user_id', userId),
  ]);

  if (goalsResult.error) throw goalsResult.error;
  if (completionsResult.error) throw completionsResult.error;

  return {
    goals: (goalsResult.data as GoalRow[]).map(mapGoal),
    completions: (completionsResult.data ?? []).map(mapCompletion),
  };
}

export async function addGoal(supabase: SupabaseClient, input: AddGoalInput): Promise<Goal> {
  const text = input.text.trim();
  if (!text) throw new Error('Goal text cannot be empty.');
  assertValidDate(input.createdAt);
  if (input.frequency === 'once') {
    if (!input.date) throw new Error('Once goals require a date.');
    assertValidDate(input.date);
  }

  const userId = await requireUserId(supabase);
  const { data, error } = await supabase
    .from('goals')
    .insert({
      user_id: userId,
      text,
      tier: input.tier,
      frequency: input.frequency,
      date: input.frequency === 'once' ? input.date : null,
      created_at: input.createdAt,
      active: true,
    })
    .select('id, text, tier, frequency, date, created_at, active')
    .single();

  if (error) throw error;
  return mapGoal(data as GoalRow);
}

export async function updateGoal(
  supabase: SupabaseClient,
  id: string,
  patch: UpdateGoalInput,
  current?: Goal,
): Promise<Goal> {
  if (!current) {
    const snapshot = await loadChecklistSnapshot(supabase);
    current = snapshot.goals.find((g) => g.id === id);
  }
  if (!current) throw new Error(`Goal not found: ${id}`);

  const nextText = patch.text !== undefined ? patch.text.trim() : current.text;
  if (!nextText) throw new Error('Goal text cannot be empty.');

  const userId = await requireUserId(supabase);
  const { data, error } = await supabase
    .from('goals')
    .update({
      text: nextText,
      tier: patch.tier ?? current.tier,
      frequency: patch.frequency ?? current.frequency,
      date: patch.frequency === 'once' ? (patch.date ?? current.date) : (patch.date ?? null),
      active: patch.active ?? current.active,
    })
    .eq('id', id)
    .eq('user_id', userId)
    .select('id, text, tier, frequency, date, created_at, active')
    .single();

  if (error) throw error;
  return mapGoal(data as GoalRow);
}

export async function deleteGoal(supabase: SupabaseClient, id: string): Promise<void> {
  const userId = await requireUserId(supabase);
  const { error } = await supabase.from('goals').delete().eq('id', id).eq('user_id', userId);
  if (error) throw error;
}

export async function getAllGoals(supabase: SupabaseClient): Promise<Goal[]> {
  const snapshot = await loadChecklistSnapshot(supabase);
  return snapshot.goals;
}

export async function getGoalsForDate(supabase: SupabaseClient, date: string): Promise<Goal[]> {
  assertValidDate(date);
  const snapshot = await loadChecklistSnapshot(supabase);
  return filterGoalsForDate(snapshot.goals, date);
}

export async function getCompletionForDate(
  supabase: SupabaseClient,
  date: string,
): Promise<DailyCompletion> {
  assertValidDate(date);
  const userId = await requireUserId(supabase);

  const { data, error } = await supabase
    .from('daily_completions')
    .select('date, completed')
    .eq('user_id', userId)
    .eq('date', date)
    .maybeSingle();

  if (error) throw error;
  return data ? mapCompletion(data) : { date, completed: {} };
}

export async function toggleCompletion(
  supabase: SupabaseClient,
  date: string,
  goalId: string,
  currentCompleted?: Record<string, boolean>,
): Promise<DailyCompletion> {
  assertValidDate(date);
  const completed = { ...(currentCompleted ?? (await getCompletionForDate(supabase, date)).completed) };
  const nextValue = !completed[goalId];

  if (nextValue) {
    completed[goalId] = true;
  } else {
    delete completed[goalId];
  }

  const userId = await requireUserId(supabase);
  const { data, error } = await supabase
    .from('daily_completions')
    .upsert({ user_id: userId, date, completed }, { onConflict: 'user_id,date' })
    .select('date, completed')
    .single();

  if (error) throw error;
  return mapCompletion(data);
}

export async function getDayStatus(supabase: SupabaseClient, date: string): Promise<DayStatus> {
  const snapshot = await loadChecklistSnapshot(supabase);
  return getDayDataFromSnapshot(snapshot, date).status;
}

function getCalendarRangeStart(goals: Goal[], completions: DailyCompletion[]): string {
  const today = getTodayDateString();
  let start = addDaysToDate(today, -365);

  for (const goal of goals) {
    const candidate = goal.frequency === 'once' && goal.date ? goal.date : goal.createdAt;
    if (candidate < start) start = candidate;
  }
  for (const completion of completions) {
    if (completion.date < start) start = completion.date;
  }
  return start;
}

export async function getStatusMapForRange(
  supabase: SupabaseClient,
  startDate: string,
  endDate: string,
): Promise<Record<string, DayStatus>> {
  assertValidDate(startDate);
  assertValidDate(endDate);
  const snapshot = await loadChecklistSnapshot(supabase);
  return buildStatusMapForRange(snapshot.goals, snapshot.completions, startDate, endDate);
}

export async function getCalendarStatusMap(
  supabase: SupabaseClient,
): Promise<Record<string, DayStatus>> {
  const snapshot = await loadChecklistSnapshot(supabase);
  const startDate = getCalendarRangeStart(snapshot.goals, snapshot.completions);
  const endDate = getTodayDateString();
  return buildStatusMapForRange(snapshot.goals, snapshot.completions, startDate, endDate);
}
