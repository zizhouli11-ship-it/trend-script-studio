/**
 * 领域类型，对应 supabase/migrations/0001_init.sql 的表结构，
 * 以及开发文档 §7.3 的脚本统一输出结构。
 */

export type Platform = 'weibo' | 'baidu' | 'douyin' | 'toutiao' | 'xiaohongshu';
export type ScriptMode = 'imitate' | 'custom';

export interface Topic {
  id: string;
  date: string; // YYYY-MM-DD
  rank: number;
  title: string;
  angle: string | null;
  summary: string | null;
  category: string | null;
  heat_score: number;
  source_platforms: string[] | null;
  suitable_forms: string[] | null;
  status: string;
  created_at: string;
}

export interface HotItem {
  id: string;
  topic_id: string | null;
  platform: string;
  title: string;
  url: string | null;
  raw_heat: string | null;
  fetched_at: string;
}

export interface TopicVideo {
  id: string;
  topic_id: string;
  platform: string | null;
  url: string | null;
  title: string | null;
  author_name: string | null;
  follower_count: number;
  like_count: number;
  comment_count: number;
  share_count: number;
  transcript: string | null;
  is_breakout: boolean; // 生成列：like_count > follower_count
  published_at: string | null;
  source: string;
  created_at: string;
}

export interface Product {
  id: string;
  name: string;
  description: string | null;
  selling_points: string[] | null;
  target_audience: string | null;
  price_info: string | null;
  tone: string | null;
  created_at: string;
}

/** §7.3 脚本统一输出结构 —— 存入 scripts.content */
export interface ScriptScene {
  no: number;
  duration_sec: number;
  shot: string; // 画面/景别建议
  line: string; // 台词/口播
  note: string; // 字幕/音效提示
}

export interface ScriptContent {
  title: string;
  alt_titles: string[];
  hook: string;
  scenes: ScriptScene[];
  cta: string;
  hashtags: string[];
}

/** §7.2 仿写模式的爆款拆解结果 —— 存入 scripts.analysis */
export interface ScriptAnalysis {
  hook: string; // 前 3 秒钩子原文
  hook_type: string; // 悬念/冲突/利益/反常识
  structure: { segment: string; function: string }[];
  emotion_curve: string;
  golden_lines: string[];
  cta: string;
}

export interface Script {
  id: string;
  mode: ScriptMode;
  topic_id: string | null;
  source_video_id: string | null;
  product_id: string | null;
  platform: string;
  duration_sec: number;
  title: string | null;
  content: ScriptContent;
  analysis: ScriptAnalysis | null;
  created_at: string;
}
