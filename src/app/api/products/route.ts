import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createServiceClient } from '@/lib/supabase';
import { getProducts } from '@/lib/data';

export const dynamic = 'force-dynamic';

const upsertSchema = z.object({
  name: z.string().min(1, '产品名必填'),
  description: z.string().optional().nullable(),
  selling_points: z.array(z.string()).optional().nullable(),
  target_audience: z.string().optional().nullable(),
  price_info: z.string().optional().nullable(),
  tone: z.string().optional().nullable(),
});

// GET /api/products —— 列表
export async function GET() {
  try {
    return NextResponse.json({ products: await getProducts() });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}

// POST /api/products —— 新建
export async function POST(req: Request) {
  try {
    const parsed = upsertSchema.safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    const db = createServiceClient();
    const { data, error } = await db.from('products').insert(parsed.data).select('*').single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ product: data });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}

// PUT /api/products —— 更新（body 带 id）
export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const id = z.string().safeParse(body?.id);
    if (!id.success) return NextResponse.json({ error: '缺少 id' }, { status: 400 });
    const parsed = upsertSchema.partial().safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    const db = createServiceClient();
    const { data, error } = await db.from('products').update(parsed.data).eq('id', id.data).select('*').single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ product: data });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}

// DELETE /api/products?id=xxx
export async function DELETE(req: Request) {
  try {
    const id = new URL(req.url).searchParams.get('id');
    if (!id) return NextResponse.json({ error: '缺少 id' }, { status: 400 });
    const db = createServiceClient();
    const { error } = await db.from('products').delete().eq('id', id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
