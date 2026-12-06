import { PrismaClient } from '@prisma/client';
import { createHash } from 'node:crypto';
const db = new PrismaClient();
const categories = [
  {
    slug: 'cafe',
    name: 'Cà phê',
    color: 'cream',
    activities: ['Cà phê sân vườn', 'Cà phê sách'],
  },
  {
    slug: 'workshop',
    name: 'Workshop',
    color: 'lavender',
    activities: ['Làm gốm cùng nhau', 'Vẽ tranh đôi'],
  },
  {
    slug: 'chup-anh',
    name: 'Chụp ảnh',
    color: 'pink',
    activities: ['Photobooth', 'Chụp ảnh film'],
  },
  {
    slug: 'ngoai-troi',
    name: 'Ngoài trời',
    color: 'mint',
    activities: ['Picnic', 'Dạo phố'],
  },
  {
    slug: 'an-uong',
    name: 'Ăn uống',
    color: 'peach',
    activities: ['Ăn tối lãng mạn', 'Khám phá món mới'],
  },
  {
    slug: 'giai-tri',
    name: 'Giải trí',
    color: 'blue',
    activities: ['Board game', 'Xem phim'],
  },
];
async function main() {
  const demo = process.env.DEMO_MODE === 'true';
  if (demo && process.env.NODE_ENV === 'production')
    throw new Error('Refusing illustrative seed in production');
  for (const c of categories) {
    const category = await db.category.upsert({
      where: { slug: c.slug },
      update: {},
      create: { name: c.name, slug: c.slug, color: c.color },
    });
    for (let i = 0; i < c.activities.length; i++) {
      const activity = await db.activity.upsert({
        where: { slug: `${c.slug}-${i + 1}` },
        update: {},
        create: {
          slug: `${c.slug}-${i + 1}`,
          name: c.activities[i],
          description: `Dành một chút thời gian cho ${c.activities[i].toLowerCase()} và một câu chuyện của riêng hai đứa.`,
          categoryId: category.id,
          indoor: c.slug !== 'ngoai-troi',
        },
      });
      if (!demo) continue;
      for (let j = 1; j <= 3; j++) {
        const slug = `minh-hoa-${c.slug}-${i + 1}-${j}`;
        await db.place.upsert({
          where: { slug },
          update: {},
          create: {
            slug,
            name: `${['Góc nhỏ', 'Nhà của nắng', 'Một chiều'][j - 1]} · ${c.name}`,
            description:
              'Địa điểm minh họa để kiểm thử trải nghiệm. Tên, khu vực, chi phí và giờ mở cửa trong bản ghi này là giả định, không đại diện cho một cơ sở có thật.',
            address: 'Địa chỉ giả định — không dùng để tìm đường',
            area: ['Quận 1', 'Quận 3', 'Bình Thạnh'][j - 1],
            priceMin: 80000 + j * 20000,
            priceMax: 100000 + j * 50000,
            priceUnit: 'COUPLE',
            durationMinutes: 90,
            isIllustrative: true,
            verificationStatus: 'VERIFIED',
            fingerprint: createHash('sha256').update(slug).digest('hex'),
            openingHours: Object.fromEntries(
              Array.from({ length: 7 }, (_, day) => [
                day,
                { open: 540, close: 1320 },
              ]),
            ),
            activities: { create: { activityId: activity.id } },
            sources: {
              create: {
                sourceType: 'ILLUSTRATIVE',
                sourceUrl: 'https://example.com',
                licenseInformation:
                  'Dữ liệu thử nghiệm do dự án tự tạo. Không phải dữ liệu địa điểm thật.',
              },
            },
          },
        });
      }
    }
  }
  console.log(
    demo
      ? 'Seeded 6 categories, 12 activities and 36 explicitly illustrative places.'
      : 'Seeded taxonomy only; no fabricated places.',
  );
}
main().finally(() => db.$disconnect());
