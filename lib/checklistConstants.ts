import type { DayStatus, Tier } from '@/lib/checklistTypes';

export const TIER_ORDER: Tier[] = ['basic', 'improve', 'bonus'];

export const TIER_LABELS: Record<Tier, string> = {
  basic: '基础',
  improve: '提升',
  bonus: '意外之喜',
};

export const TIER_COLORS: Record<Tier, string> = {
  basic: '#5BA678',
  improve: '#4A7FD0',
  bonus: '#E8A23D',
};

export const TIER_LIGHT_COLORS: Record<Tier, string> = {
  basic: '#E8F5EC',
  improve: '#E8EEF8',
  bonus: '#FDF3E3',
};

export const TIER_EMOJI: Record<Tier, string> = {
  basic: '✅',
  improve: '🌟',
  bonus: '🎉',
};

export const DAY_STATUS_COLORS: Record<DayStatus, string> = {
  none: '#E0E0E0',
  basic: '#5BA678',
  improve: '#4A7FD0',
  bonus: '#E8A23D',
};
