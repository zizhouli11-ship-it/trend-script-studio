import { NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase';
import { fetchAllSources } from '@/lib/sources';
import { generateJSON } from '@/lib/llm';
import { dailyTopicsPrompt } from '@/lib/prompts';
import { dailyTopicsSchema } from '@/lib/schemas';

export const dynamic = 'force-dynamic';
export const maxDuration = 60; // Vercel Hobby 上限 60s

/** 北京时区当天日期 YYYY-MM-DD */
function beijingDate(): string {
  return new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10);
}

// POST /api/pipeline/daily —— 每日管线（§8），也是 Cron 目标
export async function POST(req: Request) {
  // Cron 携带 Authorization: Bearer <CRON_SECRET>；手动触发无 header 时放行
  const auth = req.headers.get('authorization');
  if (process.env.CRON_SECRET && auth && auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  try {
    // 1. 抓取
    const { items, perSource } = await fetchAllSources();
    if (items.length === 0) {
      return NextResponse.json(
        { error: '全部公开热榜源暂不可用，请稍后重试或走手动导入', perSource },
        { status: 502 },
      );
    }

    // 2. LLM 加工成 10 个选题
    const { system, user } = dailyTopicsPrompt(items);
    const topicsRaw = (await generateJSON({ system, user, schema: dailyTopicsSchema, maxTokens: 4096 })).slice(0, 10);

    const db = createServiceClient();
    const date = beijingDate();

    // 3. 幂等：先删当日 hot_items（引用当日选题的）再删当日 topics
    const { data: existing } = await db.from('topics').select('id').eq('date', date);
    const existingIds = (existing ?? []).map((r: { id: string }) => r.id);
    if (existingIds.length) {
      await db.from('hot_items').delete().in('topic_id', existingIds);
      await db.from('topics').delete().eq('date', date);
    }

    // 4. 写入 topics（rank 按顺序）
    const topicRows = topicsRaw.map((t, i) => ({
      date,
      rank: i + 1,
      title: t.title,
      angle: t.angle || null,
      summary: t.summary || null,
      category: t.category || null,
      heat_score: Math.round(t.heat_score ?? 50),
      source_platforms: Array.from(
        new Set((t.source_indexes ?? []).map((idx) => items[idx]?.platform).filter(Boolean)),
      ),
      suitable_forms: t.suitable_forms ?? [],
    }));
    const { data: inserted, error: tErr } = await db.from('topics').insert(topicRows).select('id');
    if (tErr || !inserted) {
      return NextResponse.json({ error: '写入选题失败：' + tErr?.message }, { status: 500 });
    }

    // 5. 按 source_indexes 回填 hot_items（仅插入被引用的来源条目，去重）
    const hotRows: { topic_id: string; platform: string; title: string; url: string; raw_heat: string }[] = [];
    topicsRaw.forEach((t, i) => {
      const topicId = (inserted[i] as { id: string }).id;
      const seen = new Set<string>();
      for (const idx of t.source_indexes ?? []) {
        const it = items[idx];
        if (!it || seen.has(it.title)) continue;
        seen.add(it.title);
        hotRows.push({ topic_id: topicId, platform: it.platform, title: it.title, url: it.url, raw_heat: it.raw_heat });
      }
    });
    if (hotRows.length) await db.from('hot_items').insert(hotRows);

    return NextResponse.json({
      ok: true,
      date,
      topics: inserted.length,
      hot_items: hotRows.length,
      fetched: items.length,
      perSource,
    });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
