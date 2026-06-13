'use client';

import { useState } from 'react';
import { ScriptResult } from '@/components/ScriptResult';
import type { ScriptListItem } from '@/lib/data';

export function ScriptLibraryClient({ initial }: { initial: ScriptListItem[] }) {
  const [scripts, setScripts] = useState(initial);
  const [openId, setOpenId] = useState<string | null>(null);

  async function del(id: string) {
    if (!confirm('删除这条脚本？')) return;
    const res = await fetch(`/api/scripts/${id}`, { method: 'DELETE' });
    if (res.ok) setScripts((prev) => prev.filter((s) => s.id !== id));
  }

  if (scripts.length === 0) {
    return (
      <div className="border border-dashed border-line py-24 text-center">
        <p className="font-display text-sm italic text-soft">脚本库还是空的——去生成页存一条吧</p>
      </div>
    );
  }

  return (
    <ul className="border-t border-line">
      {scripts.map((s) => {
        const open = openId === s.id;
        const rel = s.mode === 'custom' ? s.product_name : s.topic_title;
        return (
          <li key={s.id} className="border-b border-line">
            <div className="flex items-start gap-4 py-5">
              <span
                className={`font-display mt-0.5 shrink-0 px-2.5 py-0.5 text-[12px] font-semibold italic ${
                  s.mode === 'imitate' ? 'bg-accent text-paper' : 'border border-ink text-ink'
                }`}
              >
                {s.mode === 'imitate' ? '仿写' : '定制'}
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="text-pretty text-[17px] font-semibold leading-snug">{s.title}</h3>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 font-display text-[12px] italic text-soft">
                  <span>{s.platform === 'xiaohongshu' ? '小红书' : '抖音'} · {s.duration_sec}s</span>
                  {rel && <span>关联：{rel}</span>}
                  <span>{(s.created_at ?? '').slice(0, 10)}</span>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <button
                  onClick={() => setOpenId(open ? null : s.id)}
                  className="border border-line px-3 py-1 text-xs text-soft transition hover:border-ink hover:text-ink"
                >
                  {open ? '收起' : '展开'}
                </button>
                <button onClick={() => del(s.id)} className="text-xs text-accent transition hover:underline">
                  删除
                </button>
              </div>
            </div>
            {open && (
              <div className="pb-6">
                <ScriptResult script={s.content} analysis={s.analysis} />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
