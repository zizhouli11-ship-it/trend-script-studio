import { fetchJSON, type HotItemRaw } from './types';

/** 抖音热榜（反爬较强，作为 best-effort 源，失败不阻塞） */
export async function fetchDouyin(): Promise<HotItemRaw[]> {
  try {
    const json = (await fetchJSON('https://www.iesdouyin.com/web/api/v2/hotsearch/billboard/word/', {
      Referer: 'https://www.douyin.com/',
    })) as { word_list?: { word?: string; hot_value?: number }[] };
    const list = json?.word_list ?? [];
    return list
      .map((x) => ({
        platform: 'douyin',
        title: (x.word || '').trim(),
        url: `https://www.douyin.com/search/${encodeURIComponent(x.word || '')}`,
        raw_heat: x.hot_value ? `热度 ${x.hot_value}` : '',
      }))
      .filter((x) => x.title);
  } catch {
    return [];
  }
}
