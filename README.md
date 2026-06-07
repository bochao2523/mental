# 心理 · 网页版

温柔陪伴式心理自助小工具：情绪晴雨表、每日 Checklist、感知情绪。

## 在线使用

部署后访问 Vercel 链接（如 `https://xinli-web.vercel.app`），注册邮箱即可使用。  
**发布步骤见 [DEPLOY.md](./DEPLOY.md)**。

## 功能

- **主页** — 四个功能入口
- **情绪的晴雨表** — 每日 -10～+10 打分与趋势图
- **每日 Checklist** — 分层目标、打勾通关、日历回顾
- **感知目前的情绪** — 焦虑 / 抑郁 / 躁动，随机一句陪伴的话
- **缓解目前的情绪** — 占位，待开发

## 本地开发

```bash
npm install
cp .env.local.example .env.local   # 填入 Supabase URL 与 anon/publishable key
npm run dev
```

在 Supabase SQL Editor 执行 `supabase/migrations/001_init.sql`。

详细部署步骤见 [DEPLOY.md](./DEPLOY.md)。

## 技术栈

Next.js 15 · Supabase Auth + Postgres · Tailwind CSS · Recharts
