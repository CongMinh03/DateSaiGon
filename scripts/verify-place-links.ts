import { PrismaClient } from '@prisma/client';

const db = new PrismaClient();
const USER_AGENT =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';

const BAD_HOSTS = [
  'sedoparking.com',
  'dan.com',
  'afternic.com',
  'hugedomains.com',
  'godaddy.com',
  'namecheap.com',
  'parkingcrew.net',
  'bodis.com',
  'above.com',
  'sav.com',
  'wixsite.com/error',
  'suspendedpage',
];

const BAD_HTML_PATTERNS = [
  /domain\s+(is\s+)?for\s+sale/i,
  /buy\s+this\s+domain/i,
  /this\s+domain\s+(has\s+expired|may\s+be\s+for\s+sale|is\s+parked)/i,
  /account\s+suspended/i,
  /website\s+has\s+been\s+suspended/i,
  /tên\s+miền\s+(đã\s+hết\s+hạn|đang\s+được\s+rao\s+bán)/i,
  /\b(kubet|789bet|hi88|jun88|fb88|w88|new88|shbet|f8bet|mb66|okvip|nhà\s+cái\s+uy\s+tín|cá\s+cược\s+trực\s+tuyến|nổ\s+hũ|tài\s+xỉu\s+online)\b/i,
];

function baseDomain(hostname: string): string {
  const parts = hostname.toLowerCase().replace(/^www\./, '').split('.');
  if (parts.length <= 2) return parts.join('.');
  const lastTwo = parts.slice(-2).join('.');
  if (
    lastTwo === 'com.vn' ||
    lastTwo === 'net.vn' ||
    lastTwo === 'org.vn' ||
    lastTwo === 'gov.vn' ||
    lastTwo === 'edu.vn' ||
    lastTwo === 'co.uk' ||
    lastTwo === 'com.au'
  ) {
    return parts.slice(-3).join('.');
  }
  return lastTwo;
}

async function checkUrl(rawUrl: string): Promise<{ ok: boolean; reason?: string; finalUrl?: string }> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return { ok: false, reason: 'invalid_url' };
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return { ok: false, reason: 'non_http' };
  }

  const startDomain = baseDomain(parsed.hostname);
  try {
    const res = await fetch(parsed.toString(), {
      method: 'GET',
      redirect: 'follow',
      headers: { 'User-Agent': USER_AGENT, Accept: 'text/html,*/*;q=0.8' },
      signal: AbortSignal.timeout(7000),
    });

    if (res.status >= 400) {
      return { ok: false, reason: `http_${res.status}` };
    }

    const finalParsed = new URL(res.url || rawUrl);
    const finalHost = finalParsed.hostname.toLowerCase();
    const finalDomain = baseDomain(finalHost);

    if (BAD_HOSTS.some((b) => finalHost.includes(b))) {
      return { ok: false, reason: 'parked_host' };
    }

    // Reject cross-domain hijack / unrelated redirect (except known official parent portals like facebook/instagram)
    if (finalDomain !== startDomain) {
      return {
        ok: false,
        reason: `cross_domain_redirect:${startDomain}->${finalDomain}`,
      };
    }

    const ct = (res.headers.get('content-type') || '').toLowerCase();
    if (ct.includes('text/html')) {
      const html = (await res.text()).slice(0, 40000);
      for (const re of BAD_HTML_PATTERNS) {
        if (re.test(html)) {
          return { ok: false, reason: 'spam_or_parked_content' };
        }
      }
    }

    return { ok: true, finalUrl: finalParsed.toString() };
  } catch (err) {
    const msg = err instanceof Error ? err.name : 'fetch_error';
    return { ok: false, reason: msg };
  }
}

async function main() {
  const links = await db.placeLink.findMany({
    select: { id: true, url: true, placeId: true },
  });
  console.log(`Đang kiểm tra ${links.length} link website...`);

  let cursor = 0;
  const CONCURRENCY = 16;
  const toDelete: string[] = [];
  const reasons: Record<string, number> = {};
  let kept = 0;

  async function worker() {
    while (cursor < links.length) {
      const link = links[cursor++];
      const res = await checkUrl(link.url);
      if (res.ok) {
        kept++;
      } else {
        toDelete.push(link.id);
        const key = (res.reason || 'unknown').split(':')[0];
        reasons[key] = (reasons[key] ?? 0) + 1;
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

  if (toDelete.length > 0) {
    await db.placeLink.deleteMany({
      where: { id: { in: toDelete } },
    });
  }

  console.log(
    JSON.stringify(
      {
        checked: links.length,
        keptValid: kept,
        removedBrokenOrHijacked: toDelete.length,
        reasons,
      },
      null,
      2,
    ),
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
