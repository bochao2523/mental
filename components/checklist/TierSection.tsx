'use client';

import { TIER_COLORS, TIER_LABELS, TIER_LIGHT_COLORS } from '@/lib/checklistConstants';
import type { Goal, Tier } from '@/lib/checklistTypes';

import { GoalRow } from '@/components/checklist/GoalRow';

type TierSectionProps = {
  tier: Tier;
  goals: Goal[];
  completed: Record<string, boolean>;
  onToggle: (goalId: string) => Promise<void>;
  onDeactivate?: (goalId: string) => Promise<void>;
  onDelete?: (goalId: string) => Promise<void>;
};

export function TierSection({
  tier,
  goals,
  completed,
  onToggle,
  onDeactivate,
  onDelete,
}: TierSectionProps) {
  if (goals.length === 0) return null;

  return (
    <section className="space-y-2">
      <div
        className="flex items-center gap-2 rounded-xl px-3 py-2"
        style={{ backgroundColor: TIER_LIGHT_COLORS[tier] }}>
        <span
          className="h-3 w-3 rounded-full"
          style={{ backgroundColor: TIER_COLORS[tier] }}
        />
        <h3 className="text-sm font-semibold" style={{ color: TIER_COLORS[tier] }}>
          {TIER_LABELS[tier]}
        </h3>
        <span className="text-xs text-[#9a8b7a]">
          {goals.filter((g) => completed[g.id]).length}/{goals.length}
        </span>
      </div>

      <div className="space-y-2">
        {goals.map((goal) => (
          <GoalRow
            key={goal.id}
            goal={goal}
            completed={completed[goal.id] === true}
            onToggle={() => onToggle(goal.id)}
            onDeactivate={onDeactivate ? () => onDeactivate(goal.id) : undefined}
            onDelete={onDelete ? () => onDelete(goal.id) : undefined}
          />
        ))}
      </div>
    </section>
  );
}
