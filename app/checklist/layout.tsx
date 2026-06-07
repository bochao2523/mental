'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { AppHeader } from '@/components/AppHeader';

export default function ChecklistLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isCalendar = pathname === '/checklist/calendar';

  return (
    <div className="min-h-screen bg-[#fffbf7]">
      <AppHeader title="每日 Checklist" />
      <nav className="flex border-b border-[#efe6dc] bg-[#fff8f0]">
        <Link
          href="/checklist"
          className={`flex-1 py-3 text-center text-sm font-semibold ${
            !isCalendar ? 'border-b-2 border-[#8b5e3c] text-[#8b5e3c]' : 'text-[#9a8b7a]'
          }`}>
          今日清单
        </Link>
        <Link
          href="/checklist/calendar"
          className={`flex-1 py-3 text-center text-sm font-semibold ${
            isCalendar ? 'border-b-2 border-[#8b5e3c] text-[#8b5e3c]' : 'text-[#9a8b7a]'
          }`}>
          日历回顾
        </Link>
      </nav>
      {children}
    </div>
  );
}
