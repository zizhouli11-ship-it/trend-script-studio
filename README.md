# Trend Script Studio · 爆款选题脚本工具

A single-user web app for short-video creators: a daily ranked board of trending topics, plus one-click script generation in two modes — **imitate** an existing hit, or **customize** for your own product.

面向短视频创作者的单用户 Web 工具：每日爆款选题榜 + 一键脚本生成（仿写已有爆款 / 为自己的产品定制）。

![screenshot](docs/screenshot.png)

---

## English

### What it does

- **Daily topic board** — an automated pipeline pulls hot entries from multiple Chinese trend sources, then an LLM distills them into 10 ready-to-shoot topics each day. Low-follower / high-engagement picks are flagged as "dark horses".
- **Imitate mode** — paste a hit video's transcript or description; the LLM breaks down its structure and produces an original, non-plagiarized shot list in the same shape.
- **Customize mode** — pick a topic and one of your saved products; get a tailored script.
- **Script library** — save, list, copy, and delete generated scripts.
- **Manual import** — add a reference hit video to any topic.

### Tech stack

Next.js 14 (App Router) · TypeScript · Tailwind CSS · Supabase (Postgres) · Anthropic-compatible LLM API.

The LLM client uses the `@anthropic-ai/sdk`. It works with the Anthropic API directly, or with any Anthropic-compatible endpoint via `ANTHROPIC_BASE_URL` (e.g. a DeepSeek-compatible gateway).

### Requirements

- **Node 22+** is required — `@supabase/supabase-js` relies on the native WebSocket API, which is unavailable on Node 20.
- A Supabase project.
- An Anthropic API key (or an Anthropic-compatible endpoint + key).

### Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.local.example .env.local   # then fill in the values

# 3. Create the database schema
#    Run supabase/migrations/0001_init.sql in the Supabase SQL editor.

# 4. (optional) Seed demo data
npm run seed            # supports --dry-run and --date=YYYY-MM-DD

# 5. Run
npm run dev             # http://localhost:3000
npm run build           # production build
```

### Environment variables

| Variable | Purpose |
| --- | --- |
| `ANTHROPIC_API_KEY` | LLM API key |
| `ANTHROPIC_BASE_URL` | (optional) Anthropic-compatible endpoint |
| `LLM_MODEL` | Model id, e.g. `claude-sonnet-4-6` |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server only) |
| `CRON_SECRET` | Shared secret guarding the daily pipeline endpoint |
| `APP_PASSWORD` | (optional) simple password gate; leave empty to disable |

### Daily pipeline

`POST /api/pipeline/daily` (guarded by `CRON_SECRET`) fetches trends, runs the LLM, and writes the day's topics — idempotently. A Vercel cron schedule is configured in `vercel.json`.

> Note: the trend sources are Chinese sites and may be unreachable from overseas hosting. For full daily coverage, run the pipeline from a host with access to those sources.

---

## 中文

### 功能

- **每日选题榜**：管线自动从多个国内热搜源抓取，再由 LLM 加工成每天 10 条可直接开拍的选题；低粉高赞的会被标记为「黑马」。
- **仿写模式**：贴入一条爆款视频的文案/描述，LLM 拆解其结构，产出同结构但原创、不照抄的分镜脚本。
- **定制模式**：选一个选题 + 一个你保存的产品，生成定制脚本。
- **脚本库**：保存 / 列表 / 复制全文 / 删除。
- **手动导入**：给任意选题挂一条参考爆款视频。

### 技术栈

Next.js 14（App Router）· TypeScript · Tailwind CSS · Supabase（Postgres）· Anthropic 兼容 LLM API。

LLM 调用走 `@anthropic-ai/sdk`，可直连 Anthropic API，也可通过 `ANTHROPIC_BASE_URL` 指向任意 Anthropic 兼容端点（如 DeepSeek 兼容网关）。

### 环境要求

- **必须 Node 22+**：`@supabase/supabase-js` 依赖原生 WebSocket，Node 20 会报错。
- 一个 Supabase 项目。
- 一个 Anthropic API key（或 Anthropic 兼容端点 + key）。

### 启动

```bash
npm install
cp .env.local.example .env.local     # 填入真实值
# 在 Supabase SQL 编辑器执行 supabase/migrations/0001_init.sql 建表
npm run seed                         # 可选，灌入演示数据
npm run dev                          # http://localhost:3000
```

环境变量见上方英文表格；`.env.local` 已被 `.gitignore` 忽略，不会进版本库。

### 设计

UI 为「磁性杂志（Editorial）」风格：暖纸底、墨色正文、朱砂单色点缀，衬线标题 + 编辑体大序号。`design-demos/` 下保留了选型时的 4 个候选稿。

## License

MIT — see [LICENSE](LICENSE).
