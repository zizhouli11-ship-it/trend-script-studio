/** 磁性杂志风的展示元数据。单一强调色（朱砂），层次靠字体/留白而非多彩色块。 */

const PLATFORM_LABEL: Record<string, string> = {
  weibo: '微博',
  douyin: '抖音',
  baidu: '百度',
  toutiao: '头条',
  xiaohongshu: '小红书',
};

export function platformLabel(p: string): string {
  return PLATFORM_LABEL[p] ?? p;
}

/** 多个平台拼成 "微博 · 抖音" */
export function platformsText(ps: string[] | null | undefined): string {
  return (ps ?? []).map(platformLabel).join(' · ');
}

/** 榜单序号配色：第一名朱砂，二三名墨，其余发丝灰 */
export function rankNumeralClass(rank: number): string {
  if (rank === 1) return 'text-accent';
  if (rank === 2 || rank === 3) return 'text-ink';
  return 'text-line';
}

/** 大数字缩写：86000 -> 8.6w */
export function fmtCount(n: number): string {
  if (n >= 10000) return (n / 10000).toFixed(n % 10000 === 0 ? 0 : 1) + 'w';
  if (n >= 1000) return (n / 1000).toFixed(1) + 'k';
  return String(n);
}
