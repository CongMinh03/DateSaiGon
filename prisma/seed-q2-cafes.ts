import { PrismaClient } from '@prisma/client';
import { createHash } from 'node:crypto';
import { normalize } from '../src/features/engine';

const db = new PrismaClient();
const checkedAt = new Date('2026-12-06T22:00:00+07:00');

type CafeSeed = {
  slug: string;
  name: string;
  address: string;
  area: string;
  activitySlug: 'cafe-1' | 'cafe-2' | 'cafe-3' | 'cafe-4';
  priceMin: number | null;
  priceMax: number | null;
  open: number | null;
  close: number | null;
  sourceUrl: string;
  isOfficialSite?: boolean;
  description: string;
};

const cafes: CafeSeed[] = [
  {
    slug: 'dalaland-coffee-thao-dien',
    name: 'Dalaland Coffee',
    address: '24/4/1 Trần Ngọc Diện, Phường Thảo Điền, Quận 2',
    area: 'Thảo Điền (Quận 2)',
    activitySlug: 'cafe-1',
    priceMin: 50000,
    priceMax: 120000,
    open: 450,
    close: 1350,
    sourceUrl: 'https://www.greensm.com/',
    description:
      'Quán cà phê sân vườn phong cách Địa Trung Hải tại Thảo Điền, có hồ cá Koi và khu sân thượng hướng Landmark 81. Mở cửa 07:30–22:30.',
  },
  {
    slug: 'mam-coffee-thao-dien',
    name: 'Mầm Coffee Tea Beer',
    address: '28 Thảo Điền, Phường Thảo Điền, Quận 2',
    area: 'Thảo Điền (Quận 2)',
    activitySlug: 'cafe-1',
    priceMin: 40000,
    priceMax: 80000,
    open: 420,
    close: 1260,
    sourceUrl: 'https://mia.vn/',
    description:
      'Không gian cà phê sân vườn nhiều cây xanh, mộc mạc và thoáng mát giữa lòng Thảo Điền. Mở cửa 07:00–21:00.',
  },
  {
    slug: 'machiya-coffee-thao-dien',
    name: 'Machiya Coffee',
    address: '29 Tống Hữu Định, Phường Thảo Điền, Quận 2',
    area: 'Thảo Điền (Quận 2)',
    activitySlug: 'cafe-2',
    priceMin: 60000,
    priceMax: 90000,
    open: 450,
    close: 1260,
    sourceUrl: 'https://gody.vn/',
    description:
      'Quán cà phê tông gỗ ấm cúng phong cách Nhật Bản Wabi-sabi, nhiều ánh sáng tự nhiên phù hợp đọc sách và trò chuyện. Mở cửa 07:30–21:00.',
  },
  {
    slug: 'bonjour-cafe-the-art-thao-dien',
    name: 'Bonjour Cafe The Art',
    address: '42 Thảo Điền, Phường Thảo Điền, Quận 2',
    area: 'Thảo Điền (Quận 2)',
    activitySlug: 'cafe-1',
    priceMin: 45000,
    priceMax: 100000,
    open: 450,
    close: 1290,
    sourceUrl: 'https://mia.vn/',
    description:
      'Quán cà phê mang phong cách Pháp nổi bật với hoa tươi trang trí rực rỡ, hợp hẹn hò chụp ảnh nhẹ nhàng. Mở cửa 07:30–21:30.',
  },
  {
    slug: 'rang-rang-coffee-thao-dien',
    name: 'Rang Rang Coffee Thảo Điền',
    address: '1 Thảo Điền, Phường Thảo Điền, Quận 2',
    area: 'Thảo Điền (Quận 2)',
    activitySlug: 'cafe-4',
    priceMin: 65000,
    priceMax: 190000,
    open: 420,
    close: 1320,
    sourceUrl: 'https://mia.vn/',
    description:
      'Không gian tối giản hiện đại với cửa kính lớn và cây xanh, phục vụ các dòng cà phê đặc sản. Mở cửa 07:00–22:00.',
  },
  {
    slug: 'chenh-venh-rooftop-thao-dien',
    name: 'Chênh Vênh Rooftop',
    address: 'Tầng 4, Số 7 Đường số 54, Phường Thảo Điền, Quận 2',
    area: 'Thảo Điền (Quận 2)',
    activitySlug: 'cafe-3',
    priceMin: 35000,
    priceMax: 110000,
    open: 960,
    close: 1439,
    sourceUrl: 'https://zalopay.vn/',
    description:
      'Quán sân thượng ngắm hoàng hôn và thành phố về đêm tại Thảo Điền, mở cửa từ 16:00 đến khuya.',
  },
  {
    slug: 'luia-thao-dien',
    name: 'Luia Thảo Điền (Lia Coffee)',
    address: '28 Ngô Quang Huy, Phường Thảo Điền, Quận 2',
    area: 'Thảo Điền (Quận 2)',
    activitySlug: 'cafe-2',
    priceMin: 50000,
    priceMax: 90000,
    open: 540,
    close: 1290,
    sourceUrl: 'https://bship.vn/',
    description:
      'Quán nhỏ tối giản phong cách Hàn Quốc nằm trong hẻm yên tĩnh, có khoảng sân nhỏ hợp đọc sách và tâm sự. Mở cửa 09:00–21:30.',
  },
  {
    slug: 'the-deck-saigon-thao-dien',
    name: 'The Deck Saigon',
    address: '38 Nguyễn Ư Dĩ, Phường Thảo Điền, Quận 2',
    area: 'Thảo Điền (Quận 2)',
    activitySlug: 'cafe-3',
    priceMin: null,
    priceMax: null,
    open: 480,
    close: 1320,
    sourceUrl: 'https://thedecksaigon.com/',
    isOfficialSite: true,
    description:
      'Không gian cà phê và ẩm thực ven sông Sài Gòn nổi tiếng để ngắm hoàng hôn tại Thảo Điền. Mở cửa từ 08:00; giá đồ uống xem trực tiếp theo thực đơn quán.',
  },
  {
    slug: 'bistro-song-vie-thao-dien',
    name: 'Bistro Song Vie Saigon (Villa Sông)',
    address: '197/2 Nguyễn Văn Hưởng, Phường Thảo Điền, Quận 2',
    area: 'Thảo Điền (Quận 2)',
    activitySlug: 'cafe-3',
    priceMin: null,
    priceMax: null,
    open: 360,
    close: 1260,
    sourceUrl: 'https://villasong.com/',
    isOfficialSite: true,
    description:
      'Quán ven sông yên tĩnh trong khuôn viên kiến trúc Pháp cổ điển, phù hợp trà chiều và hẹn hò thư thái. Mở cửa 06:00–21:00; chưa niêm yết giá cố định.',
  },
  {
    slug: 'river-view-coffee-thao-dien',
    name: 'River View Coffee',
    address: '12 Nguyễn Văn Hưởng, Phường Thảo Điền, Quận 2',
    area: 'Thảo Điền (Quận 2)',
    activitySlug: 'cafe-3',
    priceMin: null,
    priceMax: null,
    open: 420,
    close: 1260,
    sourceUrl: 'https://www.bachhoaxanh.com/',
    description:
      'Quán cà phê thoáng đãng bên bờ sông Sài Gòn với mức giá dễ tiếp cận. Mở cửa 07:00–21:00; giá tùy món gọi tại quầy.',
  },
  {
    slug: 'katinat-thao-dien',
    name: 'Katinat Thảo Điền',
    address: '31 Thảo Điền, Phường Thảo Điền, Quận 2',
    area: 'Thảo Điền (Quận 2)',
    activitySlug: 'cafe-4',
    priceMin: null,
    priceMax: null,
    open: null,
    close: null,
    sourceUrl: 'https://be.com.vn/',
    description:
      'Chi nhánh Katinat trên trục đường Thảo Điền với nhiều lựa chọn trà và cà phê quen thuộc để hẹn gặp bạn bè hoặc người yêu.',
  },
  {
    slug: 'katinat-ben-tau-thao-dien-q2',
    name: 'Katinat Bến Tàu Thảo Điền',
    address:
      '6 Nguyễn Văn Hưởng, Khu vực Saigon Waterbus, Phường An Khánh, Quận 2',
    area: 'Thảo Điền (Quận 2)',
    activitySlug: 'cafe-3',
    priceMin: null,
    priceMax: null,
    open: null,
    close: null,
    sourceUrl: 'https://rada360.com/',
    description:
      'Quán cà phê ngay khu bến tàu Saigon Waterbus, thuận tiện ngắm sông và dạo mát chiều cuối tuần.',
  },
  {
    slug: 'cong-ca-phe-xuan-thuy-q2',
    name: 'Cộng Cà Phê Xuân Thủy',
    address: '91 Xuân Thủy, Phường Thảo Điền, Quận 2',
    area: 'Thảo Điền (Quận 2)',
    activitySlug: 'cafe-1',
    priceMin: null,
    priceMax: null,
    open: 450,
    close: 1350,
    sourceUrl: 'https://congcaphe.com/',
    isOfficialSite: true,
    description:
      'Cộng Cà Phê chi nhánh Xuân Thủy với cả phòng máy lạnh và sân vườn thoáng mát phong cách hoài cổ. Mở cửa 07:30–22:30.',
  },
  {
    slug: 'highlands-coffee-xuan-thuy-q2',
    name: 'Highlands Coffee Xuân Thủy',
    address: '64 Xuân Thủy, Phường Thảo Điền, Quận 2',
    area: 'Thảo Điền (Quận 2)',
    activitySlug: 'cafe-4',
    priceMin: null,
    priceMax: null,
    open: 420,
    close: 1380,
    sourceUrl: 'https://thaodien.app/',
    description:
      'Điểm hẹn quen thuộc ngay đầu trục đường Xuân Thủy sầm uất, mở cửa muộn 07:00–23:00.',
  },
  {
    slug: 'the-coffee-house-xuan-thuy-q2',
    name: 'The Coffee House Xuân Thủy',
    address: '57 Xuân Thủy, Phường Thảo Điền, Quận 2',
    area: 'Thảo Điền (Quận 2)',
    activitySlug: 'cafe-2',
    priceMin: null,
    priceMax: null,
    open: null,
    close: null,
    sourceUrl: 'https://www.foody.vn/',
    description:
      'Không gian rộng rãi, sáng sủa trên đường Xuân Thủy, tiện ngồi đọc sách, làm việc hoặc trò chuyện nhẹ nhàng.',
  },
  {
    slug: 'every-half-roastery-thao-dien',
    name: 'Every Half Roastery Thảo Điền',
    address: '01 Đường số 10, Phường Thảo Điền, Quận 2',
    area: 'Thảo Điền (Quận 2)',
    activitySlug: 'cafe-4',
    priceMin: 50000,
    priceMax: 90000,
    open: 420,
    close: 1290,
    sourceUrl: 'https://everyhalf.vn/',
    isOfficialSite: true,
    description:
      'Xưởng rang cà phê đặc sản (Specialty Coffee) tại Thảo Điền, chuyên espresso, pour-over và cold brew. Mở cửa 07:00–21:30.',
  },
  {
    slug: 'every-half-tong-huu-dinh',
    name: 'Every Half Tống Hữu Định',
    address: '36 Tống Hữu Định, Phường Thảo Điền, Quận 2',
    area: 'Thảo Điền (Quận 2)',
    activitySlug: 'cafe-4',
    priceMin: 50000,
    priceMax: 90000,
    open: 420,
    close: 1290,
    sourceUrl: 'https://everyhalf.vn/',
    isOfficialSite: true,
    description:
      'Chi nhánh cà phê đặc sản thoáng đãng trên đường Tống Hữu Định, thích hợp hẹn hò cà phê sáng hoặc làm việc cùng nhau. Mở cửa 07:00–21:30.',
  },
  {
    slug: 'the-snap-cafe-thao-dien',
    name: 'The Snap Cafe',
    address: '32 Trần Ngọc Diện, Phường Thảo Điền, Quận 2',
    area: 'Thảo Điền (Quận 2)',
    activitySlug: 'cafe-1',
    priceMin: 150000,
    priceMax: 350000,
    open: 450,
    close: 1320,
    sourceUrl: 'https://snap.com.vn/',
    isOfficialSite: true,
    description:
      'Không gian sân vườn rộng rãi kiểu nhiệt đới trên đường Trần Ngọc Diện, phục vụ cà phê, brunch và món Âu. Mở cửa 07:30–22:00.',
  },
  {
    slug: 'ollin-cafe-quoc-huong-q2',
    name: 'Ollin Cafe Premium',
    address: '16 Quốc Hương, Phường Thảo Điền, Quận 2',
    area: 'Thảo Điền (Quận 2)',
    activitySlug: 'cafe-4',
    priceMin: null,
    priceMax: null,
    open: 420,
    close: 1320,
    sourceUrl: 'https://phumyexpress.vn/',
    description:
      'Quán cà phê thiết kế hiện đại tông trầm cá tính trên đường Quốc Hương, không gian rộng rãi thoáng mát.',
  },
  {
    slug: '123-coffee-thu-thiem-q2',
    name: '123 Coffee (Metropole Thủ Thiêm)',
    address:
      'Tầng trệt Block C, Galleria Residence, Đường D6, Phường Thủ Thiêm, Quận 2',
    area: 'Thủ Thiêm (Quận 2)',
    activitySlug: 'cafe-3',
    priceMin: null,
    priceMax: null,
    open: 360,
    close: 1380,
    sourceUrl: 'https://galaxyoffice.vn/',
    description:
      'Quán cà phê hiện đại tại khu đô thị mới Thủ Thiêm, tầm nhìn thoáng hướng về sông và Landmark 81. Mở cửa 06:00–23:00.',
  },
  {
    slug: 'ans-cafe-sala-q2',
    name: "An's Cafe (Khu đô thị Sala)",
    address:
      '94 Đường B2, Khu đô thị Sala, Phường An Lợi Đông, Quận 2',
    area: 'An Lợi Đông / Sala (Quận 2)',
    activitySlug: 'cafe-1',
    priceMin: 45000,
    priceMax: 90000,
    open: 480,
    close: 1260,
    sourceUrl: 'https://www.momo.vn/',
    description:
      'Góc cà phê nhẹ nhàng trong khu đô thị Sala xanh mát, phục vụ cà phê máy, trà trái cây và nước ép. Mở cửa khoảng 08:00–21:00.',
  },
  {
    slug: 'art-coffee-song-hanh-an-phu-q2',
    name: 'Art Coffee Song Hành',
    address:
      '85 Đường Số 7, Khu đô thị An Phú An Khánh, Phường An Phú, Quận 2',
    area: 'An Phú (Quận 2)',
    activitySlug: 'cafe-2',
    priceMin: 30000,
    priceMax: 70000,
    open: 420,
    close: 1320,
    sourceUrl: 'https://www.vincom.com.vn/',
    description:
      'Quán cà phê yên tĩnh khu An Phú An Khánh, mức giá dễ chịu, hợp ngồi đọc sách hoặc trò chuyện cuối tuần. Mở cửa 07:00–22:00.',
  },
  {
    slug: 'the-six-coffee-thanh-my-loi-q2',
    name: 'The Six Coffee (Vista Verde)',
    address: '2 Phan Văn Đáng, Phường Thạnh Mỹ Lợi, Quận 2',
    area: 'Thạnh Mỹ Lợi (Quận 2)',
    activitySlug: 'cafe-4',
    priceMin: 40000,
    priceMax: 80000,
    open: 420,
    close: 1320,
    sourceUrl: 'https://danhsach.vn/',
    description:
      'Quán cà phê khu vực Thạnh Mỹ Lợi tại tổ hợp Faifo Lane – Vista Verde, không gian gọn gàng dễ hẹn gặp. Mở cửa 07:00–22:00.',
  },
  {
    slug: 'highlands-nguyen-duy-trinh-q2',
    name: 'Highlands Coffee Nguyễn Duy Trinh',
    address: '307 Nguyễn Duy Trinh, Phường Bình Trưng Tây, Quận 2',
    area: 'Bình Trưng Tây (Quận 2)',
    activitySlug: 'cafe-4',
    priceMin: 30000,
    priceMax: 70000,
    open: 420,
    close: 1380,
    sourceUrl: 'https://dtex.vn/',
    description:
      'Chi nhánh Highlands Coffee khu Bình Trưng Tây với chỗ ngồi rộng rãi, thuận tiện gặp gỡ hoặc nghỉ chân. Mở cửa 07:00–23:00.',
  },
];

