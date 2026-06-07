'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { createClient } from '@/lib/supabase/client';

type AppHeaderProps = {
  title: string;
  backHref?: string;
  backLabel?: string;
  showLogout?: boolean;
};

export function AppHeader({
  title,
  backHref = '/',
  backLabel = '主页',
  showLogout = true,
}: AppHeaderProps) {
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  }

  return (
    <header className="flex items-center justify-between border-b border-[#efe6dc] bg-[#fff8f0] px-4 py-3">
      <Link href={backHref} className="text-sm font-semibold text-[#8b5e3c]">
        ← {backLabel}
      </Link>
      <h1 className="text-base font-semibold text-[#6b4423]">{title}</h1>
      {showLogout ? (
        <button
          type="button"
          onClick={handleLogout}
          className="text-sm text-[#9a8b7a] hover:text-[#8b5e3c]">
          退出
        </button>
      ) : (
        <span className="w-10" />
      )}
    </header>
  );
}
