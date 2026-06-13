'use client';

import { useState } from 'react';
import type { Product } from '@/lib/types';

export function ProductModal({
  initial,
  onClose,
  onSaved,
  onDeleted,
}: {
  initial?: Product | null;
  onClose: () => void;
  onSaved: (p: Product) => void;
  onDeleted?: (id: string) => void;
}) {
  const editing = !!initial;
  const [name, setName] = useState(initial?.name ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [sellingPoints, setSellingPoints] = useState((initial?.selling_points ?? []).join('\n'));
  const [audience, setAudience] = useState(initial?.target_audience ?? '');
  const [price, setPrice] = useState(initial?.price_info ?? '');
  const [tone, setTone] = useState(initial?.tone ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    if (!name.trim()) {
      setError('产品名必填');
      return;
    }
    setBusy(true);
    setError(null);
    const payload = {
      ...(editing ? { id: initial!.id } : {}),
      name: name.trim(),
      description: description.trim() || null,
      selling_points: sellingPoints.split('\n').map((s) => s.trim()).filter(Boolean),
      target_audience: audience.trim() || null,
      price_info: price.trim() || null,
      tone: tone.trim() || null,
    };
    try {
      const res = await fetch('/api/products', {
        method: editing ? 'PUT' : 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(typeof data.error === 'string' ? data.error : '保存失败');
        return;
      }
      onSaved(data.product);
    } catch {
      setError('网络错误');
    } finally {
      setBusy(false);
    }
  }

  async function del() {
    if (!editing) return;
    if (!confirm(`删除产品「${initial!.name}」？`)) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/products?id=${initial!.id}`, { method: 'DELETE' });
      if (res.ok) onDeleted?.(initial!.id);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-ink/40" />
      <div className="relative z-10 w-full max-w-md border border-line bg-paper p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <h3 className="mb-5 border-b border-ink pb-3 text-lg font-semibold">{editing ? '编辑产品' : '新建产品'}</h3>
        <div className="space-y-3.5">
          <L label="产品名 *">
            <input value={name} onChange={(e) => setName(e.target.value)} className={inputCls} placeholder="如：XX 控油洗发水" />
          </L>
          <L label="一句话描述">
            <input value={description} onChange={(e) => setDescription(e.target.value)} className={inputCls} />
          </L>
          <L label="卖点（每行一个）">
            <textarea value={sellingPoints} onChange={(e) => setSellingPoints(e.target.value)} rows={3} className={`${inputCls} resize-y`} placeholder={'控油72小时\n无硅油\n清凉不刺激'} />
          </L>
          <div className="grid grid-cols-2 gap-3">
            <L label="目标人群">
              <input value={audience} onChange={(e) => setAudience(e.target.value)} className={inputCls} placeholder="油头打工人" />
            </L>
            <L label="价格信息">
              <input value={price} onChange={(e) => setPrice(e.target.value)} className={inputCls} placeholder="¥39.9 / 瓶" />
            </L>
          </div>
          <L label="期望调性">
            <input value={tone} onChange={(e) => setTone(e.target.value)} className={inputCls} placeholder="专业 / 亲和 / 搞笑 / 高级感" />
          </L>
          {error && <p className="text-sm text-accent">{error}</p>}
        </div>

        <div className="mt-6 flex items-center justify-between">
          {editing && onDeleted ? (
            <button onClick={del} disabled={busy} className="text-sm text-accent hover:underline">删除</button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <button onClick={onClose} className="border border-line px-4 py-2 text-sm text-soft transition hover:border-ink hover:text-ink">取消</button>
            <button onClick={save} disabled={busy} className="bg-ink px-4 py-2 text-sm font-medium text-paper transition hover:bg-accent disabled:opacity-60">
              {busy ? '保存中…' : '保存'}
            </button>
          </div>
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
