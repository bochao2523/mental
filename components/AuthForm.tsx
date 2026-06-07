'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { createClient } from '@/lib/supabase/client';

type AuthFormProps = {
  mode: 'login' | 'register';
};

function formatAuthError(err: unknown): string {
  if (!err || typeof err !== 'object') return '操作失败，请稍后再试';

  const message = 'message' in err && typeof err.message === 'string' ? err.message : '';
  const code = 'code' in err && typeof err.code === 'string' ? err.code : '';

  const byCode: Record<string, string> = {
    over_email_send_rate_limit: '注册邮件发送过于频繁，请稍后再试，或在 Supabase 关闭邮箱确认',
    email_address_invalid: '邮箱格式无效，请换一个常用邮箱（如 Gmail、QQ 邮箱）',
    user_already_exists: '该邮箱已注册，请直接登录',
    invalid_credentials: '邮箱或密码错误',
    email_not_confirmed: '邮箱尚未确认，请先到邮箱里点确认链接',
  };

  if (code && byCode[code]) return byCode[code];
  if (message) return message;
  return '操作失败，请稍后再试';
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const supabase = createClient();

    try {
      if (mode === 'register') {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) {
          setMessage(formatAuthError(error));
          return;
        }

        if (data.session) {
          router.push('/');
          router.refresh();
          return;
        }

        setMessage('注册成功！若开启了邮箱确认，请先到邮箱点确认链接再登录');
        router.push('/login');
        return;
      }

      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setMessage(formatAuthError(error));
        return;
      }
      router.push('/');
      router.refresh();
    } catch (err) {
      setMessage(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-md rounded-2xl border border-[#efe6dc] bg-[#fffbf7] p-8 shadow-sm">
      <h1 className="mb-2 text-2xl font-bold text-[#6b4423]">
        {mode === 'login' ? '登录' : '注册'}
      </h1>
      <p className="mb-6 text-sm text-[#9a8b7a]">邮箱 + 密码，数据云端保存</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block space-y-2">
          <span className="text-sm font-medium text-[#7a6555]">邮箱</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-[#e8ddd2] bg-white px-4 py-3 outline-none focus:border-[#8b5e3c]"
          />
        </label>

        <label className="block space-y-2">
          <span className="text-sm font-medium text-[#7a6555]">密码</span>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-[#e8ddd2] bg-white px-4 py-3 outline-none focus:border-[#8b5e3c]"
          />
        </label>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-[#8b5e3c] py-3 font-semibold text-[#fff8f0] disabled:opacity-60">
          {loading ? '处理中...' : mode === 'login' ? '登录' : '注册'}
        </button>
      </form>

      {message ? <p className="mt-4 text-center text-sm text-[#8b5e3c]">{message}</p> : null}

      <p className="mt-6 text-center text-sm text-[#9a8b7a]">
        {mode === 'login' ? (
          <>
            还没有账号？<Link href="/register" className="text-[#8b5e3c] underline">注册</Link>
          </>
        ) : (
          <>
            已有账号？<Link href="/login" className="text-[#8b5e3c] underline">登录</Link>
          </>
        )}
      </p>
    </div>
  );
}
