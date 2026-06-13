'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export function ImportVideoButton({ topicId }: { topicId: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="border border-ink px-3 py-1.5 text-xs text-ink transition hover:bg-ink hover:text-paper"
      >
        导入爆款视频
      </button>
      {open && <ImportModal topicId={topicId} onClose={() => setOpen(false)} />}
    </>
  );
}

function ImportModal({ topicId, onClose }: { topicId: string; onClose: () => void }) {
  const router = useRouter();
  const [f, setF] = useState({
    platform: 'douyin',
    url: '',
    title: '',
    author_name: '',
    follower_count: '',
    like_count: '',
    comment_count: '',
    share_count: '',
    transcript: '',
    published_at: '',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setF((p) => ({ ...p, [k]: e.target.value }));
  const num = (v: string) => (v.trim() === '' ? 0 : Math.max(0, Math.floor(Number(v) || 0)));

  async function submit() {
    if (!f.url.trim() && !f.title.trim() && !f.transcript.trim()) {
      setError('至少填一项：链接 / 标题 / 文案');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/videos/import', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          topic_id: topicId,
          platform: f.platform,
          url: f.url.trim() || null,
          title: f.title.trim() || null,
          author_name: f.author_name.trim() || null,
          follower_count: num(f.follower_count),
          like_count: num(f.like_count),
          comment_count: num(f.comment_count),
          share_count: num(f.share_count),
          transcript: f.transcript.trim() || null,
          published_at: f.published_at || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(typeof data.error === 'string' ? data.error : '导入失败');
        return;
      }
      onClose();
      router.refresh();
    } catch {
      setError('网络错误');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-ink/40" />
      <div className="relative z-10 max-h-[88vh] w-full max-w-lg overflow-y-auto border border-line bg-paper p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <h3 className="mb-1 border-b border-ink pb-3 text-lg font-semibold">导入爆款视频</h3>
        <p className="font-display mb-4 mt-2 text-xs italic text-soft">点赞数 &gt; 粉丝数会自动标记为「黑马」</p>
        <div className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <L label="平台">
              <select value={f.platform} onChange={set('platform')} className={inputCls}>
                <option value="douyin">抖音</option>
                <option value="xiaohongshu">小红书</option>
              </select>
            </L>
            <L label="发布日期">
              <input type="date" value={f.published_at} onChange={set('published_at')} className={inputCls} />
            </L>
          </div>
          <L label="视频链接">
            <input value={f.url} onChange={set('url')} className={inputCls} placeholder="https://..." />
          </L>
          <L label="标题">
            <input value={f.title} onChange={set('title')} className={inputCls} />
          </L>
          <L label="作者名">
            <input value={f.author_name} onChange={set('author_name')} className={inputCls} />
          </L>
          <div className="grid grid-cols-2 gap-3">
            <L label="粉丝数"><input inputMode="numeric" value={f.follower_count} onChange={set('follower_count')} className={inputCls} placeholder="0" /></L>
            <L label="点赞数"><input inputMode="numeric" value={f.like_count} onChange={set('like_count')} className={inputCls} placeholder="0" /></L>
            <L label="评论数"><input inputMode="numeric" value={f.comment_count} onChange={set('comment_count')} className={inputCls} placeholder="0" /></L>
            <L label="分享数"><input inputMode="numeric" value={f.share_count} onChange={set('share_count')} className={inputCls} placeholder="0" /></L>
          </div>
          <L label="文案 / 口播稿（仿写原料）">
            <textarea value={f.transcript} onChange={set('transcript')} rows={4} className={`${inputCls} resize-y`} placeholder="粘贴这条视频的文案，之后可一键仿写" />
          </L>
          {error && <p className="text-sm text-accent">{error}</p>}
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <button onClick={onClose} className="border border-line px-4 py-2 text-sm text-soft transition hover:border-ink hover:text-ink">取消</button>
          <button onClick={submit} disabled={busy} className="bg-ink px-4 py-2 text-sm font-medium text-paper transition hover:bg-accent disabled:opacity-60">
            {busy ? '导入中…' : '导入'}
          </button>
        </div>
      </div>
    </div>
  );
}

const inputCls = 'w-full border border-line bg-white p-2.5 text-sm text-ink outline-none transition focus:border-ink';

function L({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="font-display mb-1 block text-xs uppercase tracking-wider text-soft">{label}</span>
      {children}
    </label>
  );
}
