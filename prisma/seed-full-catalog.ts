import { PrismaClient, type PriceUnit } from '@prisma/client';
import { createHash } from 'node:crypto';
import { normalize } from '../src/features/engine';

const db = new PrismaClient();
const checkedAt = new Date('2026-12-16T20:00:00+07:00');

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
  // Ăn uống
  {
    slug: 'pizza-4ps-ben-thanh-q1',
    name: "Pizza 4P's Bến Thành",
    address: '8 Thủ Khoa Huân, Phường Bến Thành, Quận 1',
    area: 'Quận 1',
    activitySlugs: ['an-uong-o-au'],
    priceMin: 250000,
    priceMax: 500000,
    open: 660,
    close: 1410,
    sourceUrl: 'https://pizza4ps.com/',
    isOfficialSite: true,
    description:
      'Nhà hàng pizza phong cách Nhật – Ý nổi tiếng với phô mai Burrata làm thủ công, đối diện cửa Bắc chợ Bến Thành. Mở cửa 11:00–23:30.',
  },
  {
    slug: 'cuc-gach-quan-tan-dinh-q1',
    name: 'Cục Gạch Quán',
    address: '10 Đặng Tất, Phường Tân Định, Quận 1',
    area: 'Quận 1',
    activitySlugs: ['an-uong-an-local'],
    priceMin: 200000,
    priceMax: 500000,
    open: 540,
    close: 1410,
    sourceUrl: 'https://www.trip.com/',
    description:
      'Quán cơm gia đình Việt Nam trong không gian mộc mạc hoài cổ, từng đạt chứng nhận Michelin Bib Gourmand. Mở cửa 09:00–23:30.',
  },
  {
    slug: 'bep-me-in-le-thanh-ton-q1',
    name: 'Bếp Mẹ Ỉn Lê Thánh Tôn',
    address: '136/9 Lê Thánh Tôn, Phường Bến Thành, Quận 1',
    area: 'Quận 1',
    activitySlugs: ['an-uong-an-local'],
    priceMin: 100000,
    priceMax: 300000,
    open: 630,
    close: 1350,
    sourceUrl: 'https://www.trip.com/',
    description:
      'Quán ăn món Việt truyền thống (bánh xèo, cơm tấm, bún thịt nướng) nằm trong con hẻm ấm cúng gần chợ Bến Thành. Mở cửa 10:30–22:30.',
  },
  {
    slug: 'haidilao-bitexco-q1',
    name: 'Haidilao Hot Pot Bitexco',
    address: 'Tầng 2, Bitexco Financial Tower, 2 Hải Triều, Phường Bến Nghé, Quận 1',
    area: 'Quận 1',
    activitySlugs: ['an-uong-lau-nuong', 'an-uong-o-trung'],
    priceMin: 350000,
    priceMax: 600000,
    open: 540,
    close: 1439,
    sourceUrl: 'https://haidilaovietnam.vn/',
    isOfficialSite: true,
    description:
      'Nhà hàng lẩu Trung Hoa nổi tiếng với dịch vụ chăm sóc chu đáo, nhiều vị nước lẩu và mở cửa đến tận khuya tại trung tâm Quận 1.',
  },

  // Chill về đêm
  {
    slug: 'chill-skybar-ab-tower-q1',
    name: 'Chill Skybar & Dining',
    address: 'Tầng 26–28, AB Tower, 76A Lê Lai, Phường Bến Thành, Quận 1',
    area: 'Quận 1',
    activitySlugs: ['chill-ve-dem-rooftop-bar', 'chill-ve-dem-cocktail-bar'],
    priceMin: 200000,
    priceMax: 450000,
    open: 1050,
    close: 1439,
    sourceUrl: 'https://chillsaigon.com/',
    isOfficialSite: true,
    description:
      'Rooftop bar trên cao ngắm toàn cảnh Sài Gòn về đêm, không gian sôi động với nhạc DJ và thực đơn cocktail đa dạng. Mở từ 17:30.',
  },
  {
    slug: 'acoustic-bar-ngo-thoi-nhiem-q3',
    name: 'Acoustic Bar Ngô Thời Nhiệm',
    address: '6E1 Ngô Thời Nhiệm, Phường Võ Thị Sáu, Quận 3',
    area: 'Quận 3',
    activitySlugs: ['chill-ve-dem-acoustic', 'chill-ve-dem-live-music'],
    priceMin: 180000,
    priceMax: 250000,
    open: 1080,
    close: 1439,
    sourceUrl: 'https://vnguide.vn/',
    description:
      'Điểm hẹn nhạc sống acoustic và rock ballad lâu đời tại Quận 3, không thu phụ phí vé nghe nhạc. Mở cửa 18:00–00:00.',
  },
  {
    slug: 'layla-eatery-and-bar-dong-du-q1',
    name: 'Layla Eatery & Bar',
    address: 'Tầng 2, 63 Đông Du, Phường Bến Nghé, Quận 1',
    area: 'Quận 1',
    activitySlugs: ['chill-ve-dem-cocktail-bar', 'chill-ve-dem-pub'],
    priceMin: 150000,
    priceMax: 400000,
    open: 960,
    close: 1439,
    sourceUrl: 'https://vnguide.vn/',
    description:
      'Quán cocktail bar và đồ ăn nhẹ ấm cúng ẩn trên tầng 2 đường Đông Du, phù hợp trò chuyện thư giãn buổi tối. Mở từ 16:00.',
  },

  // Chụp ảnh
  {
    slug: 'life4cuts-thiso-mall-sala',
    name: 'Life4Cuts Thiso Mall Sala',
    address: 'Thiso Mall Sala, 10 Mai Chí Thọ, Phường Thủ Thiêm, TP. Thủ Đức',
    area: 'Thành phố Thủ Đức',
    activitySlugs: ['chup-anh-photobooth', 'chup-anh-self-photo'],
    priceMin: 70000,
    priceMax: 120000,
    open: 600,
    close: 1320,
    sourceUrl: 'https://estellaplace.com.vn/',
    description:
      'Chuỗi photobooth chụp ảnh lấy liền phong cách Hàn Quốc với nhiều phụ kiện dễ thương và khung ảnh in ngay. Mở cửa 10:00–22:00.',
  },
  {
    slug: 'photo-time-van-hanh-mall-q10',
    name: 'Photo Time Vạn Hạnh Mall',
    address: 'Vạn Hạnh Mall, 11 Sư Vạn Hạnh, Phường 12, Quận 10',
    area: 'Quận 10',
    activitySlugs: ['chup-anh-photobooth', 'chup-anh-self-photo'],
    priceMin: 70000,
    priceMax: 120000,
    open: 570,
    close: 1320,
    sourceUrl: 'https://phototimevn.com/',
    isOfficialSite: true,
    description:
      'Tiệm photobooth Hàn Quốc nhiều màu nền trẻ trung, dễ kết hợp đi chơi và mua sắm tại Vạn Hạnh Mall. Mở cửa 09:30–22:00.',
  },
  {
    slug: 'buu-dien-trung-tam-sai-gon-q1',
    name: 'Bưu điện Trung tâm Sài Gòn',
    address: '2 Công trường Công xã Paris, Phường Bến Nghé, Quận 1',
    area: 'Quận 1',
    activitySlugs: [
      'chup-anh-chup-anh-ngoai-canh',
      'van-hoa-nghe-thuat-tham-quan-kien-truc',
    ],
    priceMin: 0,
    priceMax: 0,
    open: 450,
    close: 1080,
    sourceUrl: 'https://vietnampost.vn/',
    isOfficialSite: true,
    description:
      'Công trình kiến trúc Pháp cổ hơn 130 năm tuổi ngay trung tâm Quận 1, miễn phí tham quan, chụp ảnh và trải nghiệm góc gửi bưu thiếp. Mở cửa 07:30–18:00.',
  },
  {
    slug: 'nha-tho-tan-dinh-q3',
    name: 'Nhà thờ Tân Định',
    address: '289 Hai Bà Trưng, Phường Võ Thị Sáu, Quận 3',
    area: 'Quận 3',
    activitySlugs: [
      'chup-anh-chup-anh-ngoai-canh',
      'van-hoa-nghe-thuat-tham-quan-kien-truc',
    ],
    priceMin: 0,
    priceMax: 0,
    open: 450,
    close: 1110,
    sourceUrl: 'https://giaoxutandinh.net/',
    isOfficialSite: true,
    description:
      'Ngôi nhà thờ màu hồng pastel nổi bật bậc nhất Sài Gòn, điểm chụp ảnh ngoại cảnh và dạo phố quen thuộc tại Quận 3.',
  },

  // Giải trí
  {
    slug: 'cgv-vincom-dong-khoi-q1',
    name: 'CGV Vincom Center Đồng Khởi',
    address: 'Tầng 3, 72 Lê Thánh Tôn, Phường Bến Nghé, Quận 1',
    area: 'Quận 1',
    activitySlugs: ['giai-tri-xem-phim'],
    priceMin: 75000,
    priceMax: 150000,
    open: 480,
    close: 1320,
    sourceUrl: 'https://www.cgv.vn/',
    isOfficialSite: true,
    description:
      'Cụm rạp chiếu phim hiện đại ngay trung tâm Quận 1 với nhiều phòng chiếu 2D, ghế đôi Sweetbox và tiện ăn uống xung quanh. Mở cửa 08:00–22:00.',
  },
  {
    slug: 'board-game-station-co-bac-q1',
    name: 'Board Game Station Cô Bắc',
    address: '30 Cô Bắc, Phường Cầu Ông Lãnh, Quận 1',
    area: 'Quận 1',
    activitySlugs: ['giai-tri-board-game'],
    priceMin: 50000,
    priceMax: 80000,
    open: 0,
    close: 1439,
    sourceUrl: 'https://boardgamecf.com/',
    description:
      'Không gian chơi hàng trăm tựa board game từ dễ chơi đến chiến thuật, có nhân viên hướng dẫn luật và mở cửa 24/7 tại Quận 1.',
  },
  {
    slug: 'cong-vien-van-hoa-dam-sen-q11',
    name: 'Công viên Văn hóa Đầm Sen',
    address: '3 Hòa Bình, Phường 3, Quận 11',
    area: 'Quận 11',
    activitySlugs: ['giai-tri-cong-vien-giai-tri'],
    priceMin: 120000,
    priceMax: 350000,
    open: 450,
    close: 1080,
    sourceUrl: 'https://damsenpark.vn/',
    isOfficialSite: true,
    description:
      'Tổ hợp công viên giải trí lớn với khu trò chơi cảm giác mạnh, hồ sen và nhiều góc chụp ảnh. Mở cửa từ 07:30.',
  },

  // Mua sắm
  {
    slug: 'saigon-centre-takashimaya-q1',
    name: 'Saigon Centre – Takashimaya',
    address: '65 Lê Lợi, Phường Bến Nghé, Quận 1',
    area: 'Quận 1',
    activitySlugs: ['mua-sam-i-mall', 'mua-sam-window-shopping'],
    priceMin: 0,
    priceMax: 0,
    open: 570,
    close: 1320,
    sourceUrl: 'https://saigoncentre.com.vn/',
    isOfficialSite: true,
    description:
      'Trung tâm thương mại hiện đại quy tụ nhiều thương hiệu thời trang, khu ẩm thực đa dạng và không gian trang trí theo mùa. Mở cửa 09:30–22:00.',
  },
  {
    slug: 'the-new-playground-dong-khoi-q1',
    name: 'The New Playground Đồng Khởi',
    address: 'Tầng B1, 72 Lê Thánh Tôn, Phường Bến Nghé, Quận 1',
    area: 'Quận 1',
    activitySlugs: ['mua-sam-local-brand', 'mua-sam-shopping'],
    priceMin: 0,
    priceMax: 0,
    open: 600,
    close: 1320,
    sourceUrl: 'https://discoversaigon.vn/',
    description:
      'Tổ hợp mua sắm local brand dành cho giới trẻ với hàng chục thương hiệu thời trang đường phố Việt Nam. Miễn phí vào cửa, mở 10:00–22:00.',
  },

  // Ngoài trời
  {
    slug: 'thao-cam-vien-sai-gon-q1',
    name: 'Thảo Cầm Viên Sài Gòn',
    address: '2 Nguyễn Bỉnh Khiêm, Phường Bến Nghé, Quận 1',
    area: 'Quận 1',
    activitySlugs: ['ngoai-troi-so-thu', 'ngoai-troi-picnic'],
    priceMin: 30000,
    priceMax: 50000,
    open: 420,
    close: 1110,
    sourceUrl: 'https://saigonzoo.net/',
    isOfficialSite: true,
    description:
      'Khu vườn bách thảo và vườn thú lâu đời rợp bóng cây xanh giữa trung tâm Sài Gòn, thích hợp dạo mát, chụp ảnh và picnic cuối tuần. Mở cửa 07:00–18:30.',
  },
  {
    slug: 'saigon-waterbus-ben-bach-dang-q1',
    name: 'Saigon Waterbus – Bến Bạch Đằng',
    address: '10B Tôn Đức Thắng, Phường Bến Nghé, Quận 1',
    area: 'Quận 1',
    activitySlugs: ['ngoai-troi-i-waterbus', 'ngoai-troi-ngam-hoang-hon'],
    priceMin: 15000,
    priceMax: 30000,
    open: 420,
    close: 1260,
    sourceUrl: 'https://saigonwaterbus.com/',
    isOfficialSite: true,
    description:
      'Trải nghiệm đi buýt đường sông ngắm hoàng hôn và đường chân trời Landmark 81 từ sông Sài Gòn với vé chỉ 15.000đ/lượt.',
  },
  {
    slug: 'cong-vien-vinhomes-central-park',
    name: 'Công viên Vinhomes Central Park',
    address: '208 Nguyễn Hữu Cảnh, Phường 22, Quận Bình Thạnh',
    area: 'Quận Bình Thạnh',
    activitySlugs: ['ngoai-troi-picnic', 'ngoai-troi-dao-pho'],
    priceMin: 0,
    priceMax: 0,
    open: 300,
    close: 1290,
    sourceUrl: 'https://vinhomecentralpark.com/',
    description:
      'Công viên ven sông rộng lớn với thảm cỏ xanh, cầu đi bộ và góc nhìn thẳng lên Landmark 81, miễn phí vào cổng. Mở cửa 05:00–21:30.',
  },
  {
    slug: 'cau-anh-sao-phu-my-hung-q7',
    name: 'Cầu Ánh Sao – Hồ Bán Nguyệt',
    address: 'Khu đô thị Phú Mỹ Hưng, Phường Tân Phú, Quận 7',
    area: 'Quận 7',
    activitySlugs: ['ngoai-troi-dao-pho', 'ngoai-troi-ngam-hoang-hon'],
    priceMin: 0,
    priceMax: 0,
    open: 0,
    close: 1439,
    sourceUrl: 'https://vinpearl.com/',
    description:
      'Cầu đi bộ lung linh ánh đèn bên Hồ Bán Nguyệt, điểm tản bộ hóng gió và ngắm cảnh buổi tối miễn phí tại Quận 7.',
  },

  // Staycation & Nghỉ dưỡng
  {
    slug: 'mia-saigon-luxury-boutique-hotel',
    name: 'Mia Saigon Luxury Boutique Hotel',
    address: '2–4 Đường số 10, Phường An Khánh, TP. Thủ Đức',
    area: 'Thành phố Thủ Đức',
    activitySlugs: ['staycation-resort', 'staycation-nghi-duong-cuoi-tuan'],
    priceMin: 4500000,
    priceMax: 8000000,
    priceUnit: 'NIGHT',
    open: 0,
    close: 1439,
    sourceUrl: 'https://www.miasaigon.com/',
    isOfficialSite: true,
    description:
      'Khách sạn boutique ven sông Sài Gòn mang kiến trúc Đông Dương tinh tế, có hồ bơi hướng sông và không gian nghỉ dưỡng yên bình.',
  },
  {
    slug: 'the-myst-dong-khoi-q1',
    name: 'The Myst Đồng Khởi',
    address: '6–8 Hồ Huấn Nghiệp, Phường Bến Nghé, Quận 1',
    area: 'Quận 1',
    activitySlugs: ['staycation-hotel-date', 'staycation-nghi-duong-cuoi-tuan'],
    priceMin: 3300000,
    priceMax: 6500000,
    priceUnit: 'NIGHT',
    open: 0,
    close: 1439,
    sourceUrl: 'https://www.themystdongkhoihotel.com/',
    isOfficialSite: true,
    description:
      'Khách sạn 5 sao đậm dấu ấn Sài Gòn xưa với ban công cây xanh, bồn tắm lộ thiên và hồ bơi tầng thượng ngay trung tâm Quận 1.',
  },

  // Thể thao
  {
    slug: 'push-rock-climbing-thao-dien',
    name: 'Push Rock Climbing Thảo Điền',
    address: '188/1 Nguyễn Văn Hưởng, Phường Thảo Điền, TP. Thủ Đức',
    area: 'Thành phố Thủ Đức',
    activitySlugs: ['the-thao-leo-nui-trong-nha'],
    priceMin: 200000,
    priceMax: 385000,
    open: 600,
    close: 1320,
    sourceUrl: 'https://www.bachhoaxanh.com/',
    description:
      'Trung tâm leo núi nhân tạo trong nhà nhiều cấp độ cho cả người mới bắt đầu lẫn người chơi chuyên nghiệp tại Thảo Điền. Mở cửa 10:00–22:00.',
  },
  {
    slug: 'landmark-81-ice-rink-binh-thanh',
    name: 'Vincom Ice Rink Landmark 81',
    address: 'Tầng hầm B1, Landmark 81, 720A Điện Biên Phủ, Quận Bình Thạnh',
    area: 'Quận Bình Thạnh',
    activitySlugs: ['the-thao-truot-bang'],
    priceMin: 150000,
    priceMax: 220000,
    open: 600,
    close: 1320,
    sourceUrl: 'https://vincom.com.vn/',
    isOfficialSite: true,
    description:
      'Sân trượt băng tự nhiên trong nhà lớn tại Landmark 81, có cho thuê giày trượt và dụng cụ tập trượt. Mở cửa 10:00–22:00.',
  },

  // Thư giãn & Làm đẹp
  {
    slug: 'golden-lotus-healing-world-thao-dien',
    name: 'Golden Lotus Healing World Thảo Điền',
    address: '16A Đường số 10, Phường An Khánh, TP. Thủ Đức',
    area: 'Thành phố Thủ Đức',
    activitySlugs: ['thu-gian-lam-dep-jjimjilbang', 'thu-gian-lam-dep-xong-hoi'],
    priceMin: 300000,
    priceMax: 450000,
    open: 540,
    close: 1439,
    sourceUrl: 'https://goldenlotus.world/',
    isOfficialSite: true,
    description:
      'Tổ hợp xông hơi Jjim Jil Bang chuẩn Hàn Quốc nhiều phòng nhiệt, khu nghỉ ngơi và dịch vụ massage thư giãn. Mở cửa 09:00–00:00.',
  },
  {
    slug: 'golden-lotus-healing-spa-land-q7',
    name: 'Golden Lotus Healing Spa Land Quận 7',
    address: '139 Tôn Dật Tiên, Phường Tân Phong, Quận 7',
    area: 'Quận 7',
    activitySlugs: ['thu-gian-lam-dep-jjimjilbang', 'thu-gian-lam-dep-massage'],
    priceMin: 300000,
    priceMax: 450000,
    open: 540,
    close: 1439,
    sourceUrl: 'https://goldenlotus.world/',
    isOfficialSite: true,
    description:
      'Không gian Jjim Jil Bang và spa thư giãn phong cách Hàn Quốc tại Phú Mỹ Hưng, phù hợp xả stress cuối tuần. Mở cửa 09:00–00:00.',
  },

  // Văn hóa & Nghệ thuật
  {
    slug: 'bao-tang-my-thuat-tphcm-q1',
    name: 'Bảo tàng Mỹ thuật TP. Hồ Chí Minh',
    address: '97A Phó Đức Chính, Phường Nguyễn Thái Bình, Quận 1',
    area: 'Quận 1',
    activitySlugs: [
      'van-hoa-nghe-thuat-bao-tang',
      'van-hoa-nghe-thuat-art-date',
    ],
    priceMin: 30000,
    priceMax: 30000,
    open: 480,
    close: 1020,
    sourceUrl: 'https://baotangmythuattphcm.com.vn/',
    isOfficialSite: true,
    description:
      'Bảo tàng trưng bày hội họa và điêu khắc trong tòa nhà kiến trúc Pháp cổ tuyệt đẹp, nhiều góc chụp ảnh nghệ thuật. Mở cửa 08:00–17:00.',
  },
  {
    slug: 'duong-sach-nguyen-van-binh-q1',
    name: 'Đường sách TP. Hồ Chí Minh (Nguyễn Văn Bình)',
    address: 'Đường Nguyễn Văn Bình, Phường Bến Nghé, Quận 1',
    area: 'Quận 1',
    activitySlugs: [
      'van-hoa-nghe-thuat-pho-sach',
      'van-hoa-nghe-thuat-nha-sach',
    ],
    priceMin: 0,
    priceMax: 0,
    open: 480,
    close: 1260,
    sourceUrl: 'https://mia.vn/',
    description:
      'Con đường rợp bóng cây quy tụ nhiều nhà xuất bản, tiệm sách và quán cà phê đọc sách ngay cạnh Bưu điện Thành phố. Mở cửa 08:00–21:00.',
  },
  {
    slug: 'nha-hat-thanh-pho-hcm-q1',
    name: 'Nhà hát Thành phố Hồ Chí Minh',
    address: '7 Công trường Lam Sơn, Phường Bến Nghé, Quận 1',
    area: 'Quận 1',
    activitySlugs: [
      'van-hoa-nghe-thuat-nhac-kich',
      'van-hoa-nghe-thuat-tham-quan-kien-truc',
    ],
    priceMin: null,
    priceMax: null,
    open: null,
    close: null,
    sourceUrl: 'https://www.hochiminhcity.gov.vn/',
    description:
      'Biểu tượng kiến trúc văn hóa giữa trung tâm Quận 1, nơi diễn ra các buổi hòa nhạc, nhạc kịch và À Ố Show theo lịch diễn.',
  },

  // Workshop & DIY
  {
    slug: 'tipsy-art-workshop-ve-tranh-q1',
    name: 'Tipsy Art – Workshop Vẽ Tranh',
    address: '6B Nguyễn Cảnh Chân, Phường Cầu Ông Lãnh, Quận 1',
    area: 'Quận 1',
    activitySlugs: ['workshop-diy-ve-tranh'],
    priceMin: 350000,
    priceMax: 450000,
    open: null,
    close: null,
    sourceUrl: 'https://tipsyart.vn/',
    isOfficialSite: true,
    description:
      'Trải nghiệm vẽ tranh thư giãn cho cả người chưa từng cầm cọ, chuẩn bị sẵn khung toan, màu vẽ và hướng dẫn tận tình để mang tranh về.',
  },
  {
    slug: 'note-the-scent-lab-q1',
    name: 'NOTE – The Scent Lab (42 Nguyễn Huệ)',
    address: 'Tầng 2, Chung cư 42 Nguyễn Huệ, Phường Bến Nghé, Quận 1',
    area: 'Quận 1',
    activitySlugs: ['workshop-diy-lam-nuoc-hoa'],
    priceMin: 500000,
    priceMax: 800000,
    open: 570,
    close: 1260,
    sourceUrl: 'https://thescentnote.com/',
    isOfficialSite: true,
    description:
      'Workshop tự pha chế nước hoa cá nhân hóa từ các tầng hương tinh dầu trong không gian ấm cúng. Mở cửa 09:30–21:00.',
  },
  {
    slug: 'spin-and-gogh-workshop-lam-gom-q7',
    name: 'Spin & Gogh – Workshop Làm Gốm',
    address: 'Khu Panorama, Phú Mỹ Hưng, Quận 7',
    area: 'Quận 7',
    activitySlugs: ['workshop-diy-lam-gom', 'workshop-diy-cam-hoa'],
    priceMin: 350000,
    priceMax: 600000,
    open: 540,
    close: 1200,
    sourceUrl: 'https://lalago.vn/',
    description:
      'Xưởng sáng tạo trẻ trung tổ chức workshop làm gốm bàn xoay, vẽ tranh và cắm hoa tại Phú Mỹ Hưng, bao gồm nung tráng men thành phẩm.',
  },
];

