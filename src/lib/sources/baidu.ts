import { fetchJSON, type HotItemRaw } from './types';

/** 百度热搜榜 */
export async function fetchBaidu(): Promise<HotItemRaw[]> {
  try {
    const json = (await fetchJSON('https://top.baidu.com/api/board?platform=wise&tab=realtime', {
      Referer: 'https://top.baidu.com/board',
    })) as {
      data?: { cards?: { content?: { word?: string; query?: string; hotScore?: string | number; url?: string; rawUrl?: string }[] }[] };
    };
    const content = json?.data?.cards?.[0]?.content ?? [];
    return content
      .map((x) => {
        const title = (x.query || x.word || '').trim();
        return {
          platform: 'baidu',
          title,
          url: x.rawUrl || x.url || `https://www.baidu.com/s?wd=${encodeURIComponent(title)}`,
          raw_heat: x.hotScore ? `热度 ${x.hotScore}` : '',
        };
      })
      .filter((x) => x.title);
  } catch {
    return [];
  }
}
