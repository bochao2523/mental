export function getTodayDateString(): string {
  return formatDateString(new Date());
}

export function formatDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getDateRange(days: number): string[] {
  const result: string[] = [];
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  cursor.setDate(cursor.getDate() - (days - 1));

  for (let i = 0; i < days; i++) {
    result.push(formatDateString(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }

  return result;
}

export function formatShortDate(date: string): string {
  const [, month, day] = date.split('-');
  return `${Number(month)}/${Number(day)}`;
}

export function parseDateString(date: string): Date {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function addDaysToDate(date: string, days: number): string {
  const next = parseDateString(date);
  next.setDate(next.getDate() + days);
  return formatDateString(next);
}

export function formatWeekdayShort(date: string): string {
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  const parsed = parseDateString(date);
  return `${weekdays[parsed.getDay()]} ${formatShortDate(date)}`;
}
