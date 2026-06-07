import type { DailyCompletion, DayStatus, Goal, Tier } from '@/lib/checklistTypes';
import { addDaysToDate } from '@/lib/moodDate';

const TIER_SORT_INDEX: Record<Tier, number> = {
  basic: 0,
  improve: 1,
  bonus: 2,
};

export function filterGoalsForDate(goals: Goal[], date: string): Goal[] {
  return goals
    .filter((goal) => {
      if (!goal.active) return false;
      if (goal.createdAt > date) return false;
      if (goal.frequency === 'daily') return true;
      return goal.date === date;
    })
    .sort((a, b) => TIER_SORT_INDEX[a.tier] - TIER_SORT_INDEX[b.tier]);
}

export function buildStatusMapForRange(
  goals: Goal[],
  completions: DailyCompletion[],
  startDate: string,
  endDate: string,
): Record<string, DayStatus> {
  const completionMap = new Map(completions.map((c) => [c.date, c.completed]));
  const result: Record<string, DayStatus> = {};
  let current = startDate;

  while (current <= endDate) {
    const dayGoals = filterGoalsForDate(goals, current);
    result[current] = computeDayStatus(dayGoals, completionMap.get(current) ?? {});
    current = addDaysToDate(current, 1);
  }

  return result;
}

function isTierComplete(goals: Goal[], completed: Record<string, boolean>, tier: Tier): boolean {
  const tierGoals = goals.filter((goal) => goal.tier === tier);
  if (tierGoals.length === 0) {
    return false;
  }
  return tierGoals.every((goal) => completed[goal.id] === true);
}

export function computeDayStatus(goals: Goal[], completed: Record<string, boolean>): DayStatus {
  if (goals.length === 0) {
    return 'none';
  }

  const hasBasic = goals.some((goal) => goal.tier === 'basic');
  const hasImprove = goals.some((goal) => goal.tier === 'improve');
  const hasBonus = goals.some((goal) => goal.tier === 'bonus');

  if (hasBasic && !isTierComplete(goals, completed, 'basic')) {
    return 'none';
  }

  if (hasImprove) {
    if (!isTierComplete(goals, completed, 'improve')) {
      return 'basic';
    }
    if (hasBonus) {
      return isTierComplete(goals, completed, 'bonus') ? 'bonus' : 'improve';
    }
    return 'improve';
  }

  if (hasBonus) {
    return isTierComplete(goals, completed, 'bonus') ? 'bonus' : hasBasic ? 'basic' : 'none';
  }

  return hasBasic ? 'basic' : 'none';
}
