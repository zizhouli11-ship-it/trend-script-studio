import { platformLabel } from '@/lib/ui';

/** 平台来源：编辑体斜体细字 */
export function PlatformBadge({ platform }: { platform: string }) {
  return (
    <span className="font-display text-[13px] italic text-soft">{platformLabel(platform)}</span>
  );
}

/** 分类：朱砂圆点 + 墨字 */
export function CategoryBadge({ category }: { category: string | null }) {
  if (!category) return null;
  return (
    <span className="relative pl-3.5 text-[13px] font-medium text-ink">
      <span className="absolute left-0 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-accent" />
      {category}
    </span>
  );
}

/** 黑马：朱砂实底 + 编辑体斜体 */
export function BreakoutBadge() {
  return (
    <span className="font-display bg-accent px-2.5 py-0.5 text-[12px] font-semibold italic tracking-wide text-paper">
      黑马 Dark Horse
    </span>
  );
}

/** 热度：发丝细线 + 金色填充 + 编辑体数字 */
export function HeatBar({ score }: { score: number }) {
  const pct = Math.max(0, Math.min(100, score));
  return (
    <div className="flex items-center gap-2.5 text-soft">
      <div className="relative h-[3px] w-16 bg-line">
        <div className="absolute left-0 top-0 h-full bg-gold" style={{ width: `${pct}%` }} />
      </div>
      <span className="font-display text-[13px] tracking-wide tabular-nums">{pct}</span>
    </div>
  );
}
