/**
 * Seed 脚本：插入一天完整假数据，保证 UI 可立即开发。
 *
 * 用法：
 *   npm run seed                 # 落库到 .env.local 指向的 Supabase，日期默认今天
 *   npm run seed -- --date=2026-06-13
 *   npm run seed -- --dry-run    # 不连库，只校验数据形态与黑马判定（无凭证时也能跑）
 *
 * 幂等：同一天重复执行先删当日 topics + hot_items 再写入（参照文档 §8.4）。
 */
import { config } from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { seedTopics, type SeedTopic } from './seedData';

config({ path: '.env.local' });

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const dateArg = args.find((a) => a.startsWith('--date='))?.split('=')[1];
const seedDate = dateArg ?? new Date().toISOString().slice(0, 10);

function validate(topics: SeedTopic[]): string[] {
  const errors: string[] = [];
  if (topics.length !== 10) errors.push(`期望 10 个选题，实际 ${topics.length}`);
  const ranks = new Set<number>();
  let breakoutCount = 0;
  for (const t of topics) {
    if (ranks.has(t.rank)) errors.push(`rank 重复：${t.rank}`);
    ranks.add(t.rank);
    if (t.heat_score < 0 || t.heat_score > 100) errors.push(`${t.title} heat_score 越界：${t.heat_score}`);
    if (t.hot_items.length < 1) errors.push(`${t.title} 缺少来源热搜`);
    if (t.videos.length < 1) errors.push(`${t.title} 缺少关联视频`);
    for (const v of t.videos) {
      if (v.follower_count > 0 && v.like_count > v.follower_count) breakoutCount += 1;
    }
  }
  if (breakoutCount < 1) errors.push('至少需要 1 条黑马视频（点赞 > 粉丝）');
  return errors;
}

async function main() {
  const errors = validate(seedTopics);
  const totalHotItems = seedTopics.reduce((n, t) => n + t.hot_items.length, 0);
  const totalVideos = seedTopics.reduce((n, t) => n + t.videos.length, 0);
  const breakouts = seedTopics.flatMap((t) => t.videos).filter((v) => v.follower_count > 0 && v.like_count > v.follower_count);

  console.log(`Seed 日期：${seedDate}`);
  console.log(`选题 ${seedTopics.length} 条 / 来源热搜 ${totalHotItems} 条 / 视频 ${totalVideos} 条 / 黑马 ${breakouts.length} 条`);
  if (errors.length) {
    console.error('数据校验失败：');
    errors.forEach((e) => console.error('  - ' + e));
    process.exit(1);
  }
  console.log('数据校验通过 ✓');
  console.log('黑马：', breakouts.map((v) => `${v.author_name}(${v.like_count}赞/${v.follower_count}粉)`).join('、'));

  if (dryRun) {
    console.log('\n[dry-run] 未写库。去掉 --dry-run 即落库。');
    return;
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    console.error('\n缺少 NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY，无法落库。');
    console.error('请先在 .env.local 填入 Supabase 凭证，或用 --dry-run 仅校验。');
    process.exit(1);
  }
  const db = createClient(url, key, { auth: { persistSession: false } });

  // 幂等清理：先删当日 hot_items（topic 外键 on delete set null，不会级联），再删 topics（级联删 topic_videos）
  const { data: existing } = await db.from('topics').select('id').eq('date', seedDate);
  const existingIds = (existing ?? []).map((r: { id: string }) => r.id);
  if (existingIds.length) {
    await db.from('hot_items').delete().in('topic_id', existingIds);
    await db.from('topics').delete().eq('date', seedDate);
    console.log(`清理旧数据：${existingIds.length} 条选题`);
  }

  let insertedTopics = 0;
  let insertedHot = 0;
  let insertedVideos = 0;
  for (const t of seedTopics) {
    const { data: topicRow, error: tErr } = await db
      .from('topics')
      .insert({
        date: seedDate,
        rank: t.rank,
        title: t.title,
        angle: t.angle,
        summary: t.summary,
        category: t.category,
        heat_score: t.heat_score,
        source_platforms: t.source_platforms,
        suitable_forms: t.suitable_forms,
      })
      .select('id')
      .single();
    if (tErr || !topicRow) {
      console.error(`插入选题失败（rank ${t.rank}）：`, tErr?.message);
      process.exit(1);
    }
    insertedTopics += 1;
    const topicId = topicRow.id as string;

    if (t.hot_items.length) {
      const { error } = await db.from('hot_items').insert(
        t.hot_items.map((h) => ({ ...h, topic_id: topicId })),
      );
      if (error) { console.error('插入 hot_items 失败：', error.message); process.exit(1); }
      insertedHot += t.hot_items.length;
    }
    if (t.videos.length) {
      const { error } = await db.from('topic_videos').insert(
        t.videos.map((v) => ({ ...v, topic_id: topicId })),
      );
      if (error) { console.error('插入 topic_videos 失败：', error.message); process.exit(1); }
      insertedVideos += t.videos.length;
    }
  }

  console.log(`\n落库完成：选题 ${insertedTopics} / 热搜 ${insertedHot} / 视频 ${insertedVideos}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
