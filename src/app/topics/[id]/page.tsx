import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTopicDetail } from '@/lib/data';
import { PlatformBadge, CategoryBadge, BreakoutBadge } from '@/components/Badges';
import { ImportVideoButton } from '@/components/ImportVideoButton';
import { fmtCount, platformLabel } from '@/lib/ui';
import type { TopicVideo, HotItem } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function TopicDetailPage({ params }: { params: { id: string } }) {
  const detail = await getTopicDetail(params.id);
  if (!detail) notFound();
  const { topic, hot_items, videos } = detail;

  return (
    <div className="space-y-10">
      <Link href="/" className="font-display inline-flex items-center gap-1 text-sm italic text-soft transition hover:text-accent">
        ‹ 返回榜单
      </Link>

      {/* 选题信息卡 */}
      <section>
        <div className="flex items-center gap-4">
          <CategoryBadge category={topic.category} />
          <span className="font-display text-[13px] italic tracking-wide text-soft">
            {topic.date} · 当日第 {topic.rank} 位
          </span>
        </div>
        <h1 className="mt-4 text-pretty text-[34px] font-semibold leading-tight">{topic.title}</h1>

        {topic.angle && (
          <p className="mt-5 border-l-2 border-accent pl-4 text-[16px] leading-relaxed text-ink">
            <span className="font-display mr-1 italic text-accent">切入角度</span>
            {topic.angle}
          </p>
        )}
        {topic.summary && (
          <p className="mt-4 text-[15.5px] leading-relaxed text-soft">{topic.summary}</p>
        )}

        {(topic.suitable_forms ?? []).length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2">
            {(topic.suitable_forms ?? []).map((f) => (
              <span key={f} className="border border-line px-3 py-1 text-[13px] text-soft">
                {f}
              </span>
            ))}
          </div>
        )}

        <div className="mt-7">
          <Link
            href={`/generate?mode=custom&topic=${topic.id}`}
            className="inline-block bg-ink px-5 py-2.5 text-sm font-medium text-paper transition hover:bg-accent"
          >
            结合产品出脚本
          </Link>
        </div>
      </section>

      {/* 来源热搜 */}
      <section>
        <SectionTitle>来源热搜</SectionTitle>
        {hot_items.length === 0 ? (
          <p className="font-display text-sm italic text-soft">无</p>
        ) : (
          <ul className="border-t border-line">
            {hot_items.map((h) => (
              <HotItemRow key={h.id} item={h} />
            ))}
          </ul>
        )}
      </section>

      {/* 关联爆款 */}
      <section>
        <div className="flex items-center justify-between">
          <SectionTitle>关联爆款</SectionTitle>
          <ImportVideoButton topicId={topic.id} />
        </div>
        {videos.length === 0 ? (
          <p className="font-display text-sm italic text-soft">还没有关联视频</p>
        ) : (
          <div className="grid gap-4">
            {videos.map((v) => (
              <VideoCard key={v.id} video={v} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="font-display mb-4 text-sm uppercase tracking-[0.18em] text-accent">{children}</h2>
  );
}

function HotItemRow({ item }: { item: HotItem }) {
  const inner = (
    <div className="flex items-center gap-3 border-b border-line py-3">
      <PlatformBadge platform={item.platform} />
      <span className="min-w-0 flex-1 truncate text-[15px] text-ink">{item.title}</span>
      {item.raw_heat && <span className="font-display shrink-0 text-xs italic text-soft">{item.raw_heat}</span>}
      {item.url && <span className="shrink-0 text-xs text-line">↗</span>}
    </div>
  );
  return (
    <li className="transition hover:bg-accent/[0.035]">
      {item.url ? (
        <a href={item.url} target="_blank" rel="noreferrer">
          {inner}
        </a>
      ) : (
        inner
      )}
    </li>
  );
}

function VideoCard({ video: v }: { video: TopicVideo }) {
  return (
    <div className="border border-line bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-3">
            {v.platform && (
              <span className="font-display text-[13px] italic text-soft">{platformLabel(v.platform)}</span>
            )}
            <span className="text-[15px] font-semibold text-ink">{v.author_name ?? '未知作者'}</span>
            {v.is_breakout && <BreakoutBadge />}
          </div>
          {v.title && <p className="mt-2 text-pretty text-[15px] leading-snug text-soft">{v.title}</p>}
        </div>
        {v.url && (
          <a
            href={v.url}
            target="_blank"
            rel="noreferrer"
            className="font-display shrink-0 text-xs italic text-soft transition hover:text-accent"
          >
            看原片 ↗
          </a>
        )}
      </div>

      {/* 粉丝 vs 点赞 */}
      <div className="mt-4 flex items-center gap-6 text-[13px]">
        <Stat label="粉丝" value={fmtCount(v.follower_count)} />
        <Stat label="点赞" value={fmtCount(v.like_count)} highlight={v.is_breakout} />
        <Stat label="评论" value={fmtCount(v.comment_count)} />
        <Stat label="分享" value={fmtCount(v.share_count)} />
      </div>

      {v.transcript ? (
        <div className="mt-4 flex items-center justify-between gap-4 border-t border-line pt-3">
          <p className="line-clamp-1 flex-1 text-xs text-soft">文案：{v.transcript}</p>
          <Link
            href={`/generate?mode=imitate&video=${v.id}`}
            className="shrink-0 bg-accent px-3.5 py-1.5 text-xs font-medium text-paper transition hover:bg-accent-deep"
          >
            仿写这条
          </Link>
        </div>
      ) : (
        <p className="font-display mt-4 text-xs italic text-line">无文案，不可仿写</p>
      )}
    </div>
  );
}

function Stat({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <span className="flex items-baseline gap-1.5">
      <span className="text-soft">{label}</span>
      <span className={`font-display font-semibold tabular-nums ${highlight ? 'text-accent' : 'text-ink'}`}>
        {value}
      </span>
    </span>
  );
}
