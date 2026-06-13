/** 所有 LLM prompt 集中于此，便于调优（文档 §7）。 */

export type Platform = 'douyin' | 'xiaohongshu';

function platformStyle(platform: Platform): string {
  return platform === 'xiaohongshu'
    ? '小红书风格：亲和分享感，像朋友安利，口语自然，可适度用 emoji 与话题标签（#xxx）。'
    : '抖音风格：强钩子、快节奏、口语短句，前 3 秒必须抓人，少用书面语。';
}

const SCRIPT_SHAPE = `script 必须是如下结构：
{
  "title": "视频标题建议",
  "alt_titles": ["备选标题1", "备选标题2"],
  "hook": "前3秒口播原文",
  "scenes": [
    {"no": 1, "duration_sec": 5, "shot": "画面/景别建议", "line": "台词/口播", "note": "字幕/音效提示"}
  ],
  "cta": "结尾引导语",
  "hashtags": ["#话题1", "#话题2"]
}
scenes 各段 duration_sec 之和应≈目标时长。`;

/**
 * §7.2 爆款拆解 + 仿写（一次调用，两段式输出）。
 */
export function imitatePrompt(opts: {
  transcript: string;
  platform: Platform;
  durationSec: number;
  newTopic?: string;
}): { system: string; user: string } {
  const system = `你是资深短视频脚本编导，精通抖音/小红书爆款拆解与仿写。
你的任务分两段：
第一段【拆解】原爆款文案的结构密码：
- hook：前3秒钩子的原文
- hook_type：钩子类型（悬念/冲突/利益/反常识 之一，或更贴切的词）
- structure：分段数组，每段 {segment: 这段内容概括, function: 这段在结构中的作用}
- emotion_curve：情绪节奏曲线的文字描述
- golden_lines：原文中的金句列表
- cta：原文的结尾引导

第二段【仿写】：保留第一段拆解出的结构、节奏与钩子类型，生成一条全新脚本。
硬性要求：
- 严禁照抄原文句子，金句必须全部重写成新的表达
- ${platformStyle(opts.platform)}
- 目标时长约 ${opts.durationSec} 秒
${opts.newTopic ? `- 换成新主题方向：「${opts.newTopic}」，但保留原结构骨架` : '- 沿用原主题领域，但内容、案例、台词全部换新'}

只输出一个 JSON 对象，形如 {"analysis": {...}, "script": {...}}，不要任何多余文字或代码块标记。
${SCRIPT_SHAPE}`;

  const user = `这是要拆解并仿写的爆款文案：\n"""\n${opts.transcript}\n"""`;
  return { system, user };
}

/**
 * §7.1 每日选题加工：多平台原始热搜 → 恰好 10 个可执行短视频选题。
 * items 已带序号（index 从 0 开始），source_indexes 回引这些序号。
 */
export function dailyTopicsPrompt(items: { platform: string; title: string; raw_heat: string }[]): {
  system: string;
  user: string;
} {
  const system = `你是资深短视频选题策划。输入是多平台原始热搜列表（每条带序号、平台、标题）。
请输出恰好 10 个适合普通创作者执行的短视频选题。规则：
- 过滤：时政敏感、突发灾难事故、涉法明星八卦等高风险话题一律不选
- 合并：把同类/相关的热点合并成一个选题
- 每个选题输出字段：
  - title：口语化、有网感的选题标题
  - angle：可执行的切入角度（如"从打工人视角吐槽"）
  - summary：一句选题说明
  - category：分类（职场/情感/美妆/数码/剧情/知识/美食/萌宠/生活/财经等）
  - suitable_forms：适合形式数组（口播/剧情/vlog/图文）
  - heat_score：综合热度 0-100（按来源平台数与热度估算）
  - source_indexes：引用到的输入序号数组（整数），用于回填来源
- 只输出 JSON 数组，10 个元素，无任何多余文字或代码块标记。`;

  const lines = items.map((it, i) => `${i}. [${it.platform}] ${it.title}${it.raw_heat ? `（${it.raw_heat}）` : ''}`);
  const user = `原始热搜列表（共 ${items.length} 条）：\n${lines.join('\n')}`;
  return { system, user };
}

export interface CustomProductInfo {
  name: string;
  description?: string | null;
  selling_points?: string[] | null;
  target_audience?: string | null;
  price_info?: string | null;
}

/**
 * §7.4 定制模式：产品信息 + 热点选题 → 带货脚本（输出 §7.3 结构，仅 script）。
 */
export function customPrompt(opts: {
  product: CustomProductInfo;
  topicTitle: string;
  topicAngle?: string | null;
  topicSummary?: string | null;
  platform: Platform;
  durationSec: number;
  tone?: string;
}): { system: string; user: string } {
  const tone = opts.tone?.trim() || '亲和';
  const system = `你是资深带货短视频编导。根据「产品信息 + 当下热点选题」，产出一条能种草/带货的短视频脚本。
脚本结构遵循：热点切入 → 痛点共鸣 → 产品方案 → 信任/演示 → CTA。
硬性要求：
- 卖点自然植入，不硬广、不夸大功效
- 台词全部口语化，像真人分享
- 调性：${tone}
- ${platformStyle(opts.platform)}
- 目标时长约 ${opts.durationSec} 秒

只输出一个 JSON 对象（§7.3 的 script 结构），不要任何多余文字或代码块标记。
${SCRIPT_SHAPE}`;

  const sp = (opts.product.selling_points ?? []).filter(Boolean).join('；');
  const user = `【热点选题】${opts.topicTitle}
${opts.topicAngle ? `切入角度：${opts.topicAngle}` : ''}
${opts.topicSummary ? `选题说明：${opts.topicSummary}` : ''}

【产品信息】
名称：${opts.product.name}
${opts.product.description ? `描述：${opts.product.description}` : ''}
${sp ? `卖点：${sp}` : ''}
${opts.product.target_audience ? `目标人群：${opts.product.target_audience}` : ''}
${opts.product.price_info ? `价格信息：${opts.product.price_info}` : ''}

请把这个产品自然地接进上面的热点里，产出带货脚本。`;
  return { system, user };
}
