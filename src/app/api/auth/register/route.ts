import { registerSchema } from '@/features/auth/schema';
import { createSession } from '@/lib/auth';
import { hashPassword } from '@/lib/password';
import { db } from '@/lib/prisma';
import { body, guard, handle, ok } from '@/server/http';
export const runtime = 'nodejs';
export async function POST(request: Request) {
  return handle(async () => {
    await guard(request);
    const { username, password } = registerSchema.parse(
      await body(request, 4096),
    );
    const passwordHash = await hashPassword(password);
    const user = await db.user.create({
      data: { username, name: username, passwordHash },
      select: { id: true },
    });
    await createSession(user.id);
    return ok({ message: 'Đăng ký và đăng nhập thành công.' }, 201);
  });
}
