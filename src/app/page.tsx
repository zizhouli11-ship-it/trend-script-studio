import Link from 'next/link';
import { getLatestTopicDate, getTopicsByDate, type TopicListItem } from '@/lib/data';
import { CategoryBadge, BreakoutBadge, HeatBar } from '@/components/Badges';
import { DateSwitcher } from '@/components/DateSwitcher';
import { RefreshButton } from '@/components/RefreshButton';
import { rankNumeralClass, platformsText } from '@/lib/ui';

export const dynamic = 'force-dynamic';

export default async function HomePage({
  searchParams,
}: {
  searchParams: { date?: string };
}) {
  const latest = await getLatestTopicDate();
  const date = searchParams.date ?? latest ?? new Date().toISOString().slice(0, 10);
  const topics = await getTopicsByDate(date);

  return (
    <div>
      {/* 子刊头 */}
      <div className="flex items-end justify-between gap-4 border-b-2 border-ink pb-5">
        <div>
          <h1 className="text-4xl font-semibold tracking-tight">今日选题榜</h1>
          <p className="mt-2 text-sm text-soft">全网热点 · 加工成 10 个可直接开拍的选题</p>
        </div>
        <div className="flex flex-col items-end gap-2.5">
          <span className="font-display text-sm italic tracking-wide text-soft">{date}</span>
          <div className="flex items-center gap-2">
            <DateSwitcher date={date} />
            <RefreshButton />
          </div>
        </div>
      </div>

      {topics.length === 0 ? (
        <EmptyState />
      ) : (
        <ol>
          {topics.map((t) => (
            <TopicRow key={t.id} topic={t} />
          ))}
        </ol>
      )}

      {topics.length > 0 && (
        <p className="mt-12 text-center font-display text-sm italic text-soft">
          — 拉到底了 · 明早 7:30 更新 —
        </p>
      )}
    </div>
  );
}

function TopicRow({ topic: t }: { topic: TopicListItem }) {
  return (
    <li className="border-b border-line">
      <Link
        href={`/topics/${t.id}`}
        className="grid grid-cols-[72px_1fr] items-start gap-5 py-7 transition hover:bg-accent/[0.035] sm:gap-6"
      >
        <div
          className={`font-display text-right text-[64px] font-normal leading-[0.85] tracking-tight tabular-nums ${rankNumeralClass(
            t.rank,
          )}`}
        >
          {String(t.rank).padStart(2, '0')}
        </div>
        <div className="min-w-0">
          <h2 className="text-pretty text-[22px] font-semibold leading-snug">{t.title}</h2>
          {t.angle && <p className="mt-2 text-[15.5px] leading-relaxed text-soft">{t.angle}</p>}
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
            <CategoryBadge category={t.category} />
            {t.source_platforms && t.source_platforms.length > 0 && (
              <span className="font-display text-[13px] italic text-soft">
                {platformsText(t.source_platforms)}
              </span>
            )}
            {t.has_breakout && <BreakoutBadge />}
            <span className="ml-auto flex items-center gap-3">
              {t.video_count > 0 && (
                <span className="font-display text-[12px] italic text-soft">
                  关联 {t.video_count} 条爆款
                </span>
              )}
              <HeatBar score={t.heat_score} />
            </span>
          </div>
        </div>
      </Link>
    </li>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center gap-5 py-24 text-center">
      <p className="font-display text-lg italic text-soft">当日还没有选题数据</p>
      <RefreshButton size="lg" label="生成今日选题" />
    </div>
  );
}
