import NextAuth from 'next-auth';
import { authOptions, authEnabled } from '@/lib/auth';
import { allowed } from '@/lib/rate-limit';
const handler = NextAuth(authOptions);
async function authRoute(
  request: Request,
  context: { params: Promise<{ nextauth: string[] }> },
) {
  if (!authEnabled)
    return Response.json(
      { error: 'Google OAuth chưa được cấu hình' },
      { status: 503 },
    );
  if (
    !(await allowed(
      'auth:' +
        (process.env.VERCEL
          ? request.headers.get('x-vercel-forwarded-for') || 'unknown'
          : 'local'),
    ))
  )
    return Response.json({ error: 'Quá nhiều yêu cầu' }, { status: 429 });
  return handler(request, { params: await context.params });
}
export { authRoute as GET, authRoute as POST };
