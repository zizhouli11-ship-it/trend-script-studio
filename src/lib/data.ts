import { createServiceClient } from './supabase';
import type { Topic, HotItem, TopicVideo, Product, Script } from './types';

/** 首页榜单用：选题 + 关联视频数 + 是否含黑马 */
export interface TopicListItem extends Topic {
  video_count: number;
  has_breakout: boolean;
}

/** 详情页用：选题 + 来源热搜 + 关联视频 */
export interface TopicDetail {
  topic: Topic;
  hot_items: HotItem[];
  videos: TopicVideo[];
}

/** 库中最新有数据的日期（首页默认展示它） */
export async function getLatestTopicDate(): Promise<string | null> {
  const db = createServiceClient();
  const { data } = await db
    .from('topics')
    .select('date')
    .order('date', { ascending: false })
    .limit(1)
    .maybeSingle();
  return data?.date ?? null;
}

/** 某日榜单（按 rank 升序），聚合每条选题的视频数与是否含黑马 */
export async function getTopicsByDate(date: string): Promise<TopicListItem[]> {
  const db = createServiceClient();
  const { data: topics, error } = await db
    .from('topics')
    .select('*')
    .eq('date', date)
    .order('rank', { ascending: true });
  if (error) throw error;
  const list = (topics ?? []) as Topic[];
  if (list.length === 0) return [];

  const ids = list.map((t) => t.id);
  const { data: vids } = await db
    .from('topic_videos')
    .select('topic_id,is_breakout')
    .in('topic_id', ids);

  const countMap = new Map<string, number>();
  const breakoutMap = new Map<string, boolean>();
  for (const v of (vids ?? []) as { topic_id: string; is_breakout: boolean }[]) {
    countMap.set(v.topic_id, (countMap.get(v.topic_id) ?? 0) + 1);
    if (v.is_breakout) breakoutMap.set(v.topic_id, true);
  }

  return list.map((t) => ({
    ...t,
    video_count: countMap.get(t.id) ?? 0,
    has_breakout: breakoutMap.get(t.id) ?? false,
  }));
}

/** 单条选题（不 join） */
export async function getTopicById(id: string): Promise<Topic | null> {
  const db = createServiceClient();
  const { data } = await db.from('topics').select('*').eq('id', id).maybeSingle();
  return (data as Topic) ?? null;
}

/** 产品库列表（最近优先） */
export async function getProducts(): Promise<Product[]> {
  const db = createServiceClient();
  const { data } = await db.from('products').select('*').order('created_at', { ascending: false });
  return (data ?? []) as Product[];
}

/** 单个产品 */
export async function getProductById(id: string): Promise<Product | null> {
  const db = createServiceClient();
  const { data } = await db.from('products').select('*').eq('id', id).maybeSingle();
  return (data as Product) ?? null;
}

/** 脚本库列表项：脚本 + 关联选题标题 + 产品名 */
export interface ScriptListItem extends Script {
  topic_title: string | null;
  product_name: string | null;
}

export async function getScripts(): Promise<ScriptListItem[]> {
  const db = createServiceClient();
  const { data } = await db
    .from('scripts')
    .select('*, topics(title), products(name)')
    .order('created_at', { ascending: false });
  return ((data ?? []) as unknown[]).map((row) => {
    const r = row as Script & { topics?: { title: string } | null; products?: { name: string } | null };
    return {
      ...r,
      topic_title: r.topics?.title ?? null,
      product_name: r.products?.name ?? null,
    } as ScriptListItem;
  });
}

/** 按 id 取单条爆款视频（仿写模式预填 transcript 用） */
export async function getVideoById(id: string): Promise<TopicVideo | null> {
  const db = createServiceClient();
  const { data } = await db.from('topic_videos').select('*').eq('id', id).maybeSingle();
  return (data as TopicVideo) ?? null;
}

/** 选题详情：join 来源热搜与关联视频 */
export async function getTopicDetail(id: string): Promise<TopicDetail | null> {
  const db = createServiceClient();
  const { data: topic } = await db.from('topics').select('*').eq('id', id).maybeSingle();
  if (!topic) return null;

  const { data: hot } = await db
    .from('hot_items')
    .select('*')
    .eq('topic_id', id)
    .order('fetched_at', { ascending: true });
  const { data: videos } = await db
    .from('topic_videos')
    .select('*')
    .eq('topic_id', id)
    .order('like_count', { ascending: false });

  return {
    topic: topic as Topic,
    hot_items: (hot ?? []) as HotItem[],
    videos: (videos ?? []) as TopicVideo[],
  };
}
