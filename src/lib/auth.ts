import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { randomBytes } from 'node:crypto';
import { db } from './prisma';
export const authEnabled = Boolean(process.env.DATABASE_URL);
const secure = process.env.NODE_ENV === 'production';
// Preserve compatibility with existing database sessions.
export const sessionCookie = secure
  ? '__Secure-next-auth.session-token'
  : 'next-auth.session-token';
const cookieOptions = {
  httpOnly: true,
  secure,
  sameSite: 'lax' as const,
  path: '/',
};
export async function createSession(userId: string) {
  const jar = await cookies();
  const oldToken = jar.get(sessionCookie)?.value;
  const token = randomBytes(32).toString('hex');
  const expires = new Date(Date.now() + 7 * 24 * 3600 * 1000);
  await db.$transaction(async (tx) => {
    if (oldToken)
      await tx.session.deleteMany({ where: { sessionToken: oldToken } });
    await tx.session.create({ data: { userId, sessionToken: token, expires } });
    await tx.user.update({
      where: { id: userId },
      data: { lastLoginAt: new Date() },
    });
  });
  jar.set(sessionCookie, token, { ...cookieOptions, expires });
}
export async function deleteSession() {
  const jar = await cookies();
  const token = jar.get(sessionCookie)?.value;
  if (token) await db.session.deleteMany({ where: { sessionToken: token } });
  jar.set(sessionCookie, '', { ...cookieOptions, maxAge: 0 });
}
export async function currentUser() {
  if (!authEnabled) return null;
  const token = (await cookies()).get(sessionCookie)?.value;
  if (!token) return null;
  const session = await db.session.findUnique({
    where: { sessionToken: token },
    select: {
      expires: true,
      user: {
        select: {
          id: true,
          name: true,
          username: true,
          email: true,
          image: true,
          role: true,
        },
      },
    },
  });
  return session && session.expires > new Date() ? session.user : null;
}
export async function requireAdmin() {
  const user = await currentUser();
  if (!user || user.role !== 'ADMIN') redirect('/login');
  return user;
}