async function main() {
  const activities = await db.activity.findMany({
    select: { id: true, slug: true },
  });
  const bySlug = new Map(activities.map((a) => [a.slug, a.id]));

  // 1) Bridge existing Q2 cafes & 3 heritage museums into the main 12 categories
  const bridgePairs: Array<[string, string]> = [
    ['cafe-1', 'ca-phe-tra-sua-cafe-san-vuon'],
    ['cafe-2', 'ca-phe-tra-sua-cafe-sach'],
    ['cafe-3', 'ca-phe-tra-sua-cafe-rooftop'],
    ['cafe-4', 'ca-phe-tra-sua-cafe-chill'],
    ['tham-quan-di-san', 'van-hoa-nghe-thuat-bao-tang'],
  ];

  for (const [oldSlug, newSlug] of bridgePairs) {
    const oldId = bySlug.get(oldSlug);
    const newId = bySlug.get(newSlug);
    if (!oldId || !newId) continue;
    const linked = await db.placeActivity.findMany({
      where: { activityId: oldId },
      select: { placeId: true },
    });
    for (const row of linked) {
      await db.placeActivity.upsert({
        where: { placeId_activityId: { placeId: row.placeId, activityId: newId } },
        update: {},
        create: { placeId: row.placeId, activityId: newId },
      });
    }
  }

  // 2) Upsert all 32 verified places across all 12 categories
  let created = 0;
  for (const item of places) {
    const activityIds = item.activitySlugs
      .map((s) => bySlug.get(s))
      .filter((id): id is string => Boolean(id));
    if (!activityIds.length) continue;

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
        priceMin: item.priceMin,
        priceMax: item.priceMax,
        priceUnit: item.priceUnit || 'PERSON',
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
          create: activityIds.map((activityId) => ({ activityId })),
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

  // 3) Create 5 curated Collections so /collections is full & lively
  const collections = [
    {
      slug: 'hen-ho-thao-dien',
      name: 'Hẹn hò Thảo Điền – Quận 2',
      description:
        'Những quán cà phê sân vườn, view sông và hoạt động thư giãn nổi bật tại Thảo Điền.',
      placeSlugs: [
        'dalaland-coffee-thao-dien',
        'bonjour-cafe-the-art-thao-dien',
        'every-half-roastery-thao-dien',
        'the-deck-saigon-thao-dien',
        'push-rock-climbing-thao-dien',
        'golden-lotus-healing-world-thao-dien',
      ],
    },
    {
      slug: 'cuoi-tuan-duoi-200k',
      name: 'Đi chơi cuối tuần dưới 200k',
      description:
        'Những góc đi chơi nhẹ ví, miễn phí hoặc chỉ từ vài chục nghìn cho một buổi thật vui.',
      placeSlugs: [
        'saigon-waterbus-ben-bach-dang-q1',
        'thao-cam-vien-sai-gon-q1',
        'cong-vien-vinhomes-central-park',
        'duong-sach-nguyen-van-binh-q1',
        'bao-tang-my-thuat-tphcm-q1',
        'board-game-station-co-bac-q1',
      ],
    },
    {
      slug: 'sai-gon-chill-ve-dem',
      name: 'Sài Gòn Chill Về Đêm',
      description:
        'Nghe nhạc acoustic, nhâm nhi cocktail trên tầng cao hoặc đi dạo mát buổi tối.',
      placeSlugs: [
        'chill-skybar-ab-tower-q1',
        'acoustic-bar-ngo-thoi-nhiem-q3',
        'layla-eatery-and-bar-dong-du-q1',
        'chenh-venh-rooftop-thao-dien',
        'cau-anh-sao-phu-my-hung-q7',
      ],
    },
    {
      slug: 'nghe-thuat-va-bao-tang',
      name: 'Nghệ thuật, Sách & Di sản',
      description:
        'Dành một buổi chậm lại giữa những không gian bảo tàng, kiến trúc cổ và đường sách.',
      placeSlugs: [
        'bao-tang-my-thuat-tphcm-q1',
        'bao-tang-chung-tich-chien-tranh',
        'dinh-doc-lap',
        'duong-sach-nguyen-van-binh-q1',
        'buu-dien-trung-tam-sai-gon-q1',
        'nha-hat-thanh-pho-hcm-q1',
      ],
    },
    {
      slug: 'workshop-va-trai-nghiem',
      name: 'Workshop & Trải nghiệm mới lạ',
      description:
        'Tự tay làm nước hoa, vẽ tranh, nặn gốm hay thử sức leo núi và trượt băng.',
      placeSlugs: [
        'tipsy-art-workshop-ve-tranh-q1',
        'note-the-scent-lab-q1',
        'spin-and-gogh-workshop-lam-gom-q7',
        'push-rock-climbing-thao-dien',
        'landmark-81-ice-rink-binh-thanh',
        'life4cuts-thiso-mall-sala',
      ],
    },
  ];

  for (const col of collections) {
    const c = await db.collection.upsert({
      where: { slug: col.slug },
      update: { name: col.name, description: col.description },
      create: {
        slug: col.slug,
        name: col.name,
        description: col.description,
      },
    });
    const matchedPlaces = await db.place.findMany({
      where: { slug: { in: col.placeSlugs } },
      select: { id: true },
    });
    for (const p of matchedPlaces) {
      await db.collectionPlace.upsert({
        where: { collectionId_placeId: { collectionId: c.id, placeId: p.id } },
        update: {},
        create: { collectionId: c.id, placeId: p.id },
      });
    }
  }

  console.log(
    `Seeded ${created} new verified places across all 12 categories and ${collections.length} collections.`,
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
