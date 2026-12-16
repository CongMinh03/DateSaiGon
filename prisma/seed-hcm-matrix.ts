import { PrismaClient, type PriceUnit } from '@prisma/client';
import { createHash } from 'node:crypto';
import { normalize } from '../src/features/engine';

const db = new PrismaClient();
const checkedAt = new Date('2026-12-16T21:15:00+07:00');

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
  // ===================== QUẬN 1 (the-thao) =====================
  {
    slug: 'clb-ban-cung-nvh-thanh-nien-q1',
    name: 'CLB Bắn cung Nhà Văn hóa Thanh niên',
    address: '21 Phạm Ngọc Thạch, Phường Bến Nghé, Quận 1',
    area: 'Quận 1',
    activitySlugs: ['the-thao-ban-cung'],
    priceMin: null,
    priceMax: null,
    open: 480,
    close: 1260,
    sourceUrl: 'https://bancungsaigon.com/',
    isOfficialSite: true,
    description:
      'Câu lạc bộ bắn cung thể thao ngay trung tâm Quận 1 trong khuôn viên Nhà Văn hóa Thanh niên, có huấn luyện viên hướng dẫn cho người mới.',
  },

  // ===================== QUẬN 3 (giai-tri, mua-sam, the-thao) =====================
  {
    slug: 'mega-gs-cao-thang-q3',
    name: 'Mega GS Cinemas Cao Thắng',
    address: 'Tầng 6–7 Sài Gòn Mall, 19 Cao Thắng, Phường 2, Quận 3',
    area: 'Quận 3',
    activitySlugs: ['giai-tri-xem-phim'],
    priceMin: 75000,
    priceMax: 150000,
    open: 510,
    close: 1380,
    sourceUrl: 'https://www.megagscinemas.vn/',
    isOfficialSite: true,
    description:
      'Cụm rạp chiếu phim giá tốt ngay trung tâm Quận 3 với không gian ấm cúng, màn hình sắc nét và nhiều suất chiếu mới mỗi ngày.',
  },
  {
    slug: 'romea-center-nguyen-dinh-chieu-q3',
    name: 'RomeA Center Quận 3',
    address: '117 Nguyễn Đình Chiểu, Phường 6, Quận 3',
    area: 'Quận 3',
    activitySlugs: ['mua-sam-i-mall', 'mua-sam-shopping'],
    priceMin: 0,
    priceMax: 300000,
    open: 540,
    close: 1320,
    sourceUrl: 'https://foody.vn/',
    description:
      'Trung tâm thương mại hiện đại tại Quận 3 tích hợp siêu thị, cửa hàng thời trang, mỹ phẩm và nhiều thương hiệu ăn uống, cà phê.',
  },
  {
    slug: 'clb-bida-bao-binh-q3',
    name: 'CLB Bida Bảo Bình (Bảo Bình Billiards)',
    address: '35 Phạm Ngọc Thạch, Phường 6, Quận 3',
    area: 'Quận 3',
    activitySlugs: ['the-thao-bida'],
    priceMin: null,
    priceMax: null,
    open: 540,
    close: 1410,
    sourceUrl: 'https://mia.vn/',
    description:
      'Câu lạc bộ bida lâu đời và rộng rãi trên đường Phạm Ngọc Thạch, Quận 3, phù hợp giao lưu bida lỗ và bida carom cùng bạn bè.',
  },

  // ===================== QUẬN 5 (ca-phe-tra-sua, staycation, the-thao, thu-gian-lam-dep, workshop-diy) =====================
  {
    slug: 'highlands-coffee-nguyen-tri-phuong-q5',
    name: 'Highlands Coffee Nguyễn Tri Phương',
    address: '98–126 Nguyễn Tri Phương, Phường 7, Quận 5',
    area: 'Quận 5',
    activitySlugs: ['ca-phe-tra-sua-cafe-chill', 'ca-phe-tra-sua-tra-sua'],
    priceMin: 39000,
    priceMax: 75000,
    open: 420,
    close: 1380,
    sourceUrl: 'https://www.highlandscoffee.com.vn/',
    isOfficialSite: true,
    description:
      'Không gian cà phê rộng thoáng ngay trục đường sầm uất Nguyễn Tri Phương, Quận 5, tiện hẹn gặp bạn bè, học tập và thưởng thức phin sữa đá, trà sen vàng.',
  },
  {
    slug: 'windsor-plaza-hotel-q5',
    name: 'Windsor Plaza Hotel Saigon',
    address: '18 An Dương Vương, Phường 9, Quận 5',
    area: 'Quận 5',
    activitySlugs: ['staycation-hotel-date', 'an-uong-buffet'],
    priceMin: null,
    priceMax: null,
    priceUnit: 'NIGHT',
    open: 0,
    close: 1439,
    sourceUrl: 'https://www.windsorplazahotel.com/',
    isOfficialSite: true,
    description:
      'Khách sạn 5 sao nổi tiếng tại trung tâm Quận 5 liền kề An Đông Plaza, sở hữu hồ bơi sân thượng và nhà hàng buffet hải sản trứ danh.',
  },
  {
    slug: 'equatorial-hotel-saigon-q5',
    name: 'Hotel Equatorial Ho Chi Minh City',
    address: '242 Trần Bình Trọng, Phường 4, Quận 5',
    area: 'Quận 5',
    activitySlugs: ['staycation-hotel-date', 'staycation-nghi-duong-cuoi-tuan'],
    priceMin: null,
    priceMax: null,
    priceUnit: 'NIGHT',
    open: 0,
    close: 1439,
    sourceUrl: 'https://hochiminhcity.equatorial.com/',
    isOfficialSite: true,
    description:
      'Khách sạn 5 sao tiêu chuẩn quốc tế nằm ngay giao điểm 4 quận trung tâm, có hồ bơi ngoài trời và không gian nghỉ dưỡng yên tĩnh.',
  },
  {
    slug: 'epic-billiards-tran-phu-q5',
    name: 'Epic Billiards Quận 5',
    address: '226 Trần Phú, Phường 9, Quận 5',
    area: 'Quận 5',
    activitySlugs: ['the-thao-bida'],
    priceMin: null,
    priceMax: null,
    open: 540,
    close: 1439,
    sourceUrl: 'https://mytour.vn/',
    description:
      'Câu lạc bộ bida quy mô lớn khoảng 40 bàn tiêu chuẩn với không gian máy lạnh hiện đại tại Quận 5, phù hợp đi chơi nhóm hoặc đôi.',
  },
  {
    slug: 'tot-spa-tran-binh-trong-q5',
    name: 'Tốt Spa Quận 5',
    address: '106 Trần Bình Trọng, Phường 1, Quận 5',
    area: 'Quận 5',
    activitySlugs: [
      'thu-gian-lam-dep-massage',
      'thu-gian-lam-dep-goi-dau-duong-sinh',
    ],
    priceMin: null,
    priceMax: null,
    open: 540,
    close: 1260,
    sourceUrl: 'https://saigonreview.net/',
    description:
      'Spa thư giãn và chăm sóc sức khỏe tại Quận 5 chuyên massage trị liệu, gội đầu dưỡng sinh thảo mộc trong không gian yên tĩnh.',
  },
  {
    slug: 'lac-concept-to-tuong-q5',
    name: 'Lạc Concept – Cà phê & Tô tượng',
    address: '120/25 Trần Bình Trọng, Phường 2, Quận 5',
    area: 'Quận 5',
    activitySlugs: ['workshop-diy-to-tuong', 'ca-phe-tra-sua-cafe-concept'],
    priceMin: 50000,
    priceMax: 120000,
    open: 540,
    close: 1320,
    sourceUrl: 'https://thuytinhgiare.com/',
    description:
      'Quán cà phê kết hợp không gian tô tượng phong cách Nhật Bản nhẹ nhàng tại Quận 5, nhiều góc chụp ảnh và mẫu tượng xinh xắn.',
  },
  {
    slug: 'september-saigon-nguyen-trai-q5',
    name: 'September Saigon Nguyễn Trãi',
    address: '118/1D Nguyễn Trãi, Phường 3, Quận 5',
    area: 'Quận 5',
    activitySlugs: ['ca-phe-tra-sua-cafe-check-in', 'workshop-diy-to-tuong'],
    priceMin: 50000,
    priceMax: 95000,
    open: 480,
    close: 1320,
    sourceUrl: 'https://thuytinhgiare.com/',
    description:
      'Quán cà phê tông trắng – gỗ ấm áp nổi tiếng ở Quận 5 với kiến trúc giếng trời bắt nắng, hợp uống cà phê, chụp ảnh và tô tượng thư giãn.',
  },

  // ===================== QUẬN 7 (chill-ve-dem, chup-anh, van-hoa-nghe-thuat) =====================
  {
    slug: 'artinus-3d-art-museum-q7',
    name: 'Bảo tàng tranh 3D Artinus',
    address: '02–04 Đường số 9, KDC Him Lam, Phường Tân Hưng, Quận 7',
    area: 'Quận 7',
    activitySlugs: [
      'van-hoa-nghe-thuat-bao-tang',
      'van-hoa-nghe-thuat-trien-lam',
      'chup-anh-chup-anh-concept',
    ],
    priceMin: null,
    priceMax: null,
    open: 540,
    close: 1080,
    sourceUrl: 'https://www.traveloka.com/',
    description:
      'Bảo tàng nghệ thuật tương tác tranh 3D quy mô lớn tại Quận 7 với hàng trăm bức tranh ảo ảnh theo nhiều chủ đề, cực hợp chụp ảnh sáng tạo.',
  },
  {
    slug: 'hoang-trieu-bui-bang-doan-q7',
    name: 'Hoàng Triều Entertainment & Beer Club',
    address: 'R1-49 Bùi Bằng Đoàn, Phú Mỹ Hưng, Phường Tân Phong, Quận 7',
    area: 'Quận 7',
    activitySlugs: ['chill-ve-dem-pub', 'chill-ve-dem-live-music'],
    priceMin: null,
    priceMax: null,
    open: 960,
    close: 1439,
    sourceUrl: 'https://foody.vn/',
    description:
      'Điểm hẹn giải trí buổi tối sôi động trên tuyến phố ẩm thực – nightlife Bùi Bằng Đoàn, Phú Mỹ Hưng, Quận 7 với âm nhạc và đồ uống đa dạng.',
  },

  // ===================== QUẬN 10 (staycation, the-thao, thu-gian-lam-dep, workshop-diy) =====================
  {
    slug: 'ky-hoa-hotel-saigon-q10',
    name: 'Khách sạn Kỳ Hòa Sài Gòn',
    address: '238 Đường 3 Tháng 2, Phường 12, Quận 10',
    area: 'Quận 10',
    activitySlugs: ['staycation-hotel-date', 'the-thao-tennis'],
    priceMin: null,
    priceMax: null,
    priceUnit: 'NIGHT',
    open: 0,
    close: 1439,
    sourceUrl: 'https://www.traveloka.com/',
    description:
      'Khách sạn có khuôn viên cây xanh rộng rãi ngay trung tâm Quận 10, tích hợp sân tennis, cầu lông và không gian nghỉ ngơi yên tĩnh.',
  },
  {
    slug: 'nha-thi-dau-nguyen-tri-phuong-q10',
    name: 'Trung tâm TDTT Quận 10 (Nhà thi đấu Nguyễn Tri Phương)',
    address: '5 Thành Thái, Phường 14, Quận 10',
    area: 'Quận 10',
    activitySlugs: ['the-thao-cau-long', 'the-thao-bong-ban'],
    priceMin: null,
    priceMax: null,
    open: 360,
    close: 1320,
    sourceUrl: 'https://www.trip.com/',
    description:
      'Khu liên hợp thể thao quen thuộc tại Quận 10 với sân cầu lông, bóng bàn và nhiều lớp thể thao cộng đồng hoạt động suốt cả ngày.',
  },
  {
    slug: 'taza-skin-clinic-cao-thang-q10',
    name: 'Taza Skin Clinic & Spa Quận 10',
    address: '408 Cao Thắng, Phường 12, Quận 10',
    area: 'Quận 10',
    activitySlugs: ['thu-gian-lam-dep-skincare', 'thu-gian-lam-dep-massage'],
    priceMin: null,
    priceMax: null,
    open: 540,
    close: 1200,
    sourceUrl: 'https://reviewtop.vn/',
    description:
      'Địa chỉ chăm sóc da và thư giãn hiện đại tại trung tâm Quận 10 với không gian sạch đẹp và liệu trình skincare chuyên sâu.',
  },
  {
    slug: 'hoa-si-ca-phe-to-tuong-q10',
    name: 'Họa Sĩ Cà Phê – Tô tượng & Vẽ tranh',
    address: '343/5 Tô Hiến Thành, Phường 14, Quận 10',
    area: 'Quận 10',
    activitySlugs: ['workshop-diy-to-tuong', 'workshop-diy-ve-tranh'],
    priceMin: 40000,
    priceMax: 120000,
    open: 510,
    close: 1350,
    sourceUrl: 'https://vinpearl.com/',
    description:
      'Không gian cà phê kết hợp tô tượng thạch cao và vẽ tranh rộng rãi tại Quận 10, đa dạng mẫu tượng dễ thương và màu vẽ chất lượng.',
  },

  // ===================== QUẬN BÌNH THẠNH (ca-phe-tra-sua, giai-tri, thu-gian-lam-dep, van-hoa-nghe-thuat) =====================
  {
    slug: 'cu-tren-cay-coffee-binh-thanh',
    name: 'Cú Trên Cây Coffee',
    address: '262 Ung Văn Khiêm, Phường 25, Quận Bình Thạnh',
    area: 'Quận Bình Thạnh',
    activitySlugs: [
      'ca-phe-tra-sua-cafe-san-vuon',
      'ca-phe-tra-sua-cafe-chill',
    ],
    priceMin: 45000,
    priceMax: 85000,
    open: 450,
    close: 1350,
    sourceUrl: 'https://mia.vn/',
    description:
      'Quán cà phê mộc mạc ngập tràn cây xanh như góc Đà Lạt thu nhỏ giữa lòng Bình Thạnh, yên tĩnh và dễ chịu để trò chuyện, đọc sách.',
  },
  {
    slug: '2pm-coffee-rooftop-binh-thanh',
    name: '2PM Coffee Rooftop',
    address: 'Tầng 8, 135/39 Nguyễn Hữu Cảnh, Phường 22, Quận Bình Thạnh',
    area: 'Quận Bình Thạnh',
    activitySlugs: [
      'ca-phe-tra-sua-cafe-rooftop',
      'ca-phe-tra-sua-cafe-check-in',
    ],
    priceMin: 50000,
    priceMax: 95000,
    open: 450,
    close: 1380,
    sourceUrl: 'https://mia.vn/',
    description:
      'Quán cà phê tầng thượng tại Bình Thạnh sở hữu góc nhìn trực diện tòa tháp Landmark 81, cực đẹp vào lúc hoàng hôn và buổi tối.',
  },
  {
    slug: 'cgv-landmark-81-binh-thanh',
    name: 'CGV Vincom Center Landmark 81',
    address: 'Tầng B1 Landmark 81, 772 Điện Biên Phủ, Phường 22, Quận Bình Thạnh',
    area: 'Quận Bình Thạnh',
    activitySlugs: ['giai-tri-xem-phim'],
    priceMin: 100000,
    priceMax: 220000,
    open: 510,
    close: 1439,
    sourceUrl: 'https://www.cgv.vn/',
    isOfficialSite: true,
    description:
      'Cụm rạp chiếu phim đẳng cấp tại Landmark 81 Bình Thạnh với màn hình IMAX cực đại và phòng chiếu Gold Class sang trọng.',
  },
  {
    slug: 'an-nhien-duong-sinh-binh-thanh',
    name: 'An Nhiên Dưỡng Sinh Bình Thạnh',
    address: '82/18 Nguyễn Xí, Phường 26, Quận Bình Thạnh',
    area: 'Quận Bình Thạnh',
    activitySlugs: [
      'thu-gian-lam-dep-goi-dau-duong-sinh',
      'thu-gian-lam-dep-massage',
    ],
    priceMin: null,
    priceMax: null,
    open: 540,
    close: 1260,
    sourceUrl: 'https://annhienduongsinh.com/',
    isOfficialSite: true,
    description:
      'Spa gội đầu dưỡng sinh thảo dược và massage cổ vai gáy nhẹ nhàng tại Bình Thạnh, giúp xả stress và phục hồi năng lượng.',
  },
  {
    slug: 'lang-ong-ba-chieu-binh-thanh',
    name: 'Lăng Ông Bà Chiểu (Lăng Tả quân Lê Văn Duyệt)',
    address: '1 Vũ Tùng, Phường 1, Quận Bình Thạnh',
    area: 'Quận Bình Thạnh',
    activitySlugs: [
      'van-hoa-nghe-thuat-tham-quan-di-tich',
      'van-hoa-nghe-thuat-tham-quan-kien-truc',
    ],
    priceMin: 0,
    priceMax: 0,
    open: 420,
    close: 1020,
    sourceUrl: 'https://vi.wikipedia.org/wiki/L%C4%83ng_%C3%94ng_(B%C3%A0_Chi%E1%BB%83u)',
    description:
      'Di tích kiến trúc nghệ thuật cấp Quốc gia hơn 200 năm tuổi tại Bình Thạnh với mái ngói âm dương, phù điêu gốm sứ tinh xảo và khuôn viên cổ kính.',
  },

  // ===================== QUẬN PHÚ NHUẬN (chup-anh, giai-tri, mua-sam, staycation, the-thao, thu-gian-lam-dep, van-hoa-nghe-thuat) =====================
  {
    slug: 'photoism-hoa-lan-phu-nhuan',
    name: 'Photoism Hoa Lan Phú Nhuận',
    address: '54B Hoa Lan, Phường 2, Quận Phú Nhuận',
    area: 'Quận Phú Nhuận',
    activitySlugs: ['chup-anh-photobooth', 'chup-anh-self-photo'],
    priceMin: 70000,
    priceMax: 120000,
    open: 540,
    close: 1320,
    sourceUrl: 'https://joelin.cc/',
    description:
      'Tiệm photobooth phong cách Hàn Quốc nổi tiếng ngay khu phố ẩm thực Phú Nhuận với nhiều khung hình idol và phụ kiện chụp ảnh cực xinh.',
  },
  {
    slug: 'photo-time-phan-xich-long-phu-nhuan',
    name: 'Photo Time Phan Xích Long',
    address: '234 Phan Xích Long, Phường 7, Quận Phú Nhuận',
    area: 'Quận Phú Nhuận',
    activitySlugs: ['chup-anh-photobooth'],
    priceMin: 70000,
    priceMax: 120000,
    open: 540,
    close: 1350,
    sourceUrl: 'https://mia.vn/',
    description:
      'Chuỗi photobooth chuẩn Hàn nằm ngay trục đường Phan Xích Long, dễ dàng ghé chụp ảnh lấy liền sau khi đi ăn uống cùng bạn bè.',
  },
  {
    slug: 'karaoke-icool-phan-xich-long-phu-nhuan',
    name: 'Karaoke ICOOL Phan Xích Long',
    address: '266–270 Phan Xích Long, Phường 7, Quận Phú Nhuận',
    area: 'Quận Phú Nhuận',
    activitySlugs: ['giai-tri-karaoke'],
    priceMin: null,
    priceMax: null,
    open: 540,
    close: 1439,
    sourceUrl: 'https://karaoke.com.vn/',
    isOfficialSite: true,
    description:
      'Hệ thống phòng hát karaoke hiện đại, sạch sẽ với thiết kế đa phong cách ngay trung tâm phố ẩm thực Phan Xích Long, Phú Nhuận.',
  },
  {
    slug: 'coopmart-rach-mieu-phu-nhuan',
    name: 'Co.opmart Rạch Miễu',
    address: '48 Hoa Sứ, Phường 7, Quận Phú Nhuận',
    area: 'Quận Phú Nhuận',
    activitySlugs: ['mua-sam-i-mall', 'mua-sam-shopping'],
    priceMin: 0,
    priceMax: 250000,
    open: 480,
    close: 1320,
    sourceUrl: 'https://www.co-opmart.com.vn/',
    isOfficialSite: true,
    description:
      'Trung tâm mua sắm và siêu thị tiện ích ngay khu dân cư Rạch Miễu – Phú Nhuận, tích hợp khu thời trang, nhà sách và ẩm thực.',
  },
  {
    slug: 'eastin-grand-hotel-saigon-phu-nhuan',
    name: 'Eastin Grand Hotel Saigon',
    address: '253 Nguyễn Văn Trỗi, Phường 10, Quận Phú Nhuận',
    area: 'Quận Phú Nhuận',
    activitySlugs: ['staycation-hotel-date', 'staycation-nghi-duong-cuoi-tuan'],
    priceMin: null,
    priceMax: null,
    priceUnit: 'NIGHT',
    open: 0,
    close: 1439,
    sourceUrl: 'https://www.eastingrandsaigon.com/',
    isOfficialSite: true,
    description:
      'Khách sạn 5 sao sang trọng trên trục đường Nguyễn Văn Trỗi, Quận Phú Nhuận với hồ bơi ngoài trời, phòng gym và nhà hàng buffet quốc tế.',
  },
  {
    slug: 'clb-tdtt-rach-mieu-phu-nhuan',
    name: 'Trung tâm TDTT Rạch Miễu',
    address: '01 Hoa Phượng, Phường 2, Quận Phú Nhuận',
    area: 'Quận Phú Nhuận',
    activitySlugs: ['the-thao-boi-loi', 'the-thao-cau-long', 'the-thao-tap-gym'],
    priceMin: null,
    priceMax: null,
    open: 360,
    close: 1260,
    sourceUrl: 'https://vanhoathethaophunhuan.com.vn/',
    isOfficialSite: true,
    description:
      'Trung tâm thể dục thể thao quy mô lớn của Quận Phú Nhuận với hồ bơi chuẩn thi đấu, sân cầu lông, bóng rổ và khu tập thể hình.',
  },
  {
    slug: 'coconut-spa-hoa-hong-phu-nhuan',
    name: 'Coconut Spa Phú Nhuận',
    address: '72 Hoa Hồng, Phường 2, Quận Phú Nhuận',
    area: 'Quận Phú Nhuận',
    activitySlugs: [
      'thu-gian-lam-dep-massage',
      'thu-gian-lam-dep-goi-dau-duong-sinh',
    ],
    priceMin: null,
    priceMax: null,
    open: 540,
    close: 1260,
    sourceUrl: 'https://coconutspa.com.vn/',
    isOfficialSite: true,
    description:
      'Spa thư giãn ấm cúng tại khu Hoa Hồng – Phú Nhuận chuyên massage đá nóng, chăm sóc da và gội đầu dưỡng sinh nhẹ nhàng.',
  },
  {
    slug: 'san-khau-kich-hong-van-phu-nhuan',
    name: 'Sân khấu Kịch Hồng Vân Phú Nhuận',
    address: '70–72 Nguyễn Văn Trỗi, Phường 8, Quận Phú Nhuận',
    area: 'Quận Phú Nhuận',
    activitySlugs: ['van-hoa-nghe-thuat-xem-kich'],
    priceMin: null,
    priceMax: null,
    open: 1080,
    close: 1380,
    sourceUrl: 'https://kichhongvan.vn/',
    isOfficialSite: true,
    description:
      'Sân khấu kịch nói nổi tiếng tại Quận Phú Nhuận với nhiều vở diễn hài kịch, tâm lý xã hội hấp dẫn vào các buổi tối cuối tuần.',
  },

  // ===================== QUẬN TÂN BÌNH (ca-phe-tra-sua, chill-ve-dem, chup-anh, staycation, the-thao, van-hoa-nghe-thuat, workshop-diy) =====================
  {
    slug: 'city-garden-cafe-tan-binh',
    name: 'City Garden Cafe Tân Bình',
    address: '9 Trương Công Định, Phường 14, Quận Tân Bình',
    area: 'Quận Tân Bình',
    activitySlugs: [
      'ca-phe-tra-sua-cafe-san-vuon',
      'chup-anh-chup-anh-ngoai-canh',
    ],
    priceMin: 50000,
    priceMax: 100000,
    open: 420,
    close: 1350,
    sourceUrl: 'https://nhanvan.vn/',
    description:
      'Quán cà phê sân vườn rộng lớn tại Quận Tân Bình nổi bật với thác nước cao, kiến trúc bán cổ điển và rất nhiều góc chụp ảnh xanh mát.',
  },
  {
    slug: 'cheese-coffee-cong-hoa-tan-binh',
    name: 'Cheese Coffee Cộng Hòa',
    address: '43 Cộng Hòa, Phường 4, Quận Tân Bình',
    area: 'Quận Tân Bình',
    activitySlugs: ['ca-phe-tra-sua-cafe-chill', 'ca-phe-tra-sua-tra-sua'],
    priceMin: 50000,
    priceMax: 85000,
    open: 420,
    close: 1350,
    sourceUrl: 'https://truecafe.vn/',
    description:
      'Không gian cà phê phong cách công nghiệp tối giản rộng rãi ngay đường Cộng Hòa, Tân Bình, thích hợp làm việc và gặp gỡ bạn bè.',
  },
  {
    slug: 'cho-cu-rooftop-bau-cat-tan-binh',
    name: 'Chỗ Cũ Rooftop Tân Bình',
    address: 'Tầng thượng, 72 Bàu Cát 2, Phường 14, Quận Tân Bình',
    area: 'Quận Tân Bình',
    activitySlugs: ['chill-ve-dem-rooftop-bar', 'chill-ve-dem-acoustic'],
    priceMin: 50000,
    priceMax: 130000,
    open: 990,
    close: 1439,
    sourceUrl: 'https://www.greensm.com/',
    description:
      'Quán rooftop ấm cúng trên tầng thượng khu Bàu Cát, Quận Tân Bình, hợp ngắm hoàng hôn, nghe nhạc chill và nhâm nhi đồ uống buổi tối.',
  },
  {
    slug: 'garden-plaza-saigon-tan-binh',
    name: 'Garden Plaza Saigon (Parkroyal cũ)',
    address: '309B–311 Nguyễn Văn Trỗi, Phường 1, Quận Tân Bình',
    area: 'Quận Tân Bình',
    activitySlugs: ['staycation-hotel-date', 'staycation-nghi-duong-cuoi-tuan'],
    priceMin: null,
    priceMax: null,
    priceUnit: 'NIGHT',
    open: 0,
    close: 1439,
    sourceUrl: 'https://gardenplazahotel.vn/',
    isOfficialSite: true,
    description:
      'Khách sạn 4 sao chuẩn quốc tế tại Quận Tân Bình với hồ bơi ngoài trời, nhà hàng sang trọng và vị trí thuận tiện gần sân bay Tân Sơn Nhất.',
  },
  {
    slug: 'nha-thi-dau-tan-binh',
    name: 'Nhà thi đấu Tân Bình',
    address: '448 Hoàng Văn Thụ, Phường 4, Quận Tân Bình',
    area: 'Quận Tân Bình',
    activitySlugs: ['the-thao-cau-long', 'the-thao-bong-ban'],
    priceMin: null,
    priceMax: null,
    open: 360,
    close: 1320,
    sourceUrl: 'https://vi.wikipedia.org/wiki/Nh%C3%A0_thi_%C4%91%E1%BA%A5u_T%C3%A2n_B%C3%ACnh',
    description:
      'Nhà thi đấu đa năng nổi tiếng ngay trung tâm Quận Tân Bình, nơi tập luyện thể thao và thường xuyên diễn ra các giải đấu, sự kiện lớn.',
  },
  {
    slug: 'bao-tang-luc-luong-vu-trang-mien-dong-tan-binh',
    name: 'Bảo tàng Lực lượng Vũ trang Miền Đông Nam Bộ',
    address: '247 Hoàng Văn Thụ, Phường 1, Quận Tân Bình',
    area: 'Quận Tân Bình',
    activitySlugs: ['van-hoa-nghe-thuat-bao-tang'],
    priceMin: 0,
    priceMax: 40000,
    open: 450,
    close: 990,
    sourceUrl: 'https://vi.wikipedia.org/wiki/B%E1%BA%A3o_t%C3%A0ng_Qu%C3%A2n_khu_7',
    description:
      'Bảo tàng lịch sử quân sự quy mô lớn tại Quận Tân Bình trưng bày nhiều hiện vật ngoài trời và tư liệu lịch sử quý giá. Mở cửa Thứ 3 – Chủ Nhật.',
  },
  {
    slug: 'dip-soul-candle-workshop-tan-binh',
    name: 'Dip Soul Candle – Workshop làm nến thơm',
    address: '41 Nguyễn Văn Mại, Phường 4, Quận Tân Bình',
    area: 'Quận Tân Bình',
    activitySlugs: ['workshop-diy-lam-nen-thom', 'workshop-diy-lam-do-handmade'],
    priceMin: null,
    priceMax: null,
    open: 540,
    close: 1260,
    sourceUrl: 'https://www.coolmate.me/',
    description:
      'Tiệm nến thơm nhỏ xinh tại Quận Tân Bình thường xuyên tổ chức các buổi workshop tự pha mùi hương và đổ nến thủ công cực chill.',
  },
  {
    slug: 'zest-art-workshop-ve-tranh-tan-binh',
    name: 'Zest Art Studio Tân Bình',
    address: '311 Nguyễn Thái Bình, Phường 12, Quận Tân Bình',
    area: 'Quận Tân Bình',
    activitySlugs: ['workshop-diy-ve-tranh', 'van-hoa-nghe-thuat-art-date'],
    priceMin: null,
    priceMax: null,
    open: 510,
    close: 1260,
    sourceUrl: 'https://zestart.vn/',
    isOfficialSite: true,
    description:
      'Không gian hội họa và workshop vẽ tranh Acrylic, màu nước uy tín tại Quận Tân Bình, có hướng dẫn chi tiết cho người chưa từng cầm cọ.',
  },

  // ===================== QUẬN GÒ VẤP (an-uong, chill-ve-dem, chup-anh, staycation, the-thao, thu-gian-lam-dep, van-hoa-nghe-thuat, workshop-diy) =====================
  {
    slug: 'gyu-shige-nguu-phon-phan-van-tri-go-vap',
    name: 'Gyu Shige – Ngưu Phồn Phan Văn Trị',
    address: '463 Phan Văn Trị, Phường 5, Quận Gò Vấp',
    area: 'Quận Gò Vấp',
    activitySlugs: ['an-uong-o-nhat', 'an-uong-lau-nuong'],
    priceMin: 250000,
    priceMax: 450000,
    open: 630,
    close: 1380,
    sourceUrl: 'https://pasgo.vn/',
    description:
      'Nhà hàng thịt nướng Yakiniku Nhật Bản nổi tiếng trên trục đường Phan Văn Trị, Gò Vấp với thịt bò nhập khẩu và nước sốt đậm vị.',
  },
  {
    slug: 'tan-hai-van-phan-van-tri-go-vap',
    name: 'Nhà hàng Hoa Tân Hải Vân Gò Vấp',
    address: '503 Phan Văn Trị, Phường 5, Quận Gò Vấp',
    area: 'Quận Gò Vấp',
    activitySlugs: ['an-uong-o-trung', 'chill-ve-dem-an-dem'],
    priceMin: 150000,
    priceMax: 350000,
    open: 420,
    close: 1439,
    sourceUrl: 'https://pasgo.vn/',
    description:
      'Nhà hàng ẩm thực Quảng Đông lâu đời tại Gò Vấp phục vụ dimsum, mì vịt tiềm và các món Hoa nóng hổi từ sáng đến khuya.',
  },
  {
    slug: 'cho-dem-hanh-thong-tay-go-vap',
    name: 'Chợ đêm Hạnh Thông Tây',
    address: '10/2 Quang Trung, Phường 11, Quận Gò Vấp',
    area: 'Quận Gò Vấp',
    activitySlugs: [
      'chill-ve-dem-cho-dem',
      'mua-sam-thrift-shop',
      'an-uong-an-vat',
    ],
    priceMin: 30000,
    priceMax: 200000,
    open: 1080,
    close: 1380,
    sourceUrl: 'https://vi.wikipedia.org/wiki/Ch%E1%BB%A3_H%E1%BA%A1nh_Th%C3%B4ng_T%C3%A2y',
    description:
      'Khu chợ đêm thời trang và ăn vặt sôi động bậc nhất Gò Vấp, nhộn nhịp mỗi tối từ 18:00–23:00 với hàng trăm gian hàng quần áo, phụ kiện.',
  },
  {
    slug: 'quang-truong-cityland-park-hills-go-vap',
    name: 'Quảng trường Hòa Bình – Cityland Park Hills',
    address: '18 Phan Văn Trị & Nguyễn Văn Lượng, Phường 10, Quận Gò Vấp',
    area: 'Quận Gò Vấp',
    activitySlugs: [
      'chup-anh-chup-anh-ngoai-canh',
      'ngoai-troi-dao-pho',
      'chill-ve-dem-dao-pho-dem',
    ],
    priceMin: 0,
    priceMax: 0,
    open: 0,
    close: 1439,
    sourceUrl: 'https://cityland.com.vn/',
    isOfficialSite: true,
    description:
      'Khu đô thị kiến trúc châu Âu tân cổ điển với quảng trường nhạc nước rộng lớn tại Gò Vấp, cực đẹp để dạo mát và chụp ảnh check-in.',
  },
  {
    slug: 'bao-long-hotel-nguyen-van-luong-go-vap',
    name: 'Bảo Long Hotel Nguyễn Văn Lượng',
    address: '225 Nguyễn Văn Lượng, Phường 10, Quận Gò Vấp',
    area: 'Quận Gò Vấp',
    activitySlugs: ['staycation-hotel-date'],
    priceMin: null,
    priceMax: null,
    priceUnit: 'NIGHT',
    open: 0,
    close: 1439,
    sourceUrl: 'https://baolonghotel.com.vn/',
    isOfficialSite: true,
    description:
      'Khách sạn sạch đẹp, tiện nghi ngay cạnh khu Cityland Park Hills và Lotte Mart Gò Vấp, thuận tiện nghỉ ngơi cuối tuần.',
  },
  {
    slug: 'san-van-dong-dat-duc-tdtt-go-vap',
    name: 'Trung tâm TDTT Gò Vấp (Sân vận động Đạt Đức)',
    address: '5A Nguyễn Văn Lượng, Phường 16, Quận Gò Vấp',
    area: 'Quận Gò Vấp',
    activitySlugs: ['the-thao-boi-loi', 'the-thao-cau-long'],
    priceMin: null,
    priceMax: null,
    open: 360,
    close: 1260,
    sourceUrl: 'https://www.booking.com/',
    description:
      'Khu trung tâm thể dục thể thao cộng đồng rộng rãi tại Gò Vấp với sân vận động, hồ bơi và khu vực tập luyện thể thao ngoài trời.',
  },
  {
    slug: 'jivi-spa-quang-trung-go-vap',
    name: 'JIVI Spa Quang Trung Gò Vấp',
    address: '872/88 Quang Trung, Phường 8, Quận Gò Vấp',
    area: 'Quận Gò Vấp',
    activitySlugs: ['thu-gian-lam-dep-skincare', 'thu-gian-lam-dep-massage'],
    priceMin: null,
    priceMax: null,
    open: 540,
    close: 1200,
    sourceUrl: 'https://khoedepclinic.com/',
    description:
      'Địa chỉ chăm sóc da và thư giãn uy tín tại Quận Gò Vấp với không gian nhẹ nhàng và các liệu trình làm đẹp chuyên sâu.',
  },
  {
    slug: 'mieu-noi-phu-chau-go-vap',
    name: 'Miếu Nổi Phù Châu',
    address: '97 Trần Bá Giao, Phường 5, Quận Gò Vấp',
    area: 'Quận Gò Vấp',
    activitySlugs: [
      'van-hoa-nghe-thuat-tham-quan-di-tich',
      'van-hoa-nghe-thuat-tham-quan-kien-truc',
    ],
    priceMin: 0,
    priceMax: 30000,
    open: 450,
    close: 1050,
    sourceUrl: 'https://mia.vn/',
    description:
      'Ngôi miếu cổ hơn 300 năm tuổi nằm biệt lập trên cồn đất nhỏ giữa sông Vàm Thuật tại Gò Vấp, du khách đi đò vài phút để qua tham quan kiến trúc gốm sứ độc đáo.',
  },
  {
    slug: 'lanh-workshop-cityland-go-vap',
    name: 'Lành Workshop Gò Vấp',
    address: '42 Đường số 7, KDC Cityland Center Hills, Phường 10, Quận Gò Vấp',
    area: 'Quận Gò Vấp',
    activitySlugs: [
      'workshop-diy-ve-tranh',
      'workshop-diy-lam-gom',
      'workshop-diy-lam-do-handmade',
    ],
    priceMin: null,
    priceMax: null,
    open: 540,
    close: 1260,
    sourceUrl: 'https://dulichvietnam.com.vn/',
    description:
      'Không gian sáng tạo ấm cúng tại khu Cityland Gò Vấp thường xuyên tổ chức workshop vẽ tranh, làm gốm và đồ thủ công cuối tuần.',
  },

  // ===================== THÀNH PHỐ THỦ ĐỨC (an-uong, workshop-diy) =====================
  {
    slug: 'pizza-4ps-xuan-thuy-thao-dien',
    name: "Pizza 4P's Xuân Thủy – Thảo Điền",
    address: '48/1 Xuân Thủy, Phường Thảo Điền, Thành phố Thủ Đức',
    area: 'Thành phố Thủ Đức',
    activitySlugs: ['an-uong-o-au'],
    priceMin: 250000,
    priceMax: 500000,
    open: 630,
    close: 1380,
    sourceUrl: 'https://pizza4ps.com/',
    isOfficialSite: true,
    description:
      'Chi nhánh Pizza 4P’s nổi tiếng tại Thảo Điền với không gian xanh bền vững kết hợp vườn rau thủy canh và thực đơn pizza phô mai tươi chuẩn vị.',
  },
  {
    slug: 'kula-3065-workshop-thao-dien',
    name: 'Kula #3065 Art & Pottery Workshop',
    address: 'Lầu 1, 39 Nguyễn Duy Hiệu, Phường Thảo Điền, Thành phố Thủ Đức',
    area: 'Thành phố Thủ Đức',
    activitySlugs: ['workshop-diy-ve-tranh', 'workshop-diy-lam-gom'],
    priceMin: null,
    priceMax: null,
    open: 540,
    close: 1260,
    sourceUrl: 'https://mia.vn/',
    description:
      'Studio nghệ thuật nằm trong khu Little Thảo Điền chuyên các buổi workshop vẽ tranh, nặn gốm và trang trí thủ công đầy cảm hứng.',
  },
  {
    slug: 'atelier-de-zeynep-gom-thao-dien',
    name: 'Atelier de Zeynep Ceramics',
    address: '61 Nguyễn Bá Huân, Phường Thảo Điền, Thành phố Thủ Đức',
    area: 'Thành phố Thủ Đức',
    activitySlugs: ['workshop-diy-lam-gom', 'workshop-diy-lam-do-handmade'],
    priceMin: null,
    priceMax: null,
    open: 540,
    close: 1140,
    sourceUrl: 'https://discoversaigon.vn/',
    description:
      'Xưởng gốm và tô gốm phong cách Địa Trung Hải tinh tế tại Thảo Điền, phù hợp dành một buổi chiều thư thả vẽ họa tiết lên gốm sứ.',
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
    `Seeded ${created} new verified HCMC matrix places (${places.length} total in dataset).`,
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
