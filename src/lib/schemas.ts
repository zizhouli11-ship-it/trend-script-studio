import { z } from 'zod';

/** §7.3 脚本统一输出结构 */
export const sceneSchema = z.object({
  no: z.number(),
  duration_sec: z.number(),
  shot: z.string(),
  line: z.string(),
  note: z.string().default(''),
});

export const scriptContentSchema = z.object({
  title: z.string(),
  alt_titles: z.array(z.string()).default([]),
  hook: z.string(),
  scenes: z.array(sceneSchema).min(1),
  cta: z.string(),
  hashtags: z.array(z.string()).default([]),
});

/** §7.2 爆款拆解结果 */
export const analysisSchema = z.object({
  hook: z.string(),
  hook_type: z.string(),
  structure: z.array(z.object({ segment: z.string(), function: z.string() })).min(1),
  emotion_curve: z.string(),
  golden_lines: z.array(z.string()).default([]),
  cta: z.string(),
});

/** 仿写模式整体输出：{analysis, script} */
export const imitateResultSchema = z.object({
  analysis: analysisSchema,
  script: scriptContentSchema,
});

/** §7.1 每日选题加工：LLM 输出的单条选题 */
export const dailyTopicSchema = z.object({
  title: z.string(),
  angle: z.string().default(''),
  summary: z.string().default(''),
  category: z.string().default(''),
  suitable_forms: z.array(z.string()).default([]),
  heat_score: z.number().min(0).max(100).default(50),
  source_indexes: z.array(z.number().int()).default([]),
});
export const dailyTopicsSchema = z.array(dailyTopicSchema).min(1);
export type DailyTopicZ = z.infer<typeof dailyTopicSchema>;

export type ScriptContentZ = z.infer<typeof scriptContentSchema>;
export type AnalysisZ = z.infer<typeof analysisSchema>;
export type ImitateResultZ = z.infer<typeof imitateResultSchema>;
