import { ChecklistCalendar } from '@/components/checklist/ChecklistCalendar';

export default function ChecklistCalendarPage() {
  return (
    <main className="mx-auto max-w-lg px-4 py-5">
      <p className="mb-4 text-sm text-[#9a8b7a]">点击某天查看当日清单，未来日期不可选</p>
      <ChecklistCalendar />
    </main>
  );
}
