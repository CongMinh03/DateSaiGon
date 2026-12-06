'use client';
import { signIn, signOut } from 'next-auth/react';
export function LoginButton() {
  return (
    <button
      className="button button-primary"
      onClick={() => signIn('google', { callbackUrl: '/favorites' })}
    >
      Tiếp tục với Google
    </button>
  );
}
export function LogoutButton() {
  return (
    <button
      className="button button-outline"
      onClick={() => signOut({ callbackUrl: '/' })}
    >
      Đăng xuất
    </button>
  );
}
