import { loginSchema } from '@/features/auth/schema';
import { createSession } from '@/lib/auth';
import { verifyPassword } from '@/lib/password';
import { db } from '@/lib/prisma';
import { allowedStrict } from '@/lib/rate-limit';
import { ApiError, body, guard, handle, ok } from '@/server/http';
export const runtime = 'nodejs';
export async function POST(request: Request) {
  return handle(async () => {
    await guard(request);
    const { username, password } = loginSchema.parse(await body(request, 4096));
    if (!(await allowedStrict(`login-account:${username}`)))
      throw new ApiError(
        429,
        'Thử đăng nhập quá nhiều lần. Vui lòng thử lại sau 15 phút.',
      );
    const user = await db.user.findUnique({
      where: { username },
      select: { id: true, passwordHash: true },
    });
    if (!(await verifyPassword(password, user?.passwordHash ?? null)) || !user)
      throw new ApiError(401, 'Tên đăng nhập hoặc mật khẩu không đúng');
    await createSession(user.id);
    return ok({ message: 'Đăng nhập thành công' });
  });
}
