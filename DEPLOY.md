# 发布上线指南

让其他人通过链接访问、注册并使用本应用，需要三步：**GitHub 存代码 → Vercel 部署 → Supabase 配置**。

## 第 1 步：推送到 GitHub

在项目目录打开终端，依次执行：

```bash
# 1. 登录 GitHub（浏览器会弹出授权页）
gh auth login

# 2. 创建公开仓库并推送（仓库名可改，建议英文如 xinli-web）
gh repo create xinli-web --public --source=. --remote=origin --push
```

若仓库已存在，只需：

```bash
git remote add origin https://github.com/你的用户名/xinli-web.git
git push -u origin master
```

> `.env.local` 已在 `.gitignore` 中，**不会**被推送，密钥安全。

## 第 2 步：Vercel 部署

1. 打开 [vercel.com](https://vercel.com)，用 GitHub 账号登录
2. **Add New → Project**，导入刚推送的 `xinli-web` 仓库
3. 在 **Environment Variables** 添加（从本地 `.env.local` 复制）：

   | 变量名 | 值 |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | `https://xxx.supabase.co` |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `sb_publishable_...` 或 `eyJ...`（anon key） |

4. 点击 **Deploy**，等待约 1–2 分钟
5. 部署完成后得到链接，例如：`https://xinli-web.vercel.app`

## 第 3 步：Supabase 生产配置

在 [Supabase Dashboard](https://supabase.com/dashboard) 打开你的项目：

### 3.1 数据库（首次必做）

**SQL Editor** 执行 [`supabase/migrations/001_init.sql`](supabase/migrations/001_init.sql)（若本地已执行过可跳过）。

### 3.2 认证 URL（部署后必做）

**Authentication → URL Configuration**：

- **Site URL**：填 Vercel 链接，如 `https://xinli-web.vercel.app`
- **Redirect URLs**：添加同一链接，以及 `https://xinli-web.vercel.app/**`

### 3.3 注册设置（建议）

**Authentication → Providers → Email**：

- 开发/内测：关闭 **Confirm email**，注册后可直接登录
- 正式上线：可开启邮箱确认，并配置 SMTP 或 Supabase 自带邮件

## 验证清单

- [ ] 打开 Vercel 链接，能进入登录页
- [ ] 能注册新账号并登录
- [ ] 登录后主页四个入口可用
- [ ] 情绪晴雨表可保存分数
- [ ] Checklist 可添加目标、打勾
- [ ] 感知情绪可点击并弹出文案

## 本地开发

```bash
npm install
cp .env.local.example .env.local   # 填入 Supabase 配置
npm run dev
```

## 常见问题

**注册提示邮件发送过于频繁**  
→ Supabase 关闭 Confirm email，或等待几分钟后重试。

**登录后立刻跳回登录页**  
→ 检查 Vercel 环境变量是否正确；Supabase Site URL 是否已填 Vercel 域名。

**页面空白或报错**  
→ Vercel 项目 → Deployments → 查看构建日志；确认 `npm run build` 本地能通过。
