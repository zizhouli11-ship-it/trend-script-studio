import { getScripts } from '@/lib/data';
import { ScriptLibraryClient } from '@/components/ScriptLibraryClient';

export const dynamic = 'force-dynamic';

export default async function LibraryPage() {
  const scripts = await getScripts();
  return (
    <div>
      <div className="mb-6 flex items-end justify-between border-b-2 border-ink pb-5">
        <div>
          <h1 className="text-4xl font-semibold tracking-tight">脚本库</h1>
          <p className="mt-2 text-sm text-soft">保存过的脚本 · 可展开查看与删除</p>
        </div>
        <span className="font-display text-sm italic text-soft">{scripts.length} 条</span>
      </div>
      <ScriptLibraryClient initial={scripts} />
    </div>
  );
}
