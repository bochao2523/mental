# 部署说明

## 1. Supabase 配置

1. 在 [supabase.com](https://supabase.com) 创建项目
2. 打开 **SQL Editor**，执行 [`supabase/migrations/001_init.sql`](supabase/migrations/001_init.sql)
3. 在 **Project Settings → API** 复制：
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - anon public key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. 本地：把上述值写入 `.env.local`
5. 开发期可在 **Authentication → Providers → Email** 关闭「Confirm email」，方便测试

## 2. 本地运行

```bash
npm install
npm run dev
```

浏览器打开 http://localhost:3000 ，先注册再登录。

## 3. Vercel 部署

1. 将代码推送到 GitHub
2. 在 [vercel.com](https://vercel.com) 导入仓库
3. **Environment Variables** 添加：
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. 部署完成后，在 Supabase **Authentication → URL Configuration** 把 Vercel 域名加入 **Site URL** 和 **Redirect URLs**

## 4. 构建验证

```bash
npm run build
npm start
```

`npm run build` 通过即表示可部署。
