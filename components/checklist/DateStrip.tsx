'use client';

import { useEffect, useRef } from 'react';

import { DAY_STATUS_COLORS } from '@/lib/checklistConstants';
import type { DayStatus } from '@/lib/checklistTypes';
import { addDaysToDate, formatShortDate, getTodayDateString } from '@/lib/moodDate';

const STRIP_DAYS = 21;

type DateStripProps = {
  selectedDate: string;
  onSelectDate: (date: string) => void;
  statusMap: Record<string, DayStatus>;
};

export function DateStrip({ selectedDate, onSelectDate, statusMap }: DateStripProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const today = getTodayDateString();
  const startDate = addDaysToDate(today, -(STRIP_DAYS - 1));

  const items: { date: string; status: DayStatus }[] = [];
  let current = startDate;
  while (current <= today) {
    items.push({ date: current, status: statusMap[current] ?? 'none' });
    current = addDaysToDate(current, 1);
  }

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const selected = el.querySelector(`[data-date="${selectedDate}"]`);
    selected?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  }, [selectedDate, items.length]);

  return (
    <div
      ref={scrollRef}
      className="flex gap-2 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {items.map((item) => {
        const isSelected = item.date === selectedDate;
        const isToday = item.date === today;
        const color = DAY_STATUS_COLORS[item.status];

        return (
          <button
            key={item.date}
            type="button"
            data-date={item.date}
            onClick={() => onSelectDate(item.date)}
            className={`flex shrink-0 flex-col items-center gap-1 rounded-xl px-3 py-2 transition ${
              isSelected ? 'bg-[#fff8f0] ring-2 ring-[#8b5e3c]' : 'bg-white'
            }`}>
            <span
              className="h-3 w-3 rounded-full"
              style={{ backgroundColor: color }}
              title={item.status}
            />
            <span className="text-xs font-medium text-[#6b4423]">{formatShortDate(item.date)}</span>
            {isToday ? <span className="text-[10px] text-[#8b5e3c]">今天</span> : null}
          </button>
        );
      })}
    </div>
  );
}
