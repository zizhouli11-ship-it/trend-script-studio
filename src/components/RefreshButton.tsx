'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export function RefreshButton({
  size = 'sm',
  label = '刷新今日选题',
}: {
  size?: 'sm' | 'lg';
  label?: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function run() {
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch('/api/pipeline/daily', { method: 'POST' });
      if (!res.ok) {
        if (res.status === 404) setMsg('每日管线将在 Step 8 接入');
        else setMsg(`生成失败（${res.status}）`);
        return;
      }
      router.refresh();
    } catch {
      setMsg('网络错误');
    } finally {
      setLoading(false);
    }
  }

  const base = size === 'lg' ? 'px-6 py-3 text-base' : 'px-4 py-1.5 text-sm';

  return (
    <div className="flex flex-col items-center gap-1.5">
      <button
        onClick={run}
        disabled={loading}
        className={`${base} bg-accent font-medium text-paper transition hover:bg-accent-deep disabled:opacity-60`}
      >
        {loading ? '生成中…' : label}
      </button>
      {msg && <span className="font-display text-xs italic text-soft">{msg}</span>}
    </div>
  );
}
