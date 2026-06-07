'use client';

export type TrendRange = 7 | 30;

type RangeToggleProps = {
  value: TrendRange;
  onChange: (value: TrendRange) => void;
};

const OPTIONS: TrendRange[] = [7, 30];

export function RangeToggle({ value, onChange }: RangeToggleProps) {
  return (
    <div className="flex gap-2">
      {OPTIONS.map((days) => (
        <button
          key={days}
          type="button"
          onClick={() => onChange(days)}
          className={`rounded-2xl px-4 py-2 text-sm font-medium ${
            value === days
              ? 'bg-[#8b5e3c] text-[#fff8f0]'
              : 'bg-[#f5ebe0] text-[#8b5e3c]'
          }`}>
          近{days}天
        </button>
      ))}
    </div>
  );
}
