import Anthropic from '@anthropic-ai/sdk';
import type { ZodSchema } from 'zod';

/**
 * LLM 调用统一封装（@anthropic-ai/sdk）。
 * 模型读 LLM_MODEL；baseURL 读 ANTHROPIC_BASE_URL（用于指向 DeepSeek 的 Anthropic 兼容端点）。
 */

let client: Anthropic | null = null;
function getClient(): Anthropic {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error('缺少 ANTHROPIC_API_KEY，请在 .env.local 配置');
  }
  if (!client) {
    client = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
      baseURL: process.env.ANTHROPIC_BASE_URL, // 未设则用 Anthropic 官方
    });
  }
  return client;
}

function model(): string {
  return process.env.LLM_MODEL ?? 'claude-sonnet-4-6';
}

export async function completeText(opts: {
  system: string;
  user: string;
  maxTokens?: number;
  temperature?: number;
}): Promise<string> {
  const res = await getClient().messages.create({
    model: model(),
    max_tokens: opts.maxTokens ?? 4096,
    temperature: opts.temperature ?? 0.7,
    system: opts.system,
    messages: [{ role: 'user', content: opts.user }],
  });
  return res.content.map((b) => (b.type === 'text' ? b.text : '')).join('');
}

function stripFences(s: string): string {
  return s.replace(/```json/gi, '').replace(/```/g, '').trim();
}

/**
 * 生成并用 zod 校验 JSON（文档 §7.5）。
 * 失败时把错误信息附回 prompt 自动重试 1 次；再失败抛出明确错误。
 */
export async function generateJSON<T>(opts: {
  system: string;
  user: string;
  schema: ZodSchema<T>;
  maxTokens?: number;
  temperature?: number;
}): Promise<T> {
  let lastErr = '';
  for (let attempt = 0; attempt < 2; attempt++) {
    const user =
      attempt === 0
        ? opts.user
        : `${opts.user}\n\n【上一次输出无法通过校验】错误：${lastErr}\n请严格修正，只输出合法 JSON，不要任何解释或代码块标记。`;
    const raw = await completeText({
      system: opts.system,
      user,
      maxTokens: opts.maxTokens,
      temperature: opts.temperature,
    });
    try {
      const parsed = JSON.parse(stripFences(raw));
      return opts.schema.parse(parsed);
    } catch (e) {
      lastErr = (e as Error).message;
    }
  }
  throw new Error('LLM 输出 JSON 校验失败（已重试 1 次）：' + lastErr);
}
