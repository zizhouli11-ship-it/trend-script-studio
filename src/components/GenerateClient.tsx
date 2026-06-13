'use client';

import { useState } from 'react';
import { ScriptResult } from '@/components/ScriptResult';
import { ProductModal } from '@/components/ProductModal';
import type { ScriptContent, ScriptAnalysis, Product } from '@/lib/types';

type Mode = 'imitate' | 'custom';
type Platform = 'douyin' | 'xiaohongshu';

export interface TopicOption {
  id: string;
  title: string;
}

interface GenResult {
  analysis?: ScriptAnalysis | null;
  script: ScriptContent;
}

export function GenerateClient({
  initialMode = 'imitate',
  initialTranscript = '',
  videoId,
  products: productsInit = [],
  topics = [],
  initialTopicId,
}: {
  initialMode?: Mode;
  initialTranscript?: string;
  topicId?: string;
  videoId?: string;
  products?: Product[];
  topics?: TopicOption[];
  initialTopicId?: string;
}) {
  const [mode, setMode] = useState<Mode>(initialMode);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<GenResult | null>(null);

  // 仿写表单
  const [transcript, setTranscript] = useState(initialTranscript);
  const [platform, setPlatform] = useState<Platform>('douyin');
  const [durationSec, setDurationSec] = useState(60);
  const [newTopic, setNewTopic] = useState('');

  // 定制表单
  const [products, setProducts] = useState<Product[]>(productsInit);
  const [productId, setProductId] = useState<string>(productsInit[0]?.id ?? '');
  const [topicId, setTopicId] = useState<string>(initialTopicId ?? topics[0]?.id ?? '');
  const [cPlatform, setCPlatform] = useState<Platform>('douyin');
  const [cDuration, setCDuration] = useState(60);
  const [tone, setTone] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // 保存到脚本库
  const [saving, setSaving] = useState(false);
  const [savedId, setSavedId] = useState<string | null>(null);

  const selectedProduct = products.find((p) => p.id === productId) ?? null;

  async function saveToLibrary() {
    if (!result) return;
    setSaving(true);
    try {
      const res = await fetch('/api/scripts', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          mode,
          platform: mode === 'imitate' ? platform : cPlatform,
          duration_sec: mode === 'imitate' ? durationSec : cDuration,
          title: result.script.title,
          content: result.script,
          analysis: result.analysis ?? null,
          source_video_id: mode === 'imitate' ? videoId ?? null : null,
          product_id: mode === 'custom' ? productId || null : null,
          topic_id: mode === 'custom' ? topicId || null : initialTopicId ?? null,
        }),
      });
      const data = await res.json();
      if (res.ok) setSavedId(data.script.id);
    } finally {
      setSaving(false);
    }
  }

  async function runImitate() {
    if (!transcript.trim()) return setError('请先粘贴一段爆款文案');
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/generate/imitate', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          transcript: transcript.trim(),
          video_id: videoId,
          platform,
          duration_sec: durationSec,
          new_topic: newTopic.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) return setError(data.error ?? '生成失败');
      setSavedId(null);
      setResult(data);
    } catch {
      setError('网络错误');
    } finally {
      setLoading(false);
    }
  }

  async function runCustom() {
    if (!productId) return setError('请先选择或新建一个产品');
    if (!topicId) return setError('请选择一个选题');
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/generate/custom', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          product_id: productId,
          topic_id: topicId,
          platform: cPlatform,
          duration_sec: cDuration,
          tone: tone.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) return setError(data.error ?? '生成失败');
      setSavedId(null);
      setResult({ script: data.script });
    } catch {
      setError('网络错误');
    } finally {
      setLoading(false);
    }
  }

  const rerun = mode === 'imitate' ? runImitate : runCustom;

  return (
    <div>
      {/* Tab */}
      <div className="mb-6 inline-flex border border-ink text-sm">
        <TabBtn active={mode === 'imitate'} onClick={() => setMode('imitate')}>仿写模式</TabBtn>
        <TabBtn active={mode === 'custom'} onClick={() => setMode('custom')}>定制模式</TabBtn>
      </div>

      <div className="grid gap-8 md:grid-cols-[360px_1fr]">
        {/* 左：输入区 */}
        <div className="space-y-4">
          {mode === 'imitate' ? (
            <div className="space-y-4 border border-line bg-white p-5">
              <Field label="爆款文案">
                <textarea value={transcript} onChange={(e) => setTranscript(e.target.value)} rows={8}
                  placeholder="粘贴一段爆款视频的口播稿 / 文案…" className={`${inputCls} resize-y`} />
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="目标平台">
                  <Segmented options={[{ v: 'douyin', label: '抖音' }, { v: 'xiaohongshu', label: '小红书' }]} value={platform} onChange={(v) => setPlatform(v as Platform)} />
                </Field>
                <Field label="时长">
                  <Segmented options={[{ v: '30', label: '30s' }, { v: '60', label: '60s' }, { v: '90', label: '90s' }]} value={String(durationSec)} onChange={(v) => setDurationSec(Number(v))} />
                </Field>
              </div>
              <Field label="新主题方向（可选）">
                <input value={newTopic} onChange={(e) => setNewTopic(e.target.value)}
                  placeholder="留空＝保留原主题，仅换内容；填写＝换题保结构" className={inputCls} />
              </Field>
              <button onClick={runImitate} disabled={loading} className={btnPrimary}>
                {loading ? '拆解并仿写中…' : '拆解并仿写'}
              </button>
              {error && <p className="text-sm text-accent">{error}</p>}
            </div>
          ) : (
            <div className="space-y-4 border border-line bg-white p-5">
              <Field label="产品">
                <div className="flex gap-2">
                  <select value={productId} onChange={(e) => setProductId(e.target.value)} className={`${inputCls} flex-1`}>
                    {products.length === 0 && <option value="">（暂无产品，先新建）</option>}
                    {products.map((p) => (<option key={p.id} value={p.id}>{p.name}</option>))}
                  </select>
                  <button onClick={() => { setEditingProduct(null); setModalOpen(true); }} className={btnGhost}>新建</button>
                  {selectedProduct && (
                    <button onClick={() => { setEditingProduct(selectedProduct); setModalOpen(true); }} className={btnGhost}>编辑</button>
                  )}
                </div>
              </Field>
              <Field label="选题">
                <select value={topicId} onChange={(e) => setTopicId(e.target.value)} className={inputCls}>
                  {topics.length === 0 && <option value="">（暂无选题）</option>}
                  {topics.map((t) => (<option key={t.id} value={t.id}>{t.title}</option>))}
                </select>
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="目标平台">
                  <Segmented options={[{ v: 'douyin', label: '抖音' }, { v: 'xiaohongshu', label: '小红书' }]} value={cPlatform} onChange={(v) => setCPlatform(v as Platform)} />
                </Field>
                <Field label="时长">
                  <Segmented options={[{ v: '30', label: '30s' }, { v: '60', label: '60s' }, { v: '90', label: '90s' }]} value={String(cDuration)} onChange={(v) => setCDuration(Number(v))} />
                </Field>
              </div>
              <Field label="调性（可选，覆盖产品默认）">
                <input value={tone} onChange={(e) => setTone(e.target.value)} placeholder="专业 / 亲和 / 搞笑 / 高级感" className={inputCls} />
              </Field>
              <button onClick={runCustom} disabled={loading} className={btnPrimary}>
                {loading ? '生成脚本中…' : '生成脚本'}
              </button>
              {error && <p className="text-sm text-accent">{error}</p>}
            </div>
          )}
        </div>

        {/* 右：结果区 */}
        <div>
          {loading ? (
            <ResultSkeleton />
          ) : result ? (
            <ScriptResult script={result.script} analysis={result.analysis}
              actions={<>
                <button onClick={saveToLibrary} disabled={saving || !!savedId}
                  className="bg-ink px-3.5 py-1.5 text-sm font-medium text-paper transition hover:bg-accent disabled:opacity-60">
                  {savedId ? '已保存 ✓' : saving ? '保存中…' : '保存到脚本库'}
                </button>
                <button onClick={rerun} className="border border-ink px-3.5 py-1.5 text-sm text-ink transition hover:bg-ink hover:text-paper">重新生成</button>
              </>} />
          ) : (
            <div className="flex items-center justify-center border border-dashed border-line py-24 text-center">
              <span className="font-display text-sm italic text-soft">结果将显示在这里</span>
            </div>
          )}
        </div>
      </div>

      {modalOpen && (
        <ProductModal
          initial={editingProduct}
          onClose={() => setModalOpen(false)}
          onSaved={(p) => {
            setProducts((prev) => {
              const exists = prev.some((x) => x.id === p.id);
              return exists ? prev.map((x) => (x.id === p.id ? p : x)) : [p, ...prev];
            });
            setProductId(p.id);
            setModalOpen(false);
          }}
          onDeleted={(id) => {
            setProducts((prev) => prev.filter((x) => x.id !== id));
            setProductId((cur) => (cur === id ? '' : cur));
            setModalOpen(false);
          }}
        />
      )}
    </div>
  );
}

