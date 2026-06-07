export type Tier = 'basic' | 'improve' | 'bonus';
export type GoalFrequency = 'daily' | 'once';
export type DayStatus = 'none' | 'basic' | 'improve' | 'bonus';

export type Goal = {
  id: string;
  text: string;
  tier: Tier;
  frequency: GoalFrequency;
  date?: string;
  createdAt: string;
  active: boolean;
};

export type DailyCompletion = {
  date: string;
  completed: Record<string, boolean>;
};

export type AddGoalInput = {
  text: string;
  tier: Tier;
  frequency: GoalFrequency;
  date?: string;
  createdAt: string;
};

export type UpdateGoalInput = Partial<Pick<Goal, 'text' | 'tier' | 'frequency' | 'date' | 'active'>>;
