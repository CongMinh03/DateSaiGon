import { PrismaClient } from '@prisma/client';
const db = new PrismaClient();
const taxonomy: Record<
  string,
  { name: string; icon: string; activities: string[] }
> = {
  'an-uong': {
    name: 'Ăn uống',
    icon: '🍜',
    activities: [
      'Ăn local',
      'Ăn vặt',
      'Lẩu & nướng',
      'Buffet',
      'Đồ Trung',
      'Đồ Hàn',
      'Đồ Nhật',
      'Đồ Thái',
      'Đồ Âu',
      'Fast Food',
      'Fine Dining',
      'Food Tour',
    ],
  },
  'ca-phe-tra-sua': {
    name: 'Cà phê & Trà sữa',
    icon: '☕',
    activities: [
      'Cafe chill',
      'Cafe check-in',
      'Cafe rooftop',
      'Cafe sân vườn',
      'Cafe concept',
      'Cafe thú cưng',
      'Cafe sách',
      'Cafe acoustic',
      'Cafe 24/7',
      'Matcha',
      'Trà sữa',
      'Trà chiều',
    ],
  },
  'chup-anh': {
    name: 'Chụp ảnh',
    icon: '📸',
    activities: [
      'Photobooth',
      'Chụp ảnh film',
      'Chụp ảnh studio',
      'Chụp ảnh couple',
      'Self-photo',
      'Chụp ảnh ngoại cảnh',
      'Chụp ảnh concept',
      'Photo Walk',
    ],
  },
  'giai-tri': {
    name: 'Giải trí',
    icon: '🎮',
    activities: [
      'Xem phim',
      'Board game',
      'Bowling',
      'Arcade',
      'Karaoke',
      'Escape Room',
      'Gắp gấu bông',
      'Chơi VR',
      'Go Kart',
      'Công viên giải trí',
      'Thủy cung',
      'Nhà ma',
    ],
  },
  'ngoai-troi': {
    name: 'Ngoài trời',
    icon: '🌳',
    activities: [
      'Picnic',
      'Dạo phố',
      'Ngắm hoàng hôn',
      'Camping',
      'Đạp xe',
      'Chèo SUP',
      'Đi Waterbus',
      'Đi metro',
      'Thả diều',
      'Sở thú',
      'Trekking',
      'Đi nông trại',
    ],
  },
  'workshop-diy': {
    name: 'Workshop & DIY',
    icon: '🎨',
    activities: [
      'Làm gốm',
      'Tô tượng',
      'Vẽ tranh',
      'Làm nhẫn đôi',
      'Làm nước hoa',
      'Làm nến thơm',
      'Làm bánh',
      'Móc len',
      'Tufting',
      'Làm charm',
      'Cắm hoa',
      'Làm đồ handmade',
    ],
  },
  'van-hoa-nghe-thuat': {
    name: 'Văn hóa & Nghệ thuật',
    icon: '🏛️',
    activities: [
      'Bảo tàng',
      'Triển lãm',
      'Gallery',
      'Xem kịch',
      'Phố sách',
      'Nhà sách',
      'Tham quan di tích',
      'Tham quan kiến trúc',
      'Nhạc kịch',
      'Art Date',
    ],
  },
  staycation: {
    name: 'Staycation & Nghỉ dưỡng',
    icon: '🏡',
    activities: [
      'Homestay',
      'Hotel Date',
      'Airbnb',
      'Glamping',
      'Resort',
      'Villa',
      'Căn hộ view đẹp',
      'Nghỉ dưỡng cuối tuần',
    ],
  },
  'mua-sam': {
    name: 'Mua sắm',
    icon: '🛍️',
    activities: [
      'Đi mall',
      'Shopping',
      'Thrift Shop',
      'Local Brand',
      'Mua đồ couple',
      'Blind Box',
      'Flea Market',
      'Hội chợ',
      'Mua phụ kiện',
      'Window Shopping',
    ],
  },
  'the-thao': {
    name: 'Thể thao',
    icon: '🏸',
    activities: [
      'Pickleball',
      'Cầu lông',
      'Bida',
      'Tennis',
      'Bóng bàn',
      'Trượt băng',
      'Trượt patin',
      'Leo núi trong nhà',
      'Bơi lội',
      'Tập gym',
      'Học nhảy',
      'Bắn cung',
    ],
  },
  'thu-gian-lam-dep': {
    name: 'Thư giãn & Làm đẹp',
    icon: '💆',
    activities: [
      'Spa couple',
      'Massage',
      'Gội đầu dưỡng sinh',
      'Làm nail',
      'Skincare',
      'Xông hơi',
      'Onsen',
      'Yoga',
      'Pilates',
      'Jjimjilbang',
    ],
  },
  'chill-ve-dem': {
    name: 'Chill về đêm',
    icon: '🌙',
    activities: [
      'Cocktail Bar',
      'Rooftop Bar',
      'Pub',
      'Speakeasy',
      'Acoustic',
      'Live Music',
      'Concert',
      'Jazz Bar',
      'Ăn đêm',
      'Chợ đêm',
      'Dạo phố đêm',
    ],
  },
};
function slug(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
async function main() {
  await db.$transaction(async (tx) => {
    await tx.placeActivity.deleteMany();
    await tx.activity.deleteMany();
    await tx.category.deleteMany();
    for (const [categorySlug, category] of Object.entries(taxonomy)) {
      const created = await tx.category.create({
        data: {
          slug: categorySlug,
          name: category.name,
          icon: category.icon,
          color: 'pink',
        },
      });
      for (const activityName of category.activities)
        await tx.activity.create({
          data: {
            slug: slug(`${categorySlug}-${activityName}`),
            name: activityName,
            description: `Gợi ý ${activityName.toLowerCase()} cho một buổi hẹn đáng nhớ.`,
            categoryId: created.id,
            indoor: !['ngoai-troi'].includes(categorySlug),
          },
        });
    }
  });
  console.log(
    JSON.stringify({
      categories: Object.keys(taxonomy).length,
      activities: Object.values(taxonomy).reduce(
        (sum, item) => sum + item.activities.length,
        0,
      ),
    }),
  );
}
main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
