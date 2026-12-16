import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

const PHOTO_NAME_RE = /^places\/[A-Za-z0-9_-]+\/photos\/[A-Za-z0-9_-]+$/;

export async function GET(request: Request) {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (!apiKey) {
    return new NextResponse('Google Places photo proxy is not configured', {
      status: 404,
    });
  }

  const { searchParams } = new URL(request.url);
  const name = searchParams.get('name') || '';
  const widthRaw = Number(searchParams.get('w') || '800');
  const maxWidthPx = Number.isFinite(widthRaw)
    ? Math.min(1200, Math.max(200, Math.round(widthRaw)))
    : 800;

  if (!PHOTO_NAME_RE.test(name)) {
    return new NextResponse('Invalid photo reference', { status: 400 });
  }

  const upstream = `https://places.googleapis.com/v1/${name}/media?maxWidthPx=${maxWidthPx}&key=${encodeURIComponent(apiKey)}`;

  try {
    const res = await fetch(upstream, {
      redirect: 'follow',
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) {
      return new NextResponse('Photo unavailable', { status: 404 });
    }
    const contentType = res.headers.get('content-type') || 'image/jpeg';
    if (!contentType.startsWith('image/')) {
      return new NextResponse('Unsupported media type', { status: 400 });
    }
    const bytes = await res.arrayBuffer();
    return new NextResponse(bytes, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control':
          'public, max-age=86400, stale-while-revalidate=604800',
      },
    });
  } catch {
    return new NextResponse('Photo fetch failed', { status: 502 });
  }
}
