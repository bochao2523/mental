'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';

import { AppHeader } from '@/components/AppHeader';
import { TodayScoreSection } from '@/components/mood-weather/TodayScoreSection';

const MoodTrendChart = dynamic(
  () =>
    import('@/components/mood-weather/MoodTrendChart').then((mod) => ({
      default: mod.MoodTrendChart,
    })),
  {
    loading: () => <div className="py-10 text-center text-[#9a8b7a]">图表加载中...</div>,
    ssr: false,
  },
);

export default function MoodWeatherPage() {
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div className="min-h-screen bg-[#fffbf7]">
      <AppHeader title="情绪的晴雨表" />
      <main className="mx-auto max-w-lg space-y-8 px-6 py-6">
        <TodayScoreSection onSaved={() => setRefreshKey((v) => v + 1)} />
        <MoodTrendChart refreshKey={refreshKey} />
      </main>
    </div>
  );
}
