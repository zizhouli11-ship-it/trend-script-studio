import { fetchJSON, type HotItemRaw } from './types';

/** 微博热搜（最易，作为管线打通的锚点源） */
export async function fetchWeibo(): Promise<HotItemRaw[]> {
  try {
    const json = (await fetchJSON('https://weibo.com/ajax/side/hotSearch', {
      Referer: 'https://weibo.com/',
    })) as { data?: { realtime?: { word?: string; note?: string; num?: number }[] } };
    const list = json?.data?.realtime ?? [];
    return list
      .map((x) => {
        const title = (x.note || x.word || '').trim();
        return {
          platform: 'weibo',
          title,
          url: `https://s.weibo.com/weibo?q=${encodeURIComponent(title)}`,
          raw_heat: x.num ? `热度 ${x.num}` : '',
        };
      })
      .filter((x) => x.title);
  } catch {
    return [];
  }
}
