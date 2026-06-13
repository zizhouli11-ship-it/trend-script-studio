import { fetchJSON, type HotItemRaw } from './types';

/** 今日头条热榜 */
export async function fetchToutiao(): Promise<HotItemRaw[]> {
  try {
    const json = (await fetchJSON('https://www.toutiao.com/hot-event/hot-board/?origin=toutiao_pc', {
      Referer: 'https://www.toutiao.com/',
    })) as { data?: { Title?: string; HotValue?: string; Url?: string }[] };
    const list = json?.data ?? [];
    return list
      .map((x) => ({
        platform: 'toutiao',
        title: (x.Title || '').trim(),
        url: x.Url || `https://so.toutiao.com/search?keyword=${encodeURIComponent(x.Title || '')}`,
        raw_heat: x.HotValue ? `热度 ${x.HotValue}` : '',
      }))
      .filter((x) => x.title);
  } catch {
    return [];
  }
}
