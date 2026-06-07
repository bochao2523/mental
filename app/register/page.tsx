import { AuthForm } from '@/components/AuthForm';

export default function RegisterPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fff8f0] px-4">
      <AuthForm mode="register" />
    </main>
  );
}
