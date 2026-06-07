import type { SupabaseClient } from '@supabase/supabase-js';

export type MoodEntry = {
  date: string;
  score: number;
};

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function assertValidDate(date: string): void {
  if (!DATE_PATTERN.test(date)) {
    throw new Error(`Invalid date format: "${date}". Expected YYYY-MM-DD.`);
  }
}

function assertValidScore(score: number): void {
  if (!Number.isInteger(score) || score < -10 || score > 10) {
    throw new Error(`Invalid score: ${score}. Expected an integer between -10 and 10.`);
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

export async function getEntryByDate(
  supabase: SupabaseClient,
  date: string,
): Promise<MoodEntry | null> {
  assertValidDate(date);
  const userId = await requireUserId(supabase);

  const { data, error } = await supabase
    .from('mood_entries')
    .select('date, score')
    .eq('user_id', userId)
    .eq('date', date)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  return { date: data.date, score: data.score };
}

export async function saveEntry(
  supabase: SupabaseClient,
  date: string,
  score: number,
): Promise<MoodEntry> {
  assertValidDate(date);
  assertValidScore(score);
  const userId = await requireUserId(supabase);

  const { data, error } = await supabase
    .from('mood_entries')
    .upsert({ user_id: userId, date, score }, { onConflict: 'user_id,date' })
    .select('date, score')
    .single();

  if (error) throw error;
  return { date: data.date, score: data.score };
}

export async function getAllEntries(supabase: SupabaseClient): Promise<MoodEntry[]> {
  const userId = await requireUserId(supabase);

  const { data, error } = await supabase
    .from('mood_entries')
    .select('date, score')
    .eq('user_id', userId)
    .order('date', { ascending: true });

  if (error) throw error;
  return (data ?? []).map((row) => ({ date: row.date, score: row.score }));
}

export async function getRecentEntries(
  supabase: SupabaseClient,
  days: number,
): Promise<MoodEntry[]> {
  if (!Number.isInteger(days) || days < 1) {
    throw new Error(`Invalid days: ${days}. Expected a positive integer.`);
  }

  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - (days - 1));
  const startDate = start.toISOString().slice(0, 10);

  const userId = await requireUserId(supabase);

  const { data, error } = await supabase
    .from('mood_entries')
    .select('date, score')
    .eq('user_id', userId)
    .gte('date', startDate)
    .order('date', { ascending: true });

  if (error) throw error;
  return (data ?? []).map((row) => ({ date: row.date, score: row.score }));
}
