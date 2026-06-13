'use client';

import { useRouter } from 'next/navigation';

function shift(dateStr: string, days: number): string {
  const d = new Date(dateStr + 'T00:00:00');
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function DateSwitcher({ date }: { date: string }) {
  const router = useRouter();
  const go = (d: string) => router.push(`/?date=${d}`);

  return (
    <div className="flex items-center gap-1">
      <button
        onClick={() => go(shift(date, -1))}
        className="grid h-8 w-8 place-items-center border border-line bg-white text-soft transition hover:border-ink hover:text-ink"
        aria-label="前一天"
      >
        ‹
      </button>
      <input
        type="date"
        value={date}
        onChange={(e) => e.target.value && go(e.target.value)}
        className="font-display h-8 border border-line bg-white px-2 text-sm text-ink outline-none focus:border-ink"
      />
      <button
        onClick={() => go(shift(date, 1))}
        className="grid h-8 w-8 place-items-center border border-line bg-white text-soft transition hover:border-ink hover:text-ink"
        aria-label="后一天"
      >
        ›
      </button>
    </div>
  );
}
