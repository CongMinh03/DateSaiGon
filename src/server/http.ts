import { Prisma } from '@prisma/client';
import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { currentUser } from '@/lib/auth';
import { allowed } from '@/lib/rate-limit';
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export function ok(data: unknown, status = 200) {
  return NextResponse.json(
    { data },
    { status, headers: { 'Cache-Control': 'no-store' } },
  );
}
export async function handle(fn: () => Promise<Response>) {
  try {
    return await fn();
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      const status =
        error.code === 'P2025'
          ? 404
          : ['P2002', 'P2003'].includes(error.code)
            ? 409
            : 503;
      return NextResponse.json(
        {
          error:
            status === 409
              ? 'Bản ghi trùng hoặc đang được tham chiếu'
              : status === 404
                ? 'Không tìm thấy bản ghi'
                : 'Dịch vụ chưa sẵn sàng',
        },
        { status },
      );
    }
    if (error instanceof ZodError)
      return NextResponse.json(
        {
          error: 'Dữ liệu không hợp lệ',
          details: error.issues.map((i) => ({
            path: i.path,
            message: i.message,
          })),
        },
        { status: 400 },
      );
    if (error instanceof ApiError)
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    console.error(
      '[api]',
      error instanceof Error ? error.name : 'UnknownError',
    );
    return NextResponse.json(
      { error: 'Dịch vụ chưa sẵn sàng. Vui lòng thử lại sau.' },
      { status: 503 },
    );
  }
}
export async function guard(
  request: Request,
  role: 'public' | 'user' | 'admin' = 'public',
) {
  if (!['GET', 'HEAD'].includes(request.method)) {
    const expected = new URL(process.env.NEXT_PUBLIC_APP_URL || request.url)
      .origin;
    const requestOrigin = request.headers.get('origin');
    const allowedOrigins = new Set([expected]);
    if (process.env.NODE_ENV !== 'production') {
      allowedOrigins.add('http://localhost:3000');
      allowedOrigins.add('http://127.0.0.1:3000');
    }
    if (!requestOrigin || !allowedOrigins.has(requestOrigin))
      throw new ApiError(403, 'Nguồn yêu cầu không hợp lệ');
  }
  const user = role === 'public' ? null : await currentUser();
  if (role !== 'public' && !user) throw new ApiError(401, 'Vui lòng đăng nhập');
  if (role === 'admin' && user?.role !== 'ADMIN')
    throw new ApiError(403, 'Bạn không có quyền quản trị');
  // Vercel sets x-vercel-forwarded-for; do not trust arbitrary client x-forwarded-for in production.
  const ip = process.env.VERCEL
    ? request.headers.get('x-vercel-forwarded-for') || 'unknown'
    : 'local';
  if (
    process.env.NODE_ENV === 'production' &&
    (!process.env.UPSTASH_REDIS_REST_URL ||
      !process.env.UPSTASH_REDIS_REST_TOKEN)
  )
    throw new ApiError(503, 'Dịch vụ đang chờ cấu hình bảo vệ lưu lượng');
  if (!(await allowed(`${role}:${user?.id || ip}`)))
    throw new ApiError(
      429,
      'Tạm giới hạn yêu cầu. Vui lòng thử lại sau một phút.',
    );
  return user;
}
export async function body(
  request: Request,
  maxBytes = 131072,
): Promise<unknown> {
  const reader = request.body?.getReader();
  if (!reader) throw new ApiError(400, 'Thiếu nội dung');
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > maxBytes) {
      await reader.cancel();
      throw new ApiError(413, 'Nội dung quá lớn');
    }
    chunks.push(value);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new ApiError(400, 'JSON không hợp lệ');
  }
}
