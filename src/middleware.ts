import { NextResponse, type NextRequest } from 'next/server';

/**
 * 简单访问保护：APP_PASSWORD 设置后，未登录一律挡到 /login。
 * 未设置 APP_PASSWORD 时整体放行（避免开发期把自己锁外面）。
 * Cron 端点 /api/pipeline/daily 走 CRON_SECRET，不在此校验。
 */
export function middleware(req: NextRequest) {
  const password = process.env.APP_PASSWORD;
  if (!password) return NextResponse.next();

  const { pathname } = req.nextUrl;
  const isPublic =
    pathname === '/login' ||
    pathname === '/api/login' ||
    pathname === '/api/pipeline/daily'; // cron：由 CRON_SECRET 保护
  if (isPublic) return NextResponse.next();

  const authed = req.cookies.get('app_auth')?.value === password;
  if (authed) return NextResponse.next();

  if (pathname.startsWith('/api/')) {
    return NextResponse.json({ error: '未登录' }, { status: 401 });
  }
  const url = req.nextUrl.clone();
  url.pathname = '/login';
  url.searchParams.set('next', pathname);
  return NextResponse.redirect(url);
}

export const config = {
  // 跳过 Next 内部资源与静态文件
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
