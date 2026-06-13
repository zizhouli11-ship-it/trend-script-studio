import { NextResponse } from 'next/server';
import { z } from 'zod';
import { generateJSON } from '@/lib/llm';
import { imitatePrompt } from '@/lib/prompts';
import { imitateResultSchema } from '@/lib/schemas';
import { getVideoById } from '@/lib/data';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const bodySchema = z.object({
  transcript: z.string().optional(),
  video_id: z.string().optional(),
  platform: z.enum(['douyin', 'xiaohongshu']).default('douyin'),
  duration_sec: z.number().int().positive().default(60),
  new_topic: z.string().optional(),
});

// POST /api/generate/imitate —— {transcript 或 video_id, platform, duration_sec, new_topic?} → {analysis, script}
export async function POST(req: Request) {
  try {
    const parsed = bodySchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: '参数不合法', detail: parsed.error.flatten() }, { status: 400 });
    }
    const { transcript, video_id, platform, duration_sec, new_topic } = parsed.data;

    let text = transcript?.trim();
    if (!text && video_id) {
      const v = await getVideoById(video_id);
      text = v?.transcript?.trim() ?? undefined;
    }
    if (!text) {
      return NextResponse.json({ error: '缺少可仿写的文案（transcript 或带文案的 video_id）' }, { status: 400 });
    }

    const { system, user } = imitatePrompt({ transcript: text, platform, durationSec: duration_sec, newTopic: new_topic });
    const result = await generateJSON({ system, user, schema: imitateResultSchema, maxTokens: 4096 });

    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
