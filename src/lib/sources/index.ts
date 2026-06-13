import { fetchWeibo } from './weibo';
import { fetchBaidu } from './baidu';
import { fetchToutiao } from './toutiao';
import { fetchDouyin } from './douyin';
import type { HotItemRaw } from './types';

export type { HotItemRaw } from './types';

export interface SourceResult {
  items: HotItemRaw[];
  /** 各源抓到的条数，便于日志/前端提示 */
  perSource: Record<string, number>;
}

/** 并发抓全部公开热榜，单源失败不阻塞整体；按 platform+title 去重 */
export async function fetchAllSources(): Promise<SourceResult> {
  const sources: { name: string; fn: () => Promise<HotItemRaw[]> }[] = [
    { name: 'weibo', fn: fetchWeibo },
    { name: 'baidu', fn: fetchBaidu },
    { name: 'toutiao', fn: fetchToutiao },
    { name: 'douyin', fn: fetchDouyin },
  ];

  const settled = await Promise.all(
    sources.map(async (s) => {
      try {
        return { name: s.name, items: await s.fn() };
      } catch {
        return { name: s.name, items: [] as HotItemRaw[] };
      }
    }),
  );

  const perSource: Record<string, number> = {};
  const seen = new Set<string>();
  const items: HotItemRaw[] = [];
  for (const s of settled) {
    perSource[s.name] = s.items.length;
    for (const it of s.items) {
      const key = `${it.platform}|${it.title}`;
      if (seen.has(key)) continue;
      seen.add(key);
      items.push(it);
    }
  }
  return { items, perSource };
}
