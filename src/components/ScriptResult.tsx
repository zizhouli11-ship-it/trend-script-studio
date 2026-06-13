'use client';

import { useState, type ReactNode } from 'react';
import type { ScriptContent, ScriptAnalysis } from '@/lib/types';

export function buildPlainText(s: ScriptContent): string {
  const lines: string[] = [];
  lines.push(`标题：${s.title}`);
  if (s.alt_titles?.length) lines.push(`备选：${s.alt_titles.join(' / ')}`);
  lines.push('');
  lines.push(`【钩子】${s.hook}`);
  lines.push('');
  s.scenes.forEach((sc) => {
    lines.push(`镜头${sc.no}（${sc.duration_sec}s）`);
    lines.push(`  画面：${sc.shot}`);
    lines.push(`  台词：${sc.line}`);
    if (sc.note) lines.push(`  备注：${sc.note}`);
  });
  lines.push('');
  lines.push(`【结尾】${s.cta}`);
  if (s.hashtags?.length) lines.push(s.hashtags.join(' '));
  return lines.join('\n');
}

export function ScriptResult({
  script,
  analysis,
  actions,
}: {
  script: ScriptContent;
  analysis?: ScriptAnalysis | null;
  actions?: ReactNode;
}) {
  const [copied, setCopied] = useState(false);
  async function copyAll() {
    try {
      await navigator.clipboard.writeText(buildPlainText(script));
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* ignore */
    }
  }
  const total = script.scenes.reduce((n, s) => n + (s.duration_sec || 0), 0);

  return (
    <div className="space-y-5">
      {analysis && <AnalysisCard analysis={analysis} />}

      {/* 脚本卡 */}
      <div className="border border-line bg-white p-5">
        <div className="mb-4 flex items-start justify-between gap-3 border-b border-line pb-3">
          <div className="min-w-0">
            <h3 className="text-[19px] font-semibold leading-snug text-ink">{script.title}</h3>
            {script.alt_titles?.length > 0 && (
              <p className="font-display mt-1 text-xs italic text-soft">备选：{script.alt_titles.join(' · ')}</p>
            )}
          </div>
          <span className="font-display shrink-0 border border-line px-2.5 py-0.5 text-xs italic text-soft">
            共 {total}s
          </span>
        </div>

        <p className="mb-4 border-l-2 border-accent pl-3.5 text-[15px] leading-relaxed text-ink">
          <span className="font-display mr-1 italic text-accent">钩子</span>
          {script.hook}
        </p>

        {/* 分镜表 */}
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-y border-ink text-left">
              <Th className="w-9">#</Th>
              <Th className="w-12">时长</Th>
              <Th>画面</Th>
              <Th>台词</Th>
              <Th>备注</Th>
            </tr>
          </thead>
          <tbody>
            {script.scenes.map((s) => (
              <tr key={s.no} className="border-b border-line align-top">
                <Td className="font-display tabular-nums text-soft">{s.no}</Td>
                <Td className="font-display tabular-nums text-soft">{s.duration_sec}s</Td>
                <Td className="text-soft">{s.shot}</Td>
                <Td className="text-ink">{s.line}</Td>
                <Td className="text-soft">{s.note}</Td>
              </tr>
            ))}
          </tbody>
        </table>

        <p className="mt-4 border-l-2 border-line pl-3.5 text-[15px] text-ink">
          <span className="font-display mr-1 italic text-soft">结尾 CTA</span>
          {script.cta}
        </p>

        {script.hashtags?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1">
            {script.hashtags.map((h, i) => (
              <span key={i} className="font-display text-xs italic text-accent">
                {h}
              </span>
            ))}
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-4">
          <button
            onClick={copyAll}
            className="border border-ink px-3.5 py-1.5 text-sm text-ink transition hover:bg-ink hover:text-paper"
          >
            {copied ? '已复制 ✓' : '复制全文'}
          </button>
          {actions}
        </div>
      </div>
    </div>
  );
}

function Th({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <th className={`font-display px-2 py-2 text-xs font-normal uppercase tracking-wider text-soft ${className}`}>{children}</th>;
}
function Td({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <td className={`px-2 py-2.5 ${className}`}>{children}</td>;
}

function AnalysisCard({ analysis }: { analysis: ScriptAnalysis }) {
  return (
    <div className="border border-line bg-accent/[0.04] p-5">
      <div className="mb-3 flex items-center gap-3">
        <span className="font-display bg-accent px-2.5 py-0.5 text-[12px] font-semibold italic text-paper">
          爆款拆解
        </span>
        <span className="font-display text-xs italic text-soft">钩子类型 · {analysis.hook_type}</span>
      </div>
      <p className="text-[15px] text-ink">
        <span className="font-medium">原钩子：</span>
        {analysis.hook}
      </p>
      <div className="mt-3">
        <p className="font-display text-xs uppercase tracking-wider text-soft">结构分段</p>
        <ol className="mt-1.5 space-y-1">
          {analysis.structure.map((s, i) => (
            <li key={i} className="text-[15px] text-ink">
              <span className="font-display italic text-soft">{i + 1}.</span> {s.segment}
              <span className="text-soft"> —— {s.function}</span>
            </li>
          ))}
        </ol>
      </div>
      <p className="mt-3 text-[15px] text-soft">
        <span className="font-medium text-ink">情绪节奏：</span>
        {analysis.emotion_curve}
      </p>
      {analysis.golden_lines?.length > 0 && (
        <div className="mt-3">
          <p className="font-display text-xs uppercase tracking-wider text-soft">原文金句（仿写已重写）</p>
          <ul className="mt-1.5 list-disc pl-5 text-[15px] text-soft">
            {analysis.golden_lines.map((g, i) => (
              <li key={i}>{g}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