const inputCls = 'w-full border border-line bg-white p-2.5 text-sm text-ink outline-none transition focus:border-ink';
const btnPrimary = 'w-full bg-accent py-2.5 text-sm font-medium text-paper transition hover:bg-accent-deep disabled:opacity-60';
const btnGhost = 'shrink-0 border border-line px-3 text-sm text-soft transition hover:border-ink hover:text-ink';

function TabBtn({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick}
      className={`px-5 py-2 font-medium transition ${active ? 'bg-ink text-paper' : 'text-soft hover:text-ink'}`}>
      {children}
    </button>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="font-display mb-1.5 block text-xs uppercase tracking-wider text-soft">{label}</span>
      {children}
    </label>
  );
}

function Segmented({ options, value, onChange }: { options: { v: string; label: string }[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="inline-flex w-full border border-line">
      {options.map((o, i) => (
        <button key={o.v} onClick={() => onChange(o.v)}
          className={`flex-1 py-1.5 text-sm transition ${i > 0 ? 'border-l border-line' : ''} ${value === o.v ? 'bg-ink text-paper' : 'text-soft hover:text-ink'}`}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

function ResultSkeleton() {
  return (
    <div className="animate-pulse space-y-4">
      <div className="h-24 border border-line bg-line/30" />
      <div className="h-64 border border-line bg-line/30" />
    </div>
  );
}
