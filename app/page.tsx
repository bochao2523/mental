import { AppHeader } from '@/components/AppHeader';
import { HomeEntryCard } from '@/components/HomeEntryCard';

const ENTRIES = [
  {
    href: '/checklist',
    title: '每日 Checklist',
    subtitle: '分层目标，记录每天的通关进度',
    emoji: '📋',
    cardColor: '#E8F0E4',
  },
  {
    href: '/mood-weather',
    title: '情绪的晴雨表',
    subtitle: '记录与觉察情绪的起伏变化',
    emoji: '🌤️',
    cardColor: '#FFE8D6',
  },
  {
    href: '/perceive-emotion',
    title: '感知目前的情绪',
    subtitle: '静下心来，感受此刻的自己',
    emoji: '🍃',
    cardColor: '#FFD9C8',
  },
  {
    href: '/relieve-emotion',
    title: '缓解目前的情绪',
    subtitle: '温柔地陪伴，慢慢放松下来',
    emoji: '🌸',
    cardColor: '#FFE4EC',
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#fff8f0]">
      <AppHeader title="心理" backHref="/" backLabel="主页" showLogout />
      <main className="mx-auto max-w-lg px-6 py-8">
        <div className="mb-8 space-y-2">
          <h2 className="text-3xl font-bold tracking-wide text-[#8b5e3c]">你好呀</h2>
          <p className="text-base text-[#b08968]">今天也辛苦了，慢慢来就好</p>
        </div>

        <div className="space-y-4">
          {ENTRIES.map((entry) => (
            <HomeEntryCard key={entry.href} {...entry} />
          ))}
        </div>

        <p className="mt-10 text-center text-sm text-[#c4a882]">愿每一个情绪都被温柔以待</p>
      </main>
    </div>
  );
}
