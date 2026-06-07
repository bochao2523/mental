'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';

import { DAY_STATUS_COLORS } from '@/lib/checklistConstants';
import { getCalendarStatusMap } from '@/lib/checklistStorage';
import type { DayStatus } from '@/lib/checklistTypes';
import { formatDateString, getTodayDateString, parseDateString } from '@/lib/moodDate';
import { createClient } from '@/lib/supabase/client';

export function ChecklistCalendar() {
  const router = useRouter();
  const [statusMap, setStatusMap] = useState<Record<string, DayStatus>>({});
  const [loading, setLoading] = useState(true);
  const today = getTodayDateString();

  useEffect(() => {
    let active = true;
    const supabase = createClient();

    async function load() {
      setLoading(true);
      try {
        const map = await getCalendarStatusMap(supabase);
        if (active) setStatusMap(map);
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  function tileClassName({ date, view }: { date: Date; view: string }) {
    if (view !== 'month') return null;
    const key = formatDateString(date);
    if (key > today) return 'future-day';
    const status = statusMap[key] ?? 'none';
    return `status-${status}`;
  }

  function tileContent({ date, view }: { date: Date; view: string }) {
    if (view !== 'month') return null;
    const key = formatDateString(date);
    if (key > today) return null;
    const status = statusMap[key] ?? 'none';
    return (
      <span
        className="mx-auto mt-0.5 block h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: DAY_STATUS_COLORS[status] }}
      />
    );
  }

  function handleChange(value: Date) {
    const dateStr = formatDateString(value);
    if (dateStr > today) return;
    router.push(`/checklist?date=${dateStr}`);
  }

  if (loading) {
    return <div className="py-16 text-center text-[#9a8b7a]">加载中...</div>;
  }

  return (
    <div className="checklist-calendar">
      <Calendar
        onChange={(value) => {
          if (value instanceof Date) handleChange(value);
        }}
        maxDate={parseDateString(today)}
        tileClassName={tileClassName}
        tileContent={tileContent}
        locale="zh-CN"
        prev2Label={null}
        next2Label={null}
      />
      <style jsx global>{`
        .checklist-calendar .react-calendar {
          width: 100%;
          border: none;
          background: transparent;
          font-family: inherit;
        }
        .checklist-calendar .react-calendar__navigation button {
          color: #6b4423;
          font-weight: 600;
        }
        .checklist-calendar .react-calendar__tile {
          border-radius: 8px;
          padding: 0.6em 0.4em;
          color: #4a3f35;
        }
        .checklist-calendar .react-calendar__tile:enabled:hover {
          background: #fff8f0;
        }
        .checklist-calendar .react-calendar__tile--now {
          background: #fff8f0;
          font-weight: 700;
        }
        .checklist-calendar .react-calendar__tile--active {
          background: #8b5e3c !important;
          color: white;
        }
        .checklist-calendar .future-day {
          color: #d4c8bc !important;
          pointer-events: none;
        }
        .checklist-calendar .status-none:enabled {
          background: #fafafa;
        }
        .checklist-calendar .status-basic:enabled {
          background: #e8f5ec;
        }
        .checklist-calendar .status-improve:enabled {
          background: #e8eef8;
        }
        .checklist-calendar .status-bonus:enabled {
          background: #fdf3e3;
        }
      `}</style>
    </div>
  );
}
