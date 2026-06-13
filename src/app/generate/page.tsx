import { getVideoById, getProducts, getLatestTopicDate, getTopicsByDate, getTopicById } from '@/lib/data';
import { GenerateClient, type TopicOption } from '@/components/GenerateClient';

export const dynamic = 'force-dynamic';

export default async function GeneratePage({
  searchParams,
}: {
  searchParams: { mode?: string; video?: string; topic?: string };
}) {
  const mode = searchParams.mode === 'custom' ? 'custom' : 'imitate';

  let initialTranscript = '';
  if (searchParams.video) {
    const v = await getVideoById(searchParams.video);
    initialTranscript = v?.transcript ?? '';
  }

  // 定制模式下拉数据：产品库 + 最近一天的选题（确保带上 query 指定的选题）
  const [products, latestDate] = await Promise.all([getProducts(), getLatestTopicDate()]);
  const latestTopics = latestDate ? await getTopicsByDate(latestDate) : [];
  const topicOptions: TopicOption[] = latestTopics.map((t) => ({ id: t.id, title: t.title }));

  const initialTopicId = searchParams.topic;
  if (initialTopicId && !topicOptions.some((t) => t.id === initialTopicId)) {
    const t = await getTopicById(initialTopicId);
    if (t) topicOptions.unshift({ id: t.id, title: t.title });
  }

  return (
    // breakout：脱离全局 3xl 窄栏，居中加宽到 1024，让左右两栏与分镜表有呼吸空间
    <div className="relative left-1/2 w-[min(1024px,100vw-3rem)] -translate-x-1/2">
      <div className="mb-8 border-b-2 border-ink pb-5">
        <h1 className="text-4xl font-semibold tracking-tight">脚本生成</h1>
        <p className="mt-2 text-sm text-soft">仿写爆款结构 · 结合产品定制带货脚本</p>
      </div>
      <GenerateClient
        initialMode={mode}
        initialTranscript={initialTranscript}
        videoId={searchParams.video}
        topicId={searchParams.topic}
        products={products}
        topics={topicOptions}
        initialTopicId={initialTopicId}
      />
    </div>
  );
}
