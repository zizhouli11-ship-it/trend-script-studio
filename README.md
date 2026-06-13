# 爆款选题 + 脚本生成工具

面向短视频创作者的单用户 Web 工具。两大能力：每日爆款选题榜 + 一键脚本生成（仿写 / 定制）。
技术栈：Next.js 14（App Router）+ TypeScript + Tailwind + Supabase + Anthropic API。

## 环境准备

本机未全局安装 Node，已放置便携版于 `C:\Users\30488\dev-tools\node-portable-22`
（必须 Node 22+，因为 @supabase/supabase-js 依赖原生 WebSocket，Node 20 会报错）。
在终端中先把它加进 PATH（PowerShell）：

```powershell
$env:Path = "C:\Users\30488\dev-tools\node-portable-22;" + $env:Path
node -v   # 应为 v22.12.0
```

## 配置

1. 复制 `.env.local.example` 为 `.env.local`，填入 Supabase 与 Anthropic 凭证。
2. 在 Supabase SQL Editor 执行 `supabase/migrations/0001_init.sql` 建表。

## 开发

```bash
npm install      # 依赖已装好，首次拉取后可跳过
npm run dev      # http://localhost:3000
npm run build    # 生产构建
```

## 目录结构（按开发文档 §10 逐步搭建）

- `supabase/migrations/0001_init.sql` —— 数据库 schema（文档 §4）
- `src/lib/supabase.ts` —— 浏览器 anon / 服务端 service role 两套客户端
- `src/lib/types.ts` —— 表结构与脚本输出结构的 TS 类型（文档 §7.3）

## 开发进度

- [x] Step 1 初始化 Next.js + Tailwind + Supabase 封装 + 建表 SQL
- [x] Step 2 seed 假数据（`npm run seed`，支持 `--dry-run` / `--date=`）
- [x] Step 3 首页榜单 + 选题详情页（含 GET /api/topics、/api/topics/[id]）
- [x] Step 4 仿写模式（lib/llm + prompts + schemas + POST /api/generate/imitate + /generate 页）
- [x] Step 5 定制模式（products CRUD + POST /api/generate/custom + 产品弹窗 + 选题/产品下拉）
- [x] Step 6 脚本库（保存/列表/删除/复制全文，/library + /api/scripts）
- [x] Step 7 手动导入爆款视频（详情页弹窗 + POST /api/videos/import）
- [x] Step 8 每日管线 + Cron（lib/sources/* 微博/百度/头条/抖音 + POST /api/pipeline/daily + vercel.json）
- [x] Step 9 密码保护 middleware（APP_PASSWORD + /login + /api/login）

全部 9 步完成。UI 已套磁性杂志风（Editorial）。
注：数据读取统一加了 no-store，避免 Next 缓存 supabase fetch 导致管线更新后页面读到旧值。
