'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get('next') || '/';
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        setError('密码错误');
        return;
      }
      router.replace(next);
      router.refresh();
    } catch {
      setError('网络错误');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="mx-auto mt-24 max-w-sm border border-line bg-white p-7">
      <div className="font-display text-[12px] italic tracking-wide text-accent">每日选题 · The Daily Pick</div>
      <h1 className="mt-1 text-2xl font-semibold">热刊 · 访问验证</h1>
      <p className="mt-2 text-sm text-soft">请输入访问密码</p>
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        autoFocus
        className="mt-5 w-full border border-line bg-white p-2.5 text-sm text-ink outline-none transition focus:border-ink"
        placeholder="访问密码"
      />
      {error && <p className="mt-2 text-sm text-accent">{error}</p>}
      <button
        type="submit"
        disabled={busy}
        className="mt-4 w-full bg-accent py-2.5 text-sm font-medium text-paper transition hover:bg-accent-deep disabled:opacity-60"
      >
        {busy ? '验证中…' : '进入'}
      </button>
    </form>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