async function main() {
  const cafeCategory = await db.category.upsert({
    where: { slug: 'cafe' },
    update: {},
    create: { slug: 'cafe', name: 'Cà phê', color: 'cream' },
  });

  const activityDefs = [
    {
      slug: 'cafe-1',
      name: 'Cà phê sân vườn',
      description:
        'Ngồi giữa cây xanh thoáng mát, nhâm nhi cà phê và trò chuyện cùng nhau.',
      indoor: false,
    },
    {
      slug: 'cafe-2',
      name: 'Cà phê sách',
      description:
        'Không gian yên tĩnh ấm cúng để cùng đọc sách, làm việc hoặc tâm sự nhẹ nhàng.',
      indoor: true,
    },
    {
      slug: 'cafe-3',
      name: 'Cà phê view sông & rooftop',
      description:
        'Ngắm hoàng hôn bên sông Sài Gòn hoặc thư giãn trên tầng cao thoáng gió.',
      indoor: false,
    },
    {
      slug: 'cafe-4',
      name: 'Cà phê đặc sản & trò chuyện',
      description:
        'Thưởng thức cà phê pha máy, cold brew và dành thời gian trò chuyện cùng nhau.',
      indoor: true,
    },
  ];

  const activityIds: Record<string, string> = {};
  for (const act of activityDefs) {
    const row = await db.activity.upsert({
      where: { slug: act.slug },
      update: {},
      create: {
        slug: act.slug,
        name: act.name,
        description: act.description,
        categoryId: cafeCategory.id,
        indoor: act.indoor,
      },
    });
    activityIds[act.slug] = row.id;
  }

  let created = 0;
  for (const item of cafes) {
    const {
      sourceUrl,
      open,
      close,
      activitySlug,
      isOfficialSite,
      ...data
    } = item;
    const fp = createHash('sha256')
      .update(normalize(data.name) + ':' + normalize(data.address))
      .digest('hex');

    const existing = await db.place.findFirst({
      where: { OR: [{ slug: data.slug }, { fingerprint: fp }] },
      select: { id: true },
    });
    if (existing) continue;

    await db.place.create({
      data: {
        ...data,
        priceUnit: 'PERSON',
        durationMinutes: 90,
        isIllustrative: false,
        verificationStatus: 'VERIFIED',
        verifiedAt: checkedAt,
        fingerprint: fp,
        ...(open !== null && close !== null
          ? {
              openingHours: Object.fromEntries(
                Array.from({ length: 7 }, (_, day) => [day, { open, close }]),
              ),
            }
          : {}),
        activities: { create: { activityId: activityIds[activitySlug] } },
        sources: {
          create: {
            sourceType: isOfficialSite
              ? 'OFFICIAL_WEBSITE'
              : 'REFERENCE_GUIDE',
            sourceUrl,
            lastCheckedAt: checkedAt,
            licenseInformation:
              'Tổng hợp dữ kiện địa chỉ, giá tham khảo và giờ mở cửa từ nguồn tham khảo công khai; mô tả ngắn do dự án biên soạn.',
          },
        },
        ...(isOfficialSite
          ? {
              links: {
                create: {
                  platform: 'WEBSITE',
                  url: sourceUrl,
                  isOfficial: true,
                  verifiedAt: checkedAt,
                },
              },
            }
          : {}),
      },
    });
    created++;
  }

  console.log(
    `Seeded ${created} verified District 2 cafes (${cafes.length} total in dataset).`,
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
