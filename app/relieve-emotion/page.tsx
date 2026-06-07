import { AppHeader } from '@/components/AppHeader';

export default function RelieveEmotionPage() {
  return (
    <div className="min-h-screen bg-[#fffbf7]">
      <AppHeader title="缓解目前的情绪" />
      <main className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-6">
        <p className="text-lg font-semibold text-[#5c4033]">缓解目前的情绪</p>
        <p className="text-sm text-[#9a8b7a]">功能开发中，敬请期待</p>
      </main>
    </div>
  );
}
