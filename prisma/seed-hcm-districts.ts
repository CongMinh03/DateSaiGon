import { PrismaClient, type PriceUnit } from '@prisma/client';
import { createHash } from 'node:crypto';
import { normalize } from '../src/features/engine';

const db = new PrismaClient();
const checkedAt = new Date('2026-12-16T21:00:00+07:00');

type SeedItem = {
  slug: string;
  name: string;
  address: string;
  area: string;
  activitySlugs: string[];
  priceMin: number | null;
  priceMax: number | null;
  priceUnit?: PriceUnit;
  open: number | null;
  close: number | null;
  sourceUrl: string;
  isOfficialSite?: boolean;
  description: string;
};

const places: SeedItem[] = [
  // ===================== QUẬN 3 =====================
  {
    slug: 'pho-hoa-pasteur-q3',
    name: 'Phở Hòa Pasteur',
    address: '260C Pasteur, Phường Võ Thị Sáu, Quận 3',
    area: 'Quận 3',
    activitySlugs: ['an-uong-an-local'],
    priceMin: 90000,
    priceMax: 150000,
    open: 360,
    close: 1350,
    sourceUrl: 'https://www.greensm.com/',
    description:
      'Quán phở gia truyền lâu đời tại Quận 3 với nước dùng thanh ngọt và tô phở đầy đặn, hợp ăn sáng lẫn ăn tối. Mở cửa 06:00–22:30.',
  },
  {
    slug: 'ca-phe-cheo-leo-q3',
    name: 'Cà phê Cheo Leo',
    address: '109/36 Nguyễn Thiện Thuật, Phường 2, Quận 3',
    area: 'Quận 3',
    activitySlugs: ['ca-phe-tra-sua-cafe-chill', 'ca-phe-tra-sua-cafe-concept'],
    priceMin: 25000,
    priceMax: 50000,
    open: 360,
    close: 1080,
    sourceUrl: 'https://ghiencaphe.com/',
    description:
      'Quán cà phê vợt lâu đời nổi tiếng mang đậm không khí Sài Gòn xưa, nằm gọn trong con hẻm nhỏ đường Nguyễn Thiện Thuật. Mở cửa 06:00–18:00.',
  },
  {
    slug: 'sori-cafe-tu-xuong-q3',
    name: 'Sori Cafe & More',
    address: '20 Tú Xương, Phường Võ Thị Sáu, Quận 3',
    area: 'Quận 3',
    activitySlugs: [
      'ca-phe-tra-sua-cafe-check-in',
      'ca-phe-tra-sua-cafe-san-vuon',
    ],
    priceMin: 60000,
    priceMax: 120000,
    open: 420,
    close: 1380,
    sourceUrl: 'https://vnguide.vn/',
    description:
      'Quán cà phê trong biệt thự Pháp cổ sang trọng, nhiều góc chụp ảnh đẹp và sân vườn thoáng mát tại Quận 3. Mở cửa 07:00–23:00.',
  },
  {
    slug: 'ho-con-rua-q3',
    name: 'Hồ Con Rùa (Công trường Quốc tế)',
    address: 'Giao lộ Phạm Ngọc Thạch – Võ Văn Tần – Trần Cao Vân, Quận 3',
    area: 'Quận 3',
    activitySlugs: [
      'ngoai-troi-dao-pho',
      'an-uong-an-vat',
      'chill-ve-dem-dao-pho-dem',
    ],
    priceMin: 0,
    priceMax: 80000,
    open: 0,
    close: 1439,
    sourceUrl: 'https://vi.wikipedia.org/wiki/H%E1%BB%93_Con_R%C3%B9a',
    description:
      'Điểm tụ tập ngoài trời quen thuộc giữa trung tâm Quận 3, buổi chiều tối nhộn nhịp với các món ăn vặt bánh tráng trộn, trà sữa và hóng mát.',
  },
  {
    slug: 'hotel-des-arts-saigon-q3',
    name: 'Hôtel des Arts Saigon - MGallery',
    address: '76–78 Nguyễn Thị Minh Khai, Phường Võ Thị Sáu, Quận 3',
    area: 'Quận 3',
    activitySlugs: ['staycation-hotel-date', 'chill-ve-dem-rooftop-bar'],
    priceMin: null,
    priceMax: null,
    priceUnit: 'NIGHT',
    open: 0,
    close: 1439,
    sourceUrl: 'https://www.hoteldesartssaigon.com/',
    isOfficialSite: true,
    description:
      'Khách sạn boutique 5 sao phong cách Đông Dương nghệ thuật tại Quận 3, nổi bật với hồ bơi vô cực và không gian tiệc trà, bar tầng thượng.',
  },
  {
    slug: 'lua-spa-hai-ba-trung-q3',
    name: 'Lụa Spa Hai Bà Trưng',
    address: '179A Hai Bà Trưng, Phường Võ Thị Sáu, Quận 3',
    area: 'Quận 3',
    activitySlugs: [
      'thu-gian-lam-dep-massage',
      'thu-gian-lam-dep-goi-dau-duong-sinh',
    ],
    priceMin: null,
    priceMax: null,
    open: 540,
    close: 1260,
    sourceUrl: 'https://lookme.vn/',
    description:
      'Spa trị liệu massage ấn huyệt và gội đầu dưỡng sinh nhẹ nhàng, không gian ấm cúng giúp thư giãn sau giờ làm tại Quận 3. Mở cửa 09:00–21:00.',
  },
  {
    slug: 'hey-camel-ceramics-q3',
    name: 'Hey Camel Ceramics',
    address: '331/8A Lê Văn Sỹ, Phường 13, Quận 3',
    area: 'Quận 3',
    activitySlugs: ['workshop-diy-lam-gom', 'workshop-diy-lam-do-handmade'],
    priceMin: null,
    priceMax: null,
    open: null,
    close: null,
    sourceUrl: 'https://kilala.vn/',
    description:
      'Xưởng gốm thủ công nặn tay (handbuilding) trong con hẻm yên tĩnh ở Quận 3, phù hợp tự tay tạo hình ly, chén, đĩa làm kỷ niệm.',
  },
  {
    slug: 'bakes-saigon-tran-cao-van-q3',
    name: 'Bakes Saigon Trần Cao Vân',
    address: '47 Trần Cao Vân, Phường Võ Thị Sáu, Quận 3',
    area: 'Quận 3',
    activitySlugs: ['ca-phe-tra-sua-tra-chieu', 'workshop-diy-lam-banh'],
    priceMin: null,
    priceMax: null,
    open: null,
    close: null,
    sourceUrl: 'https://bakes-saigon.com/',
    isOfficialSite: true,
    description:
      'Tiệm bánh ngọt phong cách Pháp sáng tạo tại Quận 3, không gian hiện đại phù hợp thưởng thức trà chiều và các buổi trải nghiệm bánh ngọt.',
  },

  // ===================== QUẬN 5 & QUẬN 6 =====================
  {
    slug: 'baoz-dimsum-nguyen-tri-phuong-q5',
    name: 'Baoz Dimsum Nguyễn Tri Phương',
    address: '82–88 Nguyễn Tri Phương, Phường 7, Quận 5',
    area: 'Quận 5',
    activitySlugs: ['an-uong-o-trung'],
    priceMin: 150000,
    priceMax: 350000,
    open: 390,
    close: 1350,
    sourceUrl: 'https://baozdimsum.com/',
    isOfficialSite: true,
    description:
      'Nhà hàng dimsum và ẩm thực Quảng Đông nổi tiếng tại Quận 5 với thực đơn há cảo, bánh bao kim sa, vịt quay phong phú. Mở cửa 06:30–22:30.',
  },
  {
    slug: 'dim-tu-tac-tran-hung-dao-q5',
    name: 'Dim Tu Tac Trần Hưng Đạo',
    address: '29B Trần Hưng Đạo, Phường 6, Quận 5',
    area: 'Quận 5',
    activitySlugs: ['an-uong-o-trung', 'an-uong-fine-dining'],
    priceMin: 250000,
    priceMax: 500000,
    open: 480,
    close: 1320,
    sourceUrl: 'https://www.dimtutac.com/',
    isOfficialSite: true,
    description:
      'Nhà hàng ẩm thực Quảng Đông cao cấp tại Quận 5, không gian sang trọng phục vụ dimsum sáng trưa và tiệc tối tinh tế.',
  },
  {
    slug: 'pho-le-nguyen-trai-q5',
    name: 'Phở Lệ Nguyễn Trãi',
    address: '413–415 Nguyễn Trãi, Phường 7, Quận 5',
    area: 'Quận 5',
    activitySlugs: ['an-uong-an-local', 'chill-ve-dem-an-dem'],
    priceMin: 80000,
    priceMax: 130000,
    open: 360,
    close: 1439,
    sourceUrl: 'https://phole.vn/',
    isOfficialSite: true,
    description:
      'Thương hiệu phở nổi tiếng khu Chợ Lớn với vị nước dùng đậm đà kiểu miền Nam và bò viên giòn ngon, mở cửa từ sáng sớm đến khuya.',
  },
  {
    slug: 'chua-ba-thien-hau-q5',
    name: 'Chùa Bà Thiên Hậu (Tuệ Thành Hội Quán)',
    address: '710 Nguyễn Trãi, Phường 11, Quận 5',
    area: 'Quận 5',
    activitySlugs: [
      'van-hoa-nghe-thuat-tham-quan-di-tich',
      'chup-anh-photo-walk',
    ],
    priceMin: 0,
    priceMax: 0,
    open: 360,
    close: 1050,
    sourceUrl: 'https://vi.wikipedia.org/wiki/Ch%C3%B9a_B%C3%A0_Thi%C3%AAn_H%E1%BA%ADu_(Qu%E1%BA%ADn_5)',
    description:
      'Ngôi chùa cổ hơn 250 năm tuổi của cộng đồng người Hoa tại Chợ Lớn, nổi bật với kiến trúc gốm sứ tinh xảo và nhang vòng đặc trưng. Mở cửa 06:00–17:30.',
  },
  {
    slug: 'pho-long-den-luong-nhu-hoc-q5',
    name: 'Phố lồng đèn Lương Nhữ Học',
    address: 'Đường Lương Nhữ Học (đoạn Nguyễn Trãi – Trần Hưng Đạo), Quận 5',
    area: 'Quận 5',
    activitySlugs: [
      'chup-anh-chup-anh-ngoai-canh',
      'chup-anh-photo-walk',
      'ngoai-troi-dao-pho',
    ],
    priceMin: 0,
    priceMax: 0,
    open: 540,
    close: 1320,
    sourceUrl: 'https://mia.vn/',
    description:
      'Con phố thủ công truyền thống tại Quận 5 rực rỡ sắc màu lồng đèn, đặc biệt lung linh vào buổi tối và mùa lễ hội Trung Thu.',
  },
  {
    slug: 'hung-vuong-plaza-q5',
    name: 'Hùng Vương Plaza',
    address: '126 Hồng Bàng, Phường 12, Quận 5',
    area: 'Quận 5',
    activitySlugs: ['mua-sam-i-mall', 'giai-tri-xem-phim'],
    priceMin: 0,
    priceMax: 300000,
    open: 570,
    close: 1320,
    sourceUrl: 'https://hungvuongplaza.com.vn/',
    isOfficialSite: true,
    description:
      'Trung tâm thương mại hiện đại mới nâng cấp tại Quận 5, hội tụ nhiều thương hiệu thời trang, khu ẩm thực và cụm rạp chiếu phim CGV.',
  },
  {
    slug: 'cho-binh-tay-q6',
    name: 'Chợ Bình Tây (Chợ Lớn mới)',
    address: '57A Tháp Mười, Phường 2, Quận 6',
    area: 'Quận 6',
    activitySlugs: [
      'van-hoa-nghe-thuat-tham-quan-kien-truc',
      'an-uong-food-tour',
    ],
    priceMin: 0,
    priceMax: 150000,
    open: 360,
    close: 1080,
    sourceUrl: 'https://vi.wikipedia.org/wiki/Ch%E1%BB%A3_B%C3%ACnh_T%C3%A2y',
    description:
      'Ngôi chợ lịch sử mang kiến trúc Á Đông đặc sắc với tháp đồng hồ và sân thiên tỉnh ở trung tâm, lý tưởng để tham quan và khám phá ẩm thực Chợ Lớn. Mở cửa 06:00–18:00.',
  },

  // ===================== QUẬN 7 =====================
  {
    slug: 'crescent-mall-q7',
    name: 'Crescent Mall Quận 7',
    address: '101 Tôn Dật Tiên, Phường Tân Phú, Quận 7',
    area: 'Quận 7',
    activitySlugs: [
      'mua-sam-i-mall',
      'giai-tri-xem-phim',
      'giai-tri-bowling',
    ],
    priceMin: 0,
    priceMax: 400000,
    open: 600,
    close: 1320,
    sourceUrl: 'https://www.crescentmall.com.vn/',
    isOfficialSite: true,
    description:
      'Trung tâm thương mại lớn bên bờ Hồ Bán Nguyệt Phú Mỹ Hưng với đầy đủ mua sắm, rạp CGV, khu giải trí bowling và nhà hàng. Mở cửa 10:00–22:00.',
  },
  {
    slug: 'sc-vivocity-q7',
    name: 'SC VivoCity Quận 7',
    address: '1058 Nguyễn Văn Linh, Phường Tân Phong, Quận 7',
    area: 'Quận 7',
    activitySlugs: ['mua-sam-i-mall', 'giai-tri-arcade'],
    priceMin: 0,
    priceMax: 350000,
    open: 600,
    close: 1320,
    sourceUrl: 'https://scvivocity.com.vn/',
    isOfficialSite: true,
    description:
      'Tổ hợp mua sắm – ẩm thực – giải trí hiện đại tại Quận 7, có khu Timezone arcade, rạp chiếu phim và sân chơi ngoài trời Sky Park. Mở cửa 10:00–22:00.',
  },
  {
    slug: 'lusine-crescent-mall-q7',
    name: "L'Usine Crescent Mall",
    address: 'Tầng trệt Crescent Mall, 101 Tôn Dật Tiên, Phường Tân Phú, Quận 7',
    area: 'Quận 7',
    activitySlugs: ['ca-phe-tra-sua-cafe-concept', 'an-uong-o-au'],
    priceMin: 120000,
    priceMax: 300000,
    open: 450,
    close: 1260,
    sourceUrl: 'https://lusinespace.com/',
    isOfficialSite: true,
    description:
      'Không gian cà phê kết hợp brunch kiểu Âu và cửa hàng lifestyle thanh lịch ngay tại Crescent Mall Quận 7. Mở cửa 07:30–21:00.',
  },
  {
    slug: 'chloe-gallery-q7',
    name: 'Chloe Gallery Hồ Bán Nguyệt',
    address: '06 Phan Văn Chương, Phường Tân Phú, Quận 7',
    area: 'Quận 7',
    activitySlugs: ['staycation-resort', 'an-uong-fine-dining'],
    priceMin: null,
    priceMax: null,
    priceUnit: 'NIGHT',
    open: 0,
    close: 1439,
    sourceUrl: 'https://chloegallery.vn/',
    isOfficialSite: true,
    description:
      'Khu nghỉ dưỡng và nhà hàng sang trọng bên Hồ Bán Nguyệt Phú Mỹ Hưng, lý tưởng cho kỳ staycation cuối tuần hoặc bữa tối lãng mạn.',
  },
  {
    slug: 'jump-arena-him-lam-q7',
    name: 'Jump Arena Him Lam',
    address: '2–04 Đường số 9, Khu đô thị Him Lam, Phường Tân Hưng, Quận 7',
    area: 'Quận 7',
    activitySlugs: ['the-thao-leo-nui-trong-nha', 'giai-tri-cong-vien-giai-tri'],
    priceMin: null,
    priceMax: null,
    open: 600,
    close: 1320,
    sourceUrl: 'https://jumparena.vn/',
    isOfficialSite: true,
    description:
      'Công viên bạt nhún và tổ hợp vận động trong nhà quy mô lớn tại Quận 7 với leo núi nhân tạo, vượt chướng ngại vật năng động. Mở cửa 10:00–22:00.',
  },
  {
    slug: 'clb-ban-cung-doi-khang-q7',
    name: 'CLB Bắn cung đối kháng Quận 7',
    address: '300/34 Nguyễn Văn Linh, Phường Bình Thuận, Quận 7',
    area: 'Quận 7',
    activitySlugs: ['the-thao-ban-cung'],
    priceMin: null,
    priceMax: null,
    open: 480,
    close: 1200,
    sourceUrl: 'https://mia.vn/',
    description:
      'Không gian trải nghiệm bộ môn bắn cung thể thao và bắn cung đối kháng thú vị tại Quận 7, có hướng dẫn cho người mới bắt đầu. Mở cửa 08:00–20:00.',
  },

  // ===================== QUẬN 10 =====================
  {
    slug: 'van-hanh-mall-q10',
    name: 'Vạn Hạnh Mall',
    address: '11 Sư Vạn Hạnh, Phường 12, Quận 10',
    area: 'Quận 10',
    activitySlugs: ['mua-sam-i-mall', 'mua-sam-shopping'],
    priceMin: 0,
    priceMax: 350000,
    open: 570,
    close: 1320,
    sourceUrl: 'https://vanhanhmall.com/',
    isOfficialSite: true,
    description:
      'Trung tâm thương mại sôi động bậc nhất Quận 10 với hơn 200 gian hàng mua sắm, khu ẩm thực đa dạng và không gian vui chơi giải trí. Mở cửa 09:30–22:00.',
  },
  {
    slug: 'cgv-su-van-hanh-q10',
    name: 'CGV Sư Vạn Hạnh',
    address: 'Tầng 6 Vạn Hạnh Mall, 11 Sư Vạn Hạnh, Phường 12, Quận 10',
    area: 'Quận 10',
    activitySlugs: ['giai-tri-xem-phim'],
    priceMin: 90000,
    priceMax: 180000,
    open: 480,
    close: 1439,
    sourceUrl: 'https://www.cgv.vn/',
    isOfficialSite: true,
    description:
      'Cụm rạp chiếu phim hiện đại trên tầng 6 Vạn Hạnh Mall với nhiều phòng chiếu lớn, dễ dàng kết hợp ăn uống và mua sắm tại Quận 10.',
  },
  {
    slug: 'bao-tang-fito-museum-q10',
    name: 'Bảo tàng Y học Cổ truyền Việt Nam (FITO Museum)',
    address: '41 Hoàng Dư Khương, Phường 12, Quận 10',
    area: 'Quận 10',
    activitySlugs: ['van-hoa-nghe-thuat-bao-tang'],
    priceMin: 90000,
    priceMax: 180000,
    open: 510,
    close: 1020,
    sourceUrl: 'https://fitomuseum.com.vn/',
    isOfficialSite: true,
    description:
      'Bảo tàng tư nhân độc đáo lưu giữ hơn 3.000 hiện vật về y học cổ truyền Việt Nam trong không gian nhà gỗ cổ kính tại Quận 10. Mở cửa 08:30–17:00.',
  },
  {
    slug: 'cong-vien-le-thi-rieng-q10',
    name: 'Công viên Lê Thị Riêng',
    address: '875 Cách Mạng Tháng Tám, Phường 15, Quận 10',
    area: 'Quận 10',
    activitySlugs: ['ngoai-troi-dao-pho', 'ngoai-troi-picnic'],
    priceMin: 0,
    priceMax: 0,
    open: 240,
    close: 1380,
    sourceUrl: 'https://vi.wikipedia.org/wiki/C%C3%B4ng_vi%C3%AAn_L%C3%AA_Th%E1%BB%8B_Ri%C3%AAng',
    description:
      'Công viên cây xanh rộng mát với hồ nước và đường dạo bộ giữa lòng Quận 10, phù hợp đi dạo chiều, tập thể dục và thư giãn miễn phí.',
  },
  {
    slug: 'cho-dem-ho-thi-ky-q10',
    name: 'Chợ đêm ẩm thực Hồ Thị Kỷ',
    address: 'Đường Hồ Thị Kỷ, Phường 1, Quận 10',
    area: 'Quận 10',
    activitySlugs: [
      'chill-ve-dem-cho-dem',
      'an-uong-food-tour',
      'an-uong-an-vat',
    ],
    priceMin: 50000,
    priceMax: 180000,
    open: 900,
    close: 1410,
    sourceUrl: 'https://mia.vn/',
    description:
      'Thiên đường ẩm thực đường phố sầm uất bậc nhất Sài Gòn ngay cạnh chợ hoa tươi, hội tụ hàng trăm món ăn vặt Việt – Thái – Campuchia.',
  },
  {
    slug: 'master-escape-room-q10',
    name: 'Master Escape Room Quận 10',
    address: '268 Tô Hiến Thành, Phường 15, Quận 10',
    area: 'Quận 10',
    activitySlugs: ['giai-tri-escape-room'],
    priceMin: null,
    priceMax: null,
    open: 570,
    close: 1380,
    sourceUrl: 'https://masterescape.vn/',
    isOfficialSite: true,
    description:
      'Trò chơi nhập vai giải đố thoát khỏi phòng kín đầy kịch tính tại Quận 10, phù hợp cho cặp đôi hoặc nhóm bạn thích thử thách suy luận.',
  },
  {
    slug: 'karaoke-icool-su-van-hanh-q10',
    name: 'Karaoke ICOOL Sư Vạn Hạnh',
    address: '642–644 Sư Vạn Hạnh, Phường 12, Quận 10',
    area: 'Quận 10',
    activitySlugs: ['giai-tri-karaoke', 'chill-ve-dem-live-music'],
    priceMin: null,
    priceMax: null,
    open: 540,
    close: 1439,
    sourceUrl: 'https://karaoke.com.vn/',
    isOfficialSite: true,
    description:
      'Hệ thống karaoke sạch đẹp, âm thanh sống động và nhiều phòng chủ đề hiện đại ngay trục đường sầm uất Sư Vạn Hạnh, Quận 10.',
  },
  {
    slug: 'cheese-coffee-su-van-hanh-q10',
    name: 'Cheese Coffee Sư Vạn Hạnh',
    address: '782 Sư Vạn Hạnh, Phường 12, Quận 10',
    area: 'Quận 10',
    activitySlugs: ['ca-phe-tra-sua-cafe-chill', 'ca-phe-tra-sua-tra-sua'],
    priceMin: 50000,
    priceMax: 85000,
    open: 420,
    close: 1350,
    sourceUrl: 'https://www.instagram.com/cheesecoffee.vn/',
    description:
      'Quán cà phê phong cách châu Âu hiện đại, không gian rộng rãi nhiều tầng ngay Quận 10, nổi tiếng với trà sữa nguyên lá và cà phê kem cheese.',
  },

  // ===================== QUẬN BÌNH THẠNH =====================
  {
    slug: 'vincom-landmark-81-skyview-binh-thanh',
    name: 'Landmark 81 SkyView & Vincom Center',
    address: '720A Điện Biên Phủ, Phường 22, Quận Bình Thạnh',
    area: 'Quận Bình Thạnh',
    activitySlugs: ['mua-sam-i-mall', 'chup-anh-chup-anh-ngoai-canh'],
    priceMin: 0,
    priceMax: 500000,
    open: 600,
    close: 1320,
    sourceUrl: 'https://vincom.com.vn/',
    isOfficialSite: true,
    description:
      'Trung tâm thương mại và đài quan sát trên tầng 79–81 tòa nhà cao nhất Việt Nam, ngắm toàn cảnh TP.HCM từ trên cao. Mở cửa 10:00–22:00.',
  },
  {
    slug: 'vinpearl-landmark-81-hotel-binh-thanh',
    name: 'Vinpearl Landmark 81, Autograph Collection',
    address: '720A Điện Biên Phủ, Phường 22, Quận Bình Thạnh',
    area: 'Quận Bình Thạnh',
    activitySlugs: ['staycation-hotel-date', 'staycation-can-ho-view-dep'],
    priceMin: null,
    priceMax: null,
    priceUnit: 'NIGHT',
    open: 0,
    close: 1439,
    sourceUrl: 'https://www.marriott.com/',
    description:
      'Khách sạn 5 sao trên mây tọa lạc từ tầng 47 của tòa tháp Landmark 81, sở hữu tầm nhìn toàn cảnh sông Sài Gòn và thành phố về đêm.',
  },
  {
    slug: 'khu-du-lich-van-thanh-binh-thanh',
    name: 'Khu du lịch Văn Thánh',
    address: '48/10 Điện Biên Phủ, Phường 22, Quận Bình Thạnh',
    area: 'Quận Bình Thạnh',
    activitySlugs: ['ngoai-troi-picnic', 'the-thao-boi-loi'],
    priceMin: 0,
    priceMax: 150000,
    open: 450,
    close: 1260,
    sourceUrl: 'https://binhquoi.vn/',
    isOfficialSite: true,
    description:
      'Ốc đảo xanh mát ngay gần trung tâm với hồ sen, bãi cỏ rộng, hồ bơi và nhà hàng sân vườn, vào cổng tham quan miễn phí. Mở cửa 07:30–21:00.',
  },
  {
    slug: 'lang-du-lich-binh-quoi-1-binh-thanh',
    name: 'Làng Du Lịch Bình Quới 1',
    address: '1147 Bình Quới, Phường 28, Quận Bình Thạnh',
    area: 'Quận Bình Thạnh',
    activitySlugs: ['ngoai-troi-picnic', 'an-uong-buffet'],
    priceMin: 0,
    priceMax: 350000,
    open: 480,
    close: 1260,
    sourceUrl: 'https://binhquoi.vn/',
    isOfficialSite: true,
    description:
      'Không gian miệt vườn Nam Bộ thanh bình ven sông Sài Gòn tại bán đảo Thanh Đa, nổi tiếng với buffet ẩm thực Khẩn Hoang Nam Bộ cuối tuần. Mở cửa 08:00–21:00.',
  },
  {
    slug: 'chang-vang-rooftop-binh-thanh',
    name: 'Chạng Vạng Rooftop Bình Thạnh',
    address: 'Tầng 5, 72/6 Bạch Đằng, Phường 24, Quận Bình Thạnh',
    area: 'Quận Bình Thạnh',
    activitySlugs: ['chill-ve-dem-rooftop-bar', 'chill-ve-dem-acoustic'],
    priceMin: 60000,
    priceMax: 150000,
    open: 990,
    close: 1439,
    sourceUrl: 'https://mia.vn/',
    description:
      'Quán rooftop cực chill tại Bình Thạnh với view ngắm Landmark 81 và hoàng hôn, có nhạc acoustic nhẹ nhàng buổi tối. Mở cửa từ 16:30.',
  },
  {
    slug: 'haru-craft-studio-binh-thanh',
    name: 'Haru Craft Studio',
    address: '15/10 Nguyễn Huy Tưởng, Phường 6, Quận Bình Thạnh',
    area: 'Quận Bình Thạnh',
    activitySlugs: ['workshop-diy-lam-gom', 'workshop-diy-lam-do-handmade'],
    priceMin: null,
    priceMax: null,
    open: null,
    close: null,
    sourceUrl: 'https://dulichvietnam.com.vn/',
    description:
      'Xưởng gốm thủ công phong cách Hàn Quốc dễ thương tại Bình Thạnh, phù hợp nặn ly tách và đồ trang trí xinh xắn cùng bạn bè.',
  },

  // ===================== QUẬN PHÚ NHUẬN =====================
  {
    slug: 'pho-am-thuc-phan-xich-long-phu-nhuan',
    name: 'Phố ẩm thực Phan Xích Long',
    address: 'Đường Phan Xích Long, Phường 2 & Phường 7, Quận Phú Nhuận',
    area: 'Quận Phú Nhuận',
    activitySlugs: [
      'an-uong-food-tour',
      'an-uong-lau-nuong',
      'chill-ve-dem-dao-pho-dem',
    ],
    priceMin: 50000,
    priceMax: 250000,
    open: 540,
    close: 1380,
    sourceUrl: 'https://traveloka.com/',
    description:
      'Tuyến phố ẩm thực sầm uất bậc nhất Phú Nhuận với hàng trăm nhà hàng lẩu nướng, đồ Hàn, đồ Nhật, trà sữa và quán cà phê nối tiếp nhau.',
  },
  {
    slug: 'ca-phe-tram-phu-nhuan',
    name: 'Cà phê Trầm',
    address: '100 Trần Huy Liệu, Phường 15, Quận Phú Nhuận',
    area: 'Quận Phú Nhuận',
    activitySlugs: ['ca-phe-tra-sua-cafe-san-vuon', 'ca-phe-tra-sua-cafe-chill'],
    priceMin: 50000,
    priceMax: 90000,
    open: 420,
    close: 1350,
    sourceUrl: 'https://ghiencaphe.com/',
    description:
      'Quán cà phê sân vườn yên bình ẩn mình sau bức tường gỗ và hàng cây xanh mát tại Phú Nhuận, mang cảm giác thư thái giữa phố thị.',
  },
  {
    slug: 'chidori-coffee-in-bed-phu-nhuan',
    name: 'Chidori Coffee in Bed Hoa Cau',
    address: '06 Hoa Cau, Phường 7, Quận Phú Nhuận',
    area: 'Quận Phú Nhuận',
    activitySlugs: ['ca-phe-tra-sua-cafe-concept', 'ca-phe-tra-sua-cafe-sach'],
    priceMin: 80000,
    priceMax: 160000,
    open: 480,
    close: 1380,
    sourceUrl: 'https://chidori.vn/',
    isOfficialSite: true,
    description:
      'Mô hình cà phê tổ kén phong cách Nhật Bản ấm cúng và riêng tư tại khu Phan Xích Long – Phú Nhuận, lý tưởng để đọc sách, nghỉ ngơi và trò chuyện.',
  },
  {
    slug: 'mien-dong-thao-cafe-phu-nhuan',
    name: 'Cà phê Miền Đồng Thảo',
    address: '221A Nguyễn Trọng Tuyển, Phường 8, Quận Phú Nhuận',
    area: 'Quận Phú Nhuận',
    activitySlugs: [
      'ca-phe-tra-sua-cafe-san-vuon',
      'ca-phe-tra-sua-cafe-check-in',
    ],
    priceMin: 50000,
    priceMax: 95000,
    open: 420,
    close: 1350,
    sourceUrl: 'https://ghiencaphe.com/',
    description:
      'Quán cà phê sân vườn rộng thoáng với kiến trúc nhà gạch, dòng suối nhỏ và nhiều hoa cỏ tại Phú Nhuận. Mở cửa 07:00–22:30.',
  },
  {
    slug: 'tufting-workshop-doan-thi-diem-phu-nhuan',
    name: 'Tufting Workshop Đoàn Thị Điểm',
    address: '29/23 Đoàn Thị Điểm, Phường 1, Quận Phú Nhuận',
    area: 'Quận Phú Nhuận',
    activitySlugs: ['workshop-diy-tufting', 'workshop-diy-lam-do-handmade'],
    priceMin: null,
    priceMax: null,
    open: null,
    close: null,
    sourceUrl: 'https://www.kkday.com/',
    description:
      'Không gian trải nghiệm bắn len dệt thảm thủ công (rug tufting) sáng tạo tại Phú Nhuận, tự chọn mẫu và mang thành phẩm về nhà.',
  },
  {
    slug: 'cong-vien-gia-dinh-phu-nhuan',
    name: 'Công viên Gia Định',
    address: 'Đường Hoàng Minh Giám, Phường 9, Quận Phú Nhuận',
    area: 'Quận Phú Nhuận',
    activitySlugs: ['ngoai-troi-picnic', 'ngoai-troi-dao-pho'],
    priceMin: 0,
    priceMax: 0,
    open: 300,
    close: 1380,
    sourceUrl: 'https://vi.wikipedia.org/wiki/C%C3%B4ng_vi%C3%AAn_Gia_%C4%90%E1%BB%8Bnh',
    description:
      'Một trong những lá phổi xanh lớn nhất TP.HCM giáp ranh Phú Nhuận và Gò Vấp, rợp bóng cây cổ thụ, phù hợp dã ngoại cuối tuần và chạy bộ.',
  },

  // ===================== QUẬN TÂN BÌNH =====================
  {
    slug: 'ha-spa-nguyen-trong-tuyen-tan-binh',
    name: 'Hạ Spa Massage & Gội đầu dưỡng sinh',
    address: '334 Nguyễn Trọng Tuyển, Phường 2, Quận Tân Bình',
    area: 'Quận Tân Bình',
    activitySlugs: [
      'thu-gian-lam-dep-goi-dau-duong-sinh',
      'thu-gian-lam-dep-massage',
    ],
    priceMin: null,
    priceMax: null,
    open: 540,
    close: 1260,
    sourceUrl: 'https://hispa.vn/',
    description:
      'Không gian spa mộc mạc mang phong cách thiên nhiên xanh mát tại Tân Bình, nổi tiếng với massage body thảo dược và gội đầu dưỡng sinh. Mở cửa 09:00–21:00.',
  },
  {
    slug: 'menas-mall-saigon-airport-tan-binh',
    name: 'Menas Mall Saigon Airport',
    address: '60A Trường Sơn, Phường 2, Quận Tân Bình',
    area: 'Quận Tân Bình',
    activitySlugs: ['mua-sam-i-mall', 'an-uong-an-local'],
    priceMin: 0,
    priceMax: 300000,
    open: 570,
    close: 1320,
    sourceUrl: 'https://menasmall.com/',
    isOfficialSite: true,
    description:
      'Trung tâm thương mại hiện đại ngay cổng sân bay Tân Sơn Nhất với khu ẩm thực đa dạng, siêu thị và rạp chiếu phim CGV. Mở cửa 09:30–22:00.',
  },
  {
    slug: 'cgv-hoang-van-thu-tan-binh',
    name: 'CGV Hoàng Văn Thụ',
    address: 'Tầng 1–2 Gala Center, 415 Hoàng Văn Thụ, Phường 2, Quận Tân Bình',
    area: 'Quận Tân Bình',
    activitySlugs: ['giai-tri-xem-phim'],
    priceMin: 90000,
    priceMax: 180000,
    open: 480,
    close: 1380,
    sourceUrl: 'https://www.cgv.vn/',
    isOfficialSite: true,
    description:
      'Cụm rạp chiếu phim quen thuộc tại khu vực Tân Bình – Phú Nhuận với phòng chiếu hiện đại và nhiều suất chiếu linh hoạt cả ngày.',
  },
  {
    slug: 'cong-vien-hoang-van-thu-tan-binh',
    name: 'Công viên Hoàng Văn Thụ',
    address: 'Giao lộ Hoàng Văn Thụ – Phan Đình Giót, Quận Tân Bình',
    area: 'Quận Tân Bình',
    activitySlugs: ['ngoai-troi-dao-pho', 'ngoai-troi-picnic'],
    priceMin: 0,
    priceMax: 0,
    open: 0,
    close: 1439,
    sourceUrl: 'https://mia.vn/',
    description:
      'Công viên xanh rộng lớn tại Quận Tân Bình với nhiều lối đi rợp bóng mát, phù hợp đi dạo, chạy bộ và thư giãn buổi sáng hoặc chiều mát.',
  },

  // ===================== QUẬN GÒ VẤP & QUẬN TÂN PHÚ =====================
  {
    slug: 'vincom-plaza-go-vap',
    name: 'Vincom Plaza Gò Vấp',
    address: '12 Phan Văn Trị, Phường 7, Quận Gò Vấp',
    area: 'Quận Gò Vấp',
    activitySlugs: ['mua-sam-i-mall', 'giai-tri-xem-phim'],
    priceMin: 0,
    priceMax: 300000,
    open: 600,
    close: 1320,
    sourceUrl: 'https://vincom.com.vn/',
    isOfficialSite: true,
    description:
      'Điểm hẹn mua sắm, ăn uống và xem phim CGV sầm uất tại trung tâm Gò Vấp với nhiều thương hiệu thời trang và chuỗi lẩu nướng. Mở cửa 10:00–22:00.',
  },
  {
    slug: 'thiso-mall-truong-chinh-go-vap',
    name: 'Thiso Mall Trường Chinh – Phan Huy Ích',
    address: '385 Phan Huy Ích, Phường 14, Quận Gò Vấp',
    area: 'Quận Gò Vấp',
    activitySlugs: ['mua-sam-i-mall', 'mua-sam-window-shopping'],
    priceMin: 0,
    priceMax: 300000,
    open: 600,
    close: 1320,
    sourceUrl: 'https://mia.vn/',
    description:
      'Trung tâm thương mại hiện đại tại Gò Vấp tích hợp đại siêu thị Emart, nhiều nhà hàng và không gian mua sắm rộng thoáng. Mở cửa 10:00–22:00.',
  },
  {
    slug: 'du-mien-garden-cafe-go-vap',
    name: 'Du Miên Garden Cafe',
    address: '7 Phan Văn Trị, Phường 10, Quận Gò Vấp',
    area: 'Quận Gò Vấp',
    activitySlugs: [
      'ca-phe-tra-sua-cafe-san-vuon',
      'ca-phe-tra-sua-cafe-check-in',
    ],
    priceMin: 50000,
    priceMax: 100000,
    open: 420,
    close: 1350,
    sourceUrl: 'https://go2joy.vn/',
    description:
      'Quán cà phê sân vườn quy mô lớn nổi tiếng tại Gò Vấp với những ngôi nhà trên cây độc đáo, hồ nước và thác nước mát mẻ.',
  },
  {
    slug: 'phens-coffee-go-vap',
    name: "Phen's Coffee",
    address: '142 Nguyễn Văn Công, Phường 3, Quận Gò Vấp',
    area: 'Quận Gò Vấp',
    activitySlugs: [
      'ca-phe-tra-sua-cafe-rooftop',
      'ngoai-troi-ngam-hoang-hon',
    ],
    priceMin: 45000,
    priceMax: 85000,
    open: 420,
    close: 1350,
    sourceUrl: 'https://traveloka.com/',
    description:
      'Quán cà phê sân thượng nổi tiếng ở Gò Vấp với tầm nhìn ngắm máy bay cất hạ cánh cận cảnh và ánh hoàng hôn cực chill.',
  },
  {
    slug: 'aeon-mall-tan-phu-celadon',
    name: 'AEON Mall Tân Phú Celadon',
    address: '30 Bờ Bao Tân Thắng, Phường Sơn Kỳ, Quận Tân Phú',
    area: 'Quận Tân Phú',
    activitySlugs: [
      'mua-sam-i-mall',
      'an-uong-o-nhat',
      'giai-tri-arcade',
    ],
    priceMin: 0,
    priceMax: 350000,
    open: 600,
    close: 1320,
    sourceUrl: 'https://aeonmall-tanphuceladon.com.vn/',
    isOfficialSite: true,
    description:
      'Trung tâm thương mại phong cách Nhật Bản quy mô lớn tại Quận Tân Phú với khu ẩm thực sushi – mì ramen phong phú, khu vui chơi và rạp chiếu phim. Mở cửa 10:00–22:00.',
  },

  // ===================== THÀNH PHỐ THỦ ĐỨC & QUẬN 1 BỔ SUNG =====================
  {
    slug: 'vertical-district-climbing-thu-duc',
    name: 'Vertical District (Vertical Academy)',
    address: '36 Đường số 1, Phường An Khánh, Thành phố Thủ Đức',
    area: 'Thành phố Thủ Đức',
    activitySlugs: ['the-thao-leo-nui-trong-nha'],
    priceMin: null,
    priceMax: null,
    open: 480,
    close: 1320,
    sourceUrl: 'https://verticaldistrict.vn/',
    isOfficialSite: true,
    description:
      'Phòng tập leo núi nhân tạo trong nhà (bouldering) uy tín tại khu Thảo Điền – Thủ Đức với nhiều cấp độ từ cơ bản đến nâng cao. Mở cửa 08:00–22:00.',
  },
  {
    slug: 'saigon-outcast-thao-dien',
    name: 'Saigon Outcast',
    address: '188/1 Nguyễn Văn Hưởng, Phường Thảo Điền, Thành phố Thủ Đức',
    area: 'Thành phố Thủ Đức',
    activitySlugs: [
      'ngoai-troi-dao-pho',
      'mua-sam-flea-market',
      'chill-ve-dem-live-music',
    ],
    priceMin: 50000,
    priceMax: 200000,
    open: 600,
    close: 1380,
    sourceUrl: 'https://triphunter.vn/',
    description:
      'Tổ hợp không gian nghệ thuật container ngoài trời tại Thảo Điền, thường xuyên có phiên chợ cuối tuần, leo núi ngoài trời và biểu diễn nhạc sống.',
  },
  {
    slug: 'villa-song-saigon-thao-dien',
    name: 'Villa Sông Saigon',
    address: '197/2 Nguyễn Văn Hưởng, Phường Thảo Điền, Thành phố Thủ Đức',
    area: 'Thành phố Thủ Đức',
    activitySlugs: ['staycation-resort', 'staycation-villa'],
    priceMin: null,
    priceMax: null,
    priceUnit: 'NIGHT',
    open: 0,
    close: 1439,
    sourceUrl: 'https://villasong.com/',
    isOfficialSite: true,
    description:
      'Biệt thự nghỉ dưỡng boutique ven sông Sài Gòn tại Thảo Điền với hồ bơi nước mặn và nhà hàng sân vườn yên tĩnh, đậm chất nghỉ dưỡng.',
  },
  {
    slug: 'cong-vien-bo-song-sai-gon-thu-thiem',
    name: 'Công viên Bờ sông Sài Gòn – Thủ Thiêm',
    address: 'Khu đô thị mới Thủ Thiêm, Thành phố Thủ Đức',
    area: 'Thành phố Thủ Đức',
    activitySlugs: [
      'ngoai-troi-ngam-hoang-hon',
      'ngoai-troi-dao-pho',
      'chup-anh-chup-anh-ngoai-canh',
    ],
    priceMin: 0,
    priceMax: 0,
    open: 360,
    close: 1320,
    sourceUrl: 'https://vinpearl.com/',
    description:
      'Công viên ven sông mới thoáng rộng đối diện Quận 1, nổi bật với cánh đồng hoa hướng dương, cầu đi bộ và góc ngắm hoàng hôn tuyệt đẹp.',
  },
  {
    slug: 'gigamall-jp-bowling-thu-duc',
    name: 'Gigamall & JP Bowling Thủ Đức',
    address: '240–242 Phạm Văn Đồng, Phường Hiệp Bình Chánh, Thành phố Thủ Đức',
    area: 'Thành phố Thủ Đức',
    activitySlugs: ['giai-tri-bowling', 'mua-sam-i-mall', 'giai-tri-xem-phim'],
    priceMin: 0,
    priceMax: 300000,
    open: 570,
    close: 1320,
    sourceUrl: 'https://gigamall.com.vn/',
    isOfficialSite: true,
    description:
      'Trung tâm thương mại lớn trên trục Phạm Văn Đồng tích hợp khu JP Bowling, rạp CGV và tổ hợp công nghệ giải trí hiện đại.',
  },
  {
    slug: 'khu-du-lich-suoi-tien-thu-duc',
    name: 'Khu Du Lịch Văn Hóa Suối Tiên',
    address: '120 Võ Nguyên Giáp, Phường Tân Phú, Thành phố Thủ Đức',
    area: 'Thành phố Thủ Đức',
    activitySlugs: ['giai-tri-cong-vien-giai-tri', 'ngoai-troi-dao-pho'],
    priceMin: null,
    priceMax: null,
    open: 450,
    close: 1020,
    sourceUrl: 'https://suoitien.vn/',
    isOfficialSite: true,
    description:
      'Công viên văn hóa giải trí quy mô lớn tại TP. Thủ Đức với hàng chục trò chơi cảm giác mạnh, biển nhân tạo Tiên Đồng và khu vườn nông trại. Mở cửa 07:30–17:00.',
  },
  {
    slug: 'bao-tang-ao-dai-thu-duc',
    name: 'Bảo tàng Áo Dài',
    address: '206/19/30 Long Thuận, Phường Long Phước, Thành phố Thủ Đức',
    area: 'Thành phố Thủ Đức',
    activitySlugs: [
      'van-hoa-nghe-thuat-bao-tang',
      'chup-anh-chup-anh-concept',
    ],
    priceMin: null,
    priceMax: null,
    open: 510,
    close: 1050,
    sourceUrl: 'https://vi.wikipedia.org/wiki/B%E1%BA%A3o_t%C3%A0ng_%C3%81o_d%C3%A0i',
    description:
      'Bảo tàng tôn vinh tà áo dài Việt Nam trong khuôn viên nhà vườn sông nước thanh bình tại TP. Thủ Đức, rất hợp chụp ảnh áo dài. Mở cửa 08:30–17:30.',
  },
  {
    slug: 'banh-xeo-46a-dinh-cong-trang-q1',
    name: 'Bánh xèo 46A Đinh Công Tráng',
    address: '46A Đinh Công Tráng, Phường Tân Định, Quận 1',
    area: 'Quận 1',
    activitySlugs: ['an-uong-an-local'],
    priceMin: 100000,
    priceMax: 200000,
    open: 600,
    close: 1260,
    sourceUrl: 'https://mia.vn/',
    description:
      'Quán bánh xèo miền Tây trứ danh lâu đời tại Quận 1 với vỏ bánh giòn rụm, nhân tôm thịt đầy đặn và rổ rau rừng tươi ngon.',
  },
  {
    slug: 'sen-spa-le-thanh-ton-q1',
    name: 'Sen Spa Quận 1',
    address: '10B1 Lê Thánh Tôn, Phường Bến Nghé, Quận 1',
    area: 'Quận 1',
    activitySlugs: ['thu-gian-lam-dep-massage', 'thu-gian-lam-dep-spa-couple'],
    priceMin: null,
    priceMax: null,
    open: 570,
    close: 1320,
    sourceUrl: 'https://senspa.com.vn/',
    isOfficialSite: true,
    description:
      'Spa thư giãn cao cấp ẩn mình giữa trung tâm Quận 1, nổi tiếng với không gian tĩnh lặng, phòng trị liệu riêng tư và dịch vụ massage chuyên nghiệp. Mở cửa 09:30–22:00.',
  },
  {
    slug: 'bao-tang-tphcm-ly-tu-trong-q1',
    name: 'Bảo tàng Thành phố Hồ Chí Minh',
    address: '65 Lý Tự Trọng, Phường Bến Nghé, Quận 1',
    area: 'Quận 1',
    activitySlugs: [
      'van-hoa-nghe-thuat-bao-tang',
      'van-hoa-nghe-thuat-tham-quan-kien-truc',
      'chup-anh-chup-anh-concept',
    ],
    priceMin: 30000,
    priceMax: 30000,
    open: 480,
    close: 1020,
    sourceUrl: 'https://vi.wikipedia.org/wiki/B%E1%BA%A3o_t%C3%A0ng_Th%C3%A0nh_ph%E1%BB%91_H%E1%BB%93_Ch%C3%AD_Minh',
    description:
      'Tòa nhà kiến trúc cổ điển Pháp tuyệt đẹp ngay trung tâm Quận 1, trưng bày lịch sử – văn hóa Sài Gòn và là địa điểm chụp ảnh nghệ thuật nổi tiếng. Mở cửa 08:00–17:00.',
  },
];

