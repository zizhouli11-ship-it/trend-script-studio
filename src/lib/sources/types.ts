/** 统一的原始热搜条目 */
export interface HotItemRaw {
  platform: string; // weibo / baidu / douyin / toutiao
  title: string;
  url: string;
  raw_heat: string;
}

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';

/** 带超时与 UA 的 fetch JSON；任何异常都向上抛由各 source 兜底 */
export async function fetchJSON(url: string, extraHeaders: Record<string, string> = {}): Promise<unknown> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': UA, Accept: 'application/json, text/plain, */*', ...extraHeaders },
      signal: ctrl.signal,
      cache: 'no-store',
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}
