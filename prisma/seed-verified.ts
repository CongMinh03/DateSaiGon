import { PrismaClient } from '@prisma/client';
import { normalize } from '../src/features/engine';
import { createHash } from 'node:crypto';
const db = new PrismaClient();
const checkedAt = new Date('2026-12-06T12:00:00+07:00');
const places = [
  {
    slug: 'bao-tang-chung-tich-chien-tranh',
    name: 'Bảo tàng Chứng tích Chiến tranh',
    address: '28 Võ Văn Tần, Phường Xuân Hòa',
    area: 'Xuân Hòa',
    priceMin: 60000,
    priceMax: 60000,
    description:
      'Một điểm tham quan lịch sử để cùng tìm hiểu và suy ngẫm. Giá ghi nhận là vé phổ thông; đối tượng miễn, giảm cần kiểm tra điều kiện trên website bảo tàng.',
    sourceUrl:
      'https://ticket.baotangchungtichchientranh.vn/terms-and-conditions.html',
    open: 450,
    close: 1050,
  },
  {
    slug: 'dinh-doc-lap',
    name: 'Dinh Độc Lập',
    address: '135 Nam Kỳ Khởi Nghĩa, Phường Bến Thành',
    area: 'Bến Thành',
    priceMin: 40000,
    priceMax: 80000,
    description:
      'Cùng khám phá một di tích lịch sử ở trung tâm thành phố. Khoảng giá là vé người lớn tham quan Dinh hoặc vé toàn khu gồm nhà trưng bày, chưa bao gồm dịch vụ bổ sung.',
    sourceUrl: 'https://dinhdoclap.gov.vn/en/visiting-hours/',
    open: 420,
    close: 1080,
  },
  {
    slug: 'bao-tang-lich-su-tphcm',
    name: 'Bảo tàng Lịch sử Thành phố Hồ Chí Minh',
    address:
      '2 Nguyễn Bỉnh Khiêm, Phường Bến Nghé, Quận 1 (địa chỉ theo website nguồn)',
    area: 'Khu vực Quận 1',
    priceMin: null,
    priceMax: null,
    description:
      'Một lựa chọn tham quan văn hóa và lịch sử. Website công bố mở cửa thứ Ba đến Chủ nhật, 8:00–11:30 và 13:00–17:00; thứ Hai đóng cửa. Chưa xác minh mức giá hiện hành.',
    sourceUrl: 'https://www.baotanglichsutphcm.com.vn/',
    open: null,
    close: null,
  },
];
try {
  const c = await db.category.upsert({
    where: { slug: 'van-hoa' },
    update: {},
    create: { slug: 'van-hoa', name: 'Văn hóa', color: 'cream' },
  });
  const a = await db.activity.upsert({
    where: { slug: 'tham-quan-di-san' },
    update: {},
    create: {
      slug: 'tham-quan-di-san',
      name: 'Tham quan di sản',
      description:
        'Dành một buổi để cùng khám phá bảo tàng và di tích lịch sử.',
      categoryId: c.id,
      indoor: true,
    },
  });
  for (const item of places) {
    const { sourceUrl, open, close, ...data } = item;
    await db.place.upsert({
      where: { slug: item.slug },
      update: {
        fingerprint: createHash('sha256')
          .update(normalize(data.name) + ':' + normalize(data.address))
          .digest('hex'),
      },
      create: {
        ...data,
        priceUnit: 'PERSON',
        durationMinutes: 90,
        isIllustrative: false,
        verificationStatus: 'VERIFIED',
        verifiedAt: checkedAt,
        fingerprint: createHash('sha256')
          .update(normalize(data.name) + ':' + normalize(data.address))
          .digest('hex'),
        ...(open !== null && close !== null
          ? {
              openingHours: Object.fromEntries(
                Array.from({ length: 7 }, (_, day) => [day, { open, close }]),
              ),
            }
          : {}),
        activities: { create: { activityId: a.id } },
        sources: {
          create: {
            sourceType: 'OFFICIAL_WEBSITE',
            sourceUrl,
            lastCheckedAt: checkedAt,
            licenseInformation:
              'Chỉ trích xuất dữ kiện địa chỉ, giá và giờ mở cửa; mô tả do dự án biên soạn. Không sao chép ảnh hoặc bài viết. Thời lượng 90 phút là gợi ý của ứng dụng.',
          },
        },
        links: {
          create: {
            platform: 'WEBSITE',
            url: sourceUrl,
            isOfficial: true,
            verifiedAt: checkedAt,
          },
        },
      },
    });
  }
  console.log(
    'Seeded 3 source-checked real places. Existing records were not overwritten.',
  );
} finally {
  await db.$disconnect();
}
