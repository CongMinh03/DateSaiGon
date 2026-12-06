'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
export function LogoutButton() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  return (
    <>
      <button
        className="button button-outline"
        disabled={pending}
        onClick={async () => {
          setPending(true);
          setError('');
          try {
            const response = await fetch('/api/auth/logout', {
              method: 'POST',
            });
            if (!response.ok)
              throw new Error('Chưa thể đăng xuất. Vui lòng thử lại.');
            window.dispatchEvent(new Event('auth-changed'));
            router.replace('/login');
            router.refresh();
          } catch {
            setError('Chưa thể đăng xuất. Vui lòng thử lại.');
            setPending(false);
          }
        }}
      >
        {pending ? 'Đang đăng xuất…' : 'Đăng xuất'}
      </button>
      {error && <p role="alert">{error}</p>}
    </>
  );
}
