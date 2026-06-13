import { NextResponse } from 'next/server';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

// POST /api/login —— 校验密码，设置 httpOnly cookie
export async function POST(req: Request) {
  const password = process.env.APP_PASSWORD;
  if (!password) return NextResponse.json({ ok: true }); // 未启用保护

  const parsed = z.object({ password: z.string() }).safeParse(await req.json().catch(() => null));
  if (!parsed.success || parsed.data.password !== password) {
    return NextResponse.json({ error: '密码错误' }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set('app_auth', password, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 30, // 30 天
  });
  return res;
}
