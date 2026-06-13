-- 0001_init.sql · 爆款选题 + 脚本生成工具 初始 schema
-- 设计依据：开发文档 §4。字段按最终形态留全，MVP 用公开热榜 + 手动数据填充。

-- gen_random_uuid() 依赖 pgcrypto（Supabase 默认已启用，这里保险起见显式声明）
create extension if not exists pgcrypto;

-- 每日选题
create table if not exists topics (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  rank int not null,                      -- 当日榜单名次 1-10
  title text not null,                    -- 选题标题，如「领导画饼怎么接：办公室嘴替系列」
  angle text,                             -- 推荐切入角度（LLM 生成）
  summary text,                           -- 选题说明
  category text,                          -- 职场/情感/美妆/数码/剧情/知识...
  heat_score int default 0,               -- 综合热度 0-100
  source_platforms text[],                -- ['weibo','douyin','baidu']
  suitable_forms text[],                  -- ['口播','剧情','vlog','图文']
  status text default 'active',
  created_at timestamptz default now(),
  unique(date, rank)
);

-- 选题来源的原始热搜条目
create table if not exists hot_items (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid references topics(id) on delete set null,
  platform text not null,                 -- weibo / baidu / douyin / toutiao
  title text not null,
  url text,
  raw_heat text,                          -- 平台原始热度值（字符串原样存）
  fetched_at timestamptz default now()
);

-- 关联爆款视频（MVP 手动导入，Phase 2 自动）
create table if not exists topic_videos (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid references topics(id) on delete cascade,
  platform text,                          -- douyin / xiaohongshu
  url text,
  title text,
  author_name text,
  follower_count int default 0,
  like_count int default 0,
  comment_count int default 0,
  share_count int default 0,
  transcript text,                        -- 文案/口播稿，仿写的原料
  is_breakout boolean generated always as
    (follower_count > 0 and like_count > follower_count) stored,
  published_at date,
  source text default 'manual',           -- manual / api
  created_at timestamptz default now()
);

-- 产品库（定制模式用）
create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  selling_points text[],
  target_audience text,
  price_info text,
  tone text,                              -- 期望调性：专业/亲和/搞笑/高级感
  created_at timestamptz default now()
);

-- 生成的脚本
create table if not exists scripts (
  id uuid primary key default gen_random_uuid(),
  mode text not null,                     -- 'imitate' | 'custom'
  topic_id uuid references topics(id),
  source_video_id uuid references topic_videos(id),
  product_id uuid references products(id),
  platform text default 'douyin',
  duration_sec int default 60,
  title text,
  content jsonb not null,                 -- 结构化脚本，见 §7.3
  analysis jsonb,                         -- 仿写模式的爆款拆解结果
  created_at timestamptz default now()
);

-- 常用查询索引
create index if not exists idx_topics_date on topics(date);
create index if not exists idx_hot_items_topic on hot_items(topic_id);
create index if not exists idx_topic_videos_topic on topic_videos(topic_id);
create index if not exists idx_scripts_created on scripts(created_at desc);
