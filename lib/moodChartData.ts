import type { MoodEntry } from '@/lib/moodStorage';
import { formatShortDate, getDateRange } from '@/lib/moodDate';

export type ChartSegment = {
  indices: number[];
  scores: number[];
};

export type TrendChartModel = {
  labels: string[];
  fullDates: string[];
  segments: ChartSegment[];
};

export function buildTrendChartModel(entries: MoodEntry[], days: number): TrendChartModel {
  const fullDates = getDateRange(days);
  const labels = fullDates.map(formatShortDate);
  const scoreByDate = new Map(entries.map((entry) => [entry.date, entry.score]));

  const segments: ChartSegment[] = [];
  let currentIndices: number[] = [];
  let currentScores: number[] = [];

  fullDates.forEach((date, index) => {
    const score = scoreByDate.get(date);
    if (score !== undefined) {
      currentIndices.push(index);
      currentScores.push(score);
      return;
    }

    if (currentIndices.length > 0) {
      segments.push({ indices: currentIndices, scores: currentScores });
      currentIndices = [];
      currentScores = [];
    }
  });

  if (currentIndices.length > 0) {
    segments.push({ indices: currentIndices, scores: currentScores });
  }

  return { labels, fullDates, segments };
}
