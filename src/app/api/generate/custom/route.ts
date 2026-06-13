import { NextResponse } from 'next/server';
import { z } from 'zod';
import { generateJSON } from '@/lib/llm';
import { customPrompt } from '@/lib/prompts';
import { scriptContentSchema } from '@/lib/schemas';
import { getProductById, getTopicById } from '@/lib/data';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const bodySchema = z.object({
  product_id: z.string(),
  topic_id: z.string(),
  platform: z.enum(['douyin', 'xiaohongshu']).default('douyin'),
  duration_sec: z.number().int().positive().default(60),
  tone: z.string().optional(),
});

// POST /api/generate/custom —— {product_id, topic_id, platform, duration_sec, tone?} → {script}
export async function POST(req: Request) {
  try {
    const parsed = bodySchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: '参数不合法', detail: parsed.error.flatten() }, { status: 400 });
    }
    const { product_id, topic_id, platform, duration_sec, tone } = parsed.data;

    const [product, topic] = await Promise.all([getProductById(product_id), getTopicById(topic_id)]);
    if (!product) return NextResponse.json({ error: '产品不存在' }, { status: 404 });
    if (!topic) return NextResponse.json({ error: '选题不存在' }, { status: 404 });

    const { system, user } = customPrompt({
      product,
      topicTitle: topic.title,
      topicAngle: topic.angle,
      topicSummary: topic.summary,
      platform,
      durationSec: duration_sec,
      tone: tone ?? product.tone ?? undefined,
    });
    const script = await generateJSON({ system, user, schema: scriptContentSchema, maxTokens: 4096 });

    return NextResponse.json({ script });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
