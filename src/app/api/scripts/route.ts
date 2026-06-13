import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createServiceClient } from '@/lib/supabase';
import { getScripts } from '@/lib/data';
import { scriptContentSchema, analysisSchema } from '@/lib/schemas';

export const dynamic = 'force-dynamic';

const saveSchema = z.object({
  mode: z.enum(['imitate', 'custom']),
  topic_id: z.string().nullable().optional(),
  source_video_id: z.string().nullable().optional(),
  product_id: z.string().nullable().optional(),
  platform: z.string().default('douyin'),
  duration_sec: z.number().int().positive().default(60),
  title: z.string().nullable().optional(),
  content: scriptContentSchema,
  analysis: analysisSchema.nullable().optional(),
});

// GET /api/scripts —— 脚本库列表
export async function GET() {
  try {
    return NextResponse.json({ scripts: await getScripts() });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}

// POST /api/scripts —— 保存脚本
export async function POST(req: Request) {
  try {
    const parsed = saveSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: '参数不合法', detail: parsed.error.flatten() }, { status: 400 });
    }
    const d = parsed.data;
    const db = createServiceClient();
    const { data, error } = await db
      .from('scripts')
      .insert({
        mode: d.mode,
        topic_id: d.topic_id ?? null,
        source_video_id: d.source_video_id ?? null,
        product_id: d.product_id ?? null,
        platform: d.platform,
        duration_sec: d.duration_sec,
        title: d.title ?? d.content.title,
        content: d.content,
        analysis: d.analysis ?? null,
      })
      .select('id')
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ script: data });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
