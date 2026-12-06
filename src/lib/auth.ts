import { redirect } from 'next/navigation';
import { getServerSession, type NextAuthOptions } from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import { PrismaAdapter } from '@next-auth/prisma-adapter';
import { db } from './prisma';
export const authEnabled = Boolean(
  process.env.AUTH_GOOGLE_ID &&
  process.env.AUTH_GOOGLE_SECRET &&
  process.env.NEXTAUTH_SECRET &&
  process.env.DATABASE_URL,
);
export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(db),
  session: { strategy: 'database', maxAge: 7 * 24 * 3600 },
  providers: authEnabled
    ? [
        GoogleProvider({
          clientId: process.env.AUTH_GOOGLE_ID!,
          clientSecret: process.env.AUTH_GOOGLE_SECRET!,
        }),
      ]
    : [],
  pages: { signIn: '/login', error: '/login' },
  callbacks: {
    async session({ session, user }) {
      if (session.user) session.user.email = user.email;
      return session;
    },
  },
};
export async function currentUser() {
  if (!process.env.DATABASE_URL || !process.env.NEXTAUTH_SECRET) return null;
  const session = await getServerSession(authOptions);
  return session?.user?.email
    ? db.user.findUnique({ where: { email: session.user.email } })
    : null;
}

export async function requireAdmin() {
  const user = await currentUser();
  if (!user) redirect('/login');
  if (user.role !== 'ADMIN') redirect('/login');
  return user;
}
