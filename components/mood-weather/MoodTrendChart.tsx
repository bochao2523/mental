'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { RangeToggle, type TrendRange } from '@/components/mood-weather/RangeToggle';
import { buildTrendChartModel } from '@/lib/moodChartData';
import { getRecentEntries } from '@/lib/moodStorage';
import { createClient } from '@/lib/supabase/client';

type MoodTrendChartProps = {
  refreshKey?: number;
};

export function MoodTrendChart({ refreshKey = 0 }: MoodTrendChartProps) {
  const [range, setRange] = useState<TrendRange>(7);
  const [entries, setEntries] = useState<{ date: string; score: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const supabase = createClient();

    async function load() {
      setLoading(true);
      try {
        const data = await getRecentEntries(supabase, range);
        if (active) setEntries(data);
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [range, refreshKey]);

  const model = useMemo(() => buildTrendChartModel(entries, range), [entries, range]);

  const chartData = useMemo(() => {
    const scoreMap = new Map(entries.map((e) => [e.date, e.score]));
    return model.fullDates.map((date, index) => ({
      label: model.labels[index],
      score: scoreMap.has(date) ? scoreMap.get(date) : null,
    }));
  }, [entries, model]);

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-[#6b4423]">趋势图</h2>
        <RangeToggle value={range} onChange={setRange} />
      </div>

      {loading ? (
        <div className="flex h-56 items-center justify-center text-[#9a8b7a]">加载中...</div>
      ) : entries.length === 0 ? (
        <div className="flex h-56 flex-col items-center justify-center gap-2 rounded-2xl bg-[#fff8f0] px-5 text-center">
          <p className="font-medium text-[#6b4423]">这段时间还没有记录</p>
          <p className="text-sm text-[#9a8b7a]">保存今日分数后，这里会显示变化趋势</p>
        </div>
      ) : (
        <div className="h-64 w-full rounded-2xl bg-[#fff8f0] p-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid stroke="#f0e4d8" />
              <XAxis dataKey="label" tick={{ fontSize: 12 }} />
              <YAxis domain={[-10, 10]} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="score"
                stroke="#8b5e3c"
                strokeWidth={2}
                dot={{ r: 4, fill: '#8b5e3c' }}
                connectNulls={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
