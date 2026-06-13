import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * Supabase 客户端封装。
 *
 * MVP 单用户、无 Auth：
 * - 浏览器侧（Client Components）用 anon key，仅读为主。
 * - 服务端（Route Handlers / Server Components / seed 脚本）用 service role key，
 *   绕过 RLS 做读写。service role key 永远不能出现在客户端 bundle 里，
 *   所以下面两个工厂函数分别只引用各自该用的环境变量。
 */

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/**
 * Next.js 会默认缓存 Server 端的 fetch()，而 supabase-js 底层用 fetch，
 * 这会导致管线/导入更新数据后页面仍读到旧值。统一加 no-store 关掉缓存。
 */
const noStoreFetch: typeof fetch = (input, init) =>
  fetch(input, { ...init, cache: 'no-store' });

/** 浏览器/匿名只读客户端 */
export function createBrowserClient(): SupabaseClient {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error(
      '缺少 NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY，请检查 .env.local',
    );
  }
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false },
    global: { fetch: noStoreFetch },
  });
}

/**
 * 服务端高权限客户端（service role）。
 * 仅在 server 环境调用——若在浏览器误用会因缺少环境变量抛错，作为最后防线。
 */
export function createServiceClient(): SupabaseClient {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!SUPABASE_URL || !serviceKey) {
    throw new Error(
      '缺少 NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY，请检查 .env.local',
    );
  }
  return createClient(SUPABASE_URL, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: noStoreFetch },
  });
}
