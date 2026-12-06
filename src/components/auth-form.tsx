'use client';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';
export function AuthForm({ register = false }: { register?: boolean }) {
  const [pending, setPending] = useState(false);
  const router = useRouter();
  const [error, setError] = useState('');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    const data = Object.fromEntries(new FormData(event.currentTarget));
    if (register && data.password !== data.confirmPassword) {
      setError('Mật khẩu xác nhận chưa khớp');
      return;
    }
    setPending(true);
    try {
      const response = await fetch(
        `/api/auth/${register ? 'register' : 'login'}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        },
      );
      const result = await response.json();
      if (!response.ok)
        throw new Error(
          response.status === 409
            ? 'Tên đăng nhập đã được sử dụng'
            : result.details?.[0]?.message ||
                result.error ||
                'Vui lòng thử lại.',
        );
      window.dispatchEvent(new Event('auth-changed'));
      router.replace(register ? '/' : '/favorites');
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Không thể kết nối. Vui lòng thử lại.',
      );
    } finally {
      setPending(false);
    }
  }
  return (
    <form
      onSubmit={submit}
      style={{ display: 'grid', gap: 16, textAlign: 'left', marginTop: 24 }}
    >
      <label className="field">
        Tên đăng nhập
        <input
          name="username"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
          minLength={3}
          maxLength={30}
          pattern="[a-zA-Z0-9_]+"
          aria-describedby="username-hint"
        />
      </label>
      <small id="username-hint">
        3–30 ký tự: chữ cái không dấu, số hoặc dấu gạch dưới.
      </small>
      <label className="field">
        Mật khẩu
        <input
          name="password"
          type="password"
          autoComplete={register ? 'new-password' : 'current-password'}
          required
          minLength={register ? 8 : 1}
          maxLength={128}
        />
      </label>
      {register && (
        <>
          <small>Mật khẩu từ 8 đến 128 ký tự.</small>
          <label className="field">
            Xác nhận mật khẩu
            <input
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={128}
            />
          </label>
        </>
      )}
      {error && (
        <p role="alert" className="notice">
          {error}
        </p>
      )}
      <button className="button button-primary" disabled={pending}>
        {pending ? 'Đang xử lý…' : register ? 'Đăng ký' : 'Đăng nhập'}
      </button>
      <p style={{ textAlign: 'center' }}>
        {register ? 'Đã có tài khoản? ' : 'Chưa có tài khoản? '}
        <Link className="text-link" href={register ? '/login' : '/register'}>
          {register ? 'Đăng nhập' : 'Đăng ký ngay'}
        </Link>
      </p>
    </form>
  );
}
