import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createServiceClient } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

const importSchema = z.object({
  topic_id: z.string(),
  platform: z.string().optional().nullable(),
  url: z.string().optional().nullable(),
  title: z.string().optional().nullable(),
  author_name: z.string().optional().nullable(),
  follower_count: z.number().int().min(0).default(0),
  like_count: z.number().int().min(0).default(0),
  comment_count: z.number().int().min(0).default(0),
  share_count: z.number().int().min(0).default(0),
  transcript: z.string().optional().nullable(),
  published_at: z.string().optional().nullable(), // YYYY-MM-DD
});

// POST /api/videos/import —— 手动导入爆款视频
export async function POST(req: Request) {
  try {
    const parsed = importSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: '参数不合法', detail: parsed.error.flatten() }, { status: 400 });
    }
    const d = parsed.data;
    const db = createServiceClient();
    const { data, error } = await db
      .from('topic_videos')
      .insert({
        topic_id: d.topic_id,
        platform: d.platform ?? null,
        url: d.url ?? null,
        title: d.title ?? null,
        author_name: d.author_name ?? null,
        follower_count: d.follower_count,
        like_count: d.like_count,
        comment_count: d.comment_count,
        share_count: d.share_count,
        transcript: d.transcript ?? null,
        published_at: d.published_at || null,
        source: 'manual',
      })
      .select('*')
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ video: data });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
