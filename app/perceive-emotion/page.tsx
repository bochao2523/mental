import { AppHeader } from '@/components/AppHeader';
import { EmotionPicker } from '@/components/perceive-emotion/EmotionPicker';

export default function PerceiveEmotionPage() {
  return (
    <div className="min-h-screen bg-[#fffbf7]">
      <AppHeader title="感知目前的情绪" />
      <main className="mx-auto max-w-lg space-y-6 px-6 py-8">
        <div className="space-y-2 text-center">
          <h2 className="text-2xl font-bold text-[#6b4423]">此刻，你在感受什么？</h2>
          <p className="text-sm text-[#b08968]">不用分析，不用解释，先承认它就好</p>
        </div>
        <EmotionPicker />
      </main>
    </div>
  );
}
