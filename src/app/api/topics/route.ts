import { NextResponse } from 'next/server';
import { getTopicsByDate, getLatestTopicDate } from '@/lib/data';

export const dynamic = 'force-dynamic';

// GET /api/topics?date=YYYY-MM-DD —— 当日榜单（含视频数与是否含黑马）
export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const date = url.searchParams.get('date') ?? (await getLatestTopicDate());
    if (!date) return NextResponse.json({ date: null, topics: [] });
    const topics = await getTopicsByDate(date);
    return NextResponse.json({ date, topics });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