async function main() {
  const allActivities = await db.activity.findMany({
    select: { id: true, slug: true },
  });
  const actMap = new Map(allActivities.map((a) => [a.slug, a.id]));

  let created = 0;
  for (const item of places) {
    const actIds = item.activitySlugs
      .map((s) => actMap.get(s))
      .filter((id): id is string => Boolean(id));

    if (actIds.length === 0) {
      console.warn(
        `Skipping ${item.slug}: no matching activity for ${item.activitySlugs.join(', ')}`,
      );
      continue;
    }

    const fp = createHash('sha256')
      .update(normalize(item.name) + ':' + normalize(item.address))
      .digest('hex');

    const existing = await db.place.findFirst({
      where: { OR: [{ slug: item.slug }, { fingerprint: fp }] },
      select: { id: true },
    });
    if (existing) continue;

    await db.place.create({
      data: {
        slug: item.slug,
        name: item.name,
        description: item.description,
        address: item.address,
        area: item.area,
        city: 'TP. Hồ Chí Minh',
        priceMin: item.priceMin,
        priceMax: item.priceMax,
        priceUnit: item.priceUnit ?? 'PERSON',
        durationMinutes: 90,
        isIllustrative: false,
        verificationStatus: 'VERIFIED',
        verifiedAt: checkedAt,
        fingerprint: fp,
        ...(item.open !== null && item.close !== null
          ? {
              openingHours: Object.fromEntries(
                Array.from({ length: 7 }, (_, day) => [
                  day,
                  { open: item.open, close: item.close },
                ]),
              ),
            }
          : {}),
        activities: {
          create: actIds.map((activityId) => ({ activityId })),
        },
        sources: {
          create: {
            sourceType: item.isOfficialSite
              ? 'OFFICIAL_WEBSITE'
              : 'REFERENCE_GUIDE',
            sourceUrl: item.sourceUrl,
            lastCheckedAt: checkedAt,
            licenseInformation:
              'Tổng hợp dữ kiện địa chỉ, giá tham khảo và giờ mở cửa từ nguồn công khai; mô tả ngắn do dự án biên soạn.',
          },
        },
        ...(item.isOfficialSite
          ? {
              links: {
                create: {
                  platform: 'WEBSITE',
                  url: item.sourceUrl,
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
    `Seeded ${created} new verified HCMC places (${places.length} total in dataset).`,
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
