import { NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

// DELETE /api/scripts/[id]
export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  try {
    const db = createServiceClient();
    const { error } = await db.from('scripts').delete().eq('id', params.id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
