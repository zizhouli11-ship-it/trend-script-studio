import { NextResponse } from 'next/server';
import { getTopicDetail } from '@/lib/data';

export const dynamic = 'force-dynamic';

// GET /api/topics/[id] —— 详情，join hot_items 与 topic_videos
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  try {
    const detail = await getTopicDetail(params.id);
    if (!detail) return NextResponse.json({ error: 'not found' }, { status: 404 });
    return NextResponse.json(detail);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
