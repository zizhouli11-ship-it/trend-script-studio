import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = {
  title: '热刊 · 爆款选题与脚本工厂',
  description: '每日爆款选题榜 + 一键脚本生成',
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@300;400;500;600;700&family=Newsreader:ital,opsz,wght@0,18..72,400;0,18..72,600;1,18..72,500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-paper text-ink">
        <header className="border-b border-ink/90">
          <div className="mx-auto flex max-w-3xl items-end justify-between px-6 py-5">
            <Link href="/" className="group">
              <div className="font-display text-[12px] italic tracking-wide text-accent">
                每日选题 · The Daily Pick
              </div>
              <div className="mt-0.5 text-2xl font-semibold tracking-tight">
                热刊
                <span className="font-display ml-2 text-base font-medium italic text-soft">
                  Hot Paper
                </span>
              </div>
            </Link>
            <nav className="flex items-center gap-5 pb-1 text-sm">
              <Link href="/" className="text-ink transition hover:text-accent">
                今日选题
              </Link>
              <Link href="/library" className="text-soft transition hover:text-accent">
                脚本库
              </Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-3xl px-6 py-8">{children}</main>
      </body>
    </html>
  );
}
