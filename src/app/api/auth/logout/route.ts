import { deleteSession } from '@/lib/auth';
import { guard, handle, ok } from '@/server/http';
export async function POST(request: Request) {
  return handle(async () => {
    await guard(request);
    await deleteSession();
    return ok({ message: 'Đã đăng xuất' });
  });
}
