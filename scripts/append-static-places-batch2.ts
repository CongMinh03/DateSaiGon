import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

type StaticPlace = {
  slug: string;
  name: string;
  description: string;
  address: string;
  area: string;
  city: string;
  latitude: number | null;
  longitude: number | null;
  priceMin: number | null;
  priceMax: number | null;
  priceUnit: string;
  durationMinutes: number;
  openingHours: Record<string, { open: number; close: number }> | null;
  imageUrl: string | null;
  activitySlugs: string[];
  links: { platform: string; url: string; isOfficial: boolean }[];
  sources: {
    sourceType: string;
    sourceUrl: string;
    licenseInformation: string | null;
  }[];
};

type StaticBundle = {
  generatedAt: string;
  city: string;
  totalPlaces: number;
  places: StaticPlace[];
  collections: {
    slug: string;
    name: string;
    description: string;
    placeSlugs: string[];
  }[];
};

const makeHours = (open: number, close: number) =>
  Object.fromEntries(
    Array.from({ length: 7 }, (_, day) => [String(day), { open, close }]),
  );

type RawItem = {
  slug: string;
  name: string;
  address: string;
  area: string;
  lat: number;
  lon: number;
  activitySlugs: string[];
  priceMin: number | null;
  priceMax: number | null;
  priceUnit?: string;
  open: number | null;
  close: number | null;
  sourceUrl: string;
  description: string;
};

const NEW_PLACES: RawItem[] = [
  // ===================== NGOÀI TRỜI & GLAMPING =====================
  {
    slug: 'vietgangz-glamping-club-thu-duc',
    name: 'Vietgangz Glamping Club Thủ Đức',
    address: '169 Đường số 5, Phường Long Phước, Thành phố Thủ Đức',
    area: 'Thành phố Thủ Đức',
    lat: 10.81695,
    lon: 106.84212,
    activitySlugs: ['ngoai-troi-camping', 'staycation-glamping', 'ngoai-troi-picnic'],
    priceMin: null,
    priceMax: null,
    open: 480,
    close: 1320,
    sourceUrl: 'https://nghiencamtrai.com/',
    description:
      'Khu cắm trại glamping ven sông thoáng mát tại Long Phước, TP. Thủ Đức với lều máy lạnh, tiệc BBQ hoàng hôn, chèo SUP và vườn thú nhỏ.',
  },
  {
    slug: 'family-garden-thao-dien-thu-duc',
    name: 'Family Garden Thảo Điền',
    address: '28 Thảo Điền, Phường Thảo Điền, Thành phố Thủ Đức',
    area: 'Thành phố Thủ Đức',
    lat: 10.80652,
    lon: 106.73392,
    activitySlugs: ['ngoai-troi-i-nong-trai', 'ngoai-troi-picnic'],
    priceMin: null,
    priceMax: null,
    open: 480,
    close: 1200,
    sourceUrl: 'https://danhsach.vn/',
    description:
      'Khu vườn nông trại xanh mát ngay giữa Thảo Điền, phù hợp dạo vườn rau, chăm sóc thú nhỏ và tận hưởng không gian thiên nhiên cuối tuần.',
  },
  {
    slug: 'cong-vien-tao-dan-q1',
    name: 'Công viên Tao Đàn',
    address: '55C Trương Định, Phường Bến Thành, Quận 1',
    area: 'Quận 1',
    lat: 10.77455,
    lon: 106.69242,
    activitySlugs: ['ngoai-troi-dao-pho', 'ngoai-troi-picnic'],
    priceMin: 0,
    priceMax: 0,
    open: 360,
    close: 1320,
    sourceUrl: 'https://suoitien.vn/',
    description:
      'Công viên cổ thụ lâu đời rợp bóng mát giữa trung tâm Quận 1, nổi tiếng với khu đền Hùng, vườn tượng và đường chạy bộ yên bình.',
  },
  {
    slug: 'cong-vien-sala-thu-thiem-thu-duc',
    name: 'Công viên Sala Thủ Thiêm',
    address: '1 Hoàng Thế Thiện, Khu đô thị Sala, Thành phố Thủ Đức',
    area: 'Thành phố Thủ Đức',
    lat: 10.77412,
    lon: 106.72352,
    activitySlugs: [
      'ngoai-troi-dao-pho',
      'ngoai-troi-ngam-hoang-hon',
      'chup-anh-chup-anh-ngoai-canh',
    ],
    priceMin: 0,
    priceMax: 0,
    open: 360,
    close: 1320,
    sourceUrl: 'https://tourtrips.org/',
    description:
      'Công viên xanh hiện đại nổi bật với tiểu cảnh hoa Sala khổng lồ và lối đi dạo thoáng rộng, cực đẹp để chụp ảnh và ngắm hoàng hôn.',
  },
  {
    slug: 'saigon-sup-club-thanh-da-binh-thanh',
    name: 'Saigon SUP Club – Chèo SUP Thanh Đa',
    address: '480/89 Bình Quới, Phường 28, Quận Bình Thạnh',
    area: 'Quận Bình Thạnh',
    lat: 10.82212,
    lon: 106.73182,
    activitySlugs: ['ngoai-troi-cheo-sup', 'ngoai-troi-ngam-hoang-hon'],
    priceMin: null,
    priceMax: null,
    open: 330,
    close: 1110,
    sourceUrl: 'https://odys.vn/',
    description:
      'Điểm chèo thuyền SUP đón bình minh và ngắm hoàng hôn trên sông Sài Gòn khu bán đảo Thanh Đa, có hướng dẫn và áo phao cho người mới.',
  },

  // ===================== GIẢI TRÍ (GO-KART & RẠP PHIM) =====================
  {
    slug: 'kart-1-hello-park-q7',
    name: 'Kart 1 – Đường đua Go-Kart Quận 7',
    address: 'Hello Park, 582/12 Huỳnh Tấn Phát, Phường Tân Phú, Quận 7',
    area: 'Quận 7',
    lat: 10.73365,
    lon: 106.73315,
    activitySlugs: ['giai-tri-go-kart'],
    priceMin: null,
    priceMax: null,
    open: 900,
    close: 1320,
    sourceUrl: 'https://www.coolmate.me/',
    description:
      'Đường đua xe Go-Kart ngoài trời đầy phấn khích tại Quận 7 với xe đua tiêu chuẩn, mũ bảo hiểm và bảng tính thời gian từng vòng chạy.',
  },
  {
    slug: 'city-park-go-kart-global-city-thu-duc',
    name: 'City Park Go-Kart – The Global City',
    address: 'Đường Đỗ Xuân Hợp, Phường An Phú, Thành phố Thủ Đức',
    area: 'Thành phố Thủ Đức',
    lat: 10.79912,
    lon: 106.77152,
    activitySlugs: ['giai-tri-go-kart', 'giai-tri-cong-vien-giai-tri'],
    priceMin: null,
    priceMax: null,
    open: 600,
    close: 1320,
    sourceUrl: 'https://ticketbox.vn/',
    description:
      'Tổ hợp giải trí City Park tại The Global City sở hữu đường đua Go-Kart tích hợp trong nhà và ngoài trời quy mô hàng đầu TP.HCM.',
  },
  {
    slug: 'bhd-star-3-thang-2-q10',
    name: 'BHD Star Cineplex 3 Tháng 2',
    address: 'Tầng 4–5 Vincom Plaza 3/2, 3C Đường 3 Tháng 2, Phường 10, Quận 10',
    area: 'Quận 10',
    lat: 10.77635,
    lon: 106.68085,
    activitySlugs: ['giai-tri-xem-phim'],
    priceMin: 80000,
    priceMax: 160000,
    open: 510,
    close: 1410,
    sourceUrl: 'https://vnpay.vn/',
    description:
      'Cụm rạp chiếu phim BHD Star hiện đại tại Vincom Plaza 3 Tháng 2 Quận 10, nhiều suất chiếu phim mới và giá vé học sinh sinh viên tốt.',
  },
  {
    slug: 'galaxy-cinema-nguyen-du-q1',
    name: 'Galaxy Cinema Nguyễn Du',
    address: '116 Nguyễn Du, Phường Bến Thành, Quận 1',
    area: 'Quận 1',
    lat: 10.77265,
    lon: 106.69332,
    activitySlugs: ['giai-tri-xem-phim'],
    priceMin: 75000,
    priceMax: 150000,
    open: 510,
    close: 1410,
    sourceUrl: 'https://xembando.com/',
    description:
      'Cụm rạp Galaxy quen thuộc ngay trung tâm Quận 1, nằm đối diện Công viên Tao Đàn, thuận tiện hẹn xem phim và dạo phố.',
  },

  // ===================== VĂN HÓA & NGHỆ THUẬT (KỊCH, BẢO TÀNG, GALLERY, SÁCH) =====================
  {
    slug: 'san-khau-kich-idecaf-q1',
    name: 'Sân khấu kịch IDECAF',
    address: '28 Lê Thánh Tôn, Phường Bến Nghé, Quận 1',
    area: 'Quận 1',
    lat: 10.78062,
    lon: 106.70365,
    activitySlugs: ['van-hoa-nghe-thuat-xem-kich'],
    priceMin: null,
    priceMax: null,
    open: 1140,
    close: 1350,
    sourceUrl: 'https://kichidecaf.com/',
    description:
      'Sân khấu kịch nói danh tiếng bậc nhất Sài Gòn tại Quận 1 với các vở diễn tâm lý, hài kịch và lịch sử được dàn dựng công phu.',
  },
  {
    slug: 'nha-hat-kich-5b-vo-van-tan-q3',
    name: 'Nhà hát Kịch Sân khấu nhỏ 5B Võ Văn Tần',
    address: '5B Võ Văn Tần, Phường Võ Thị Sáu, Quận 3',
    area: 'Quận 3',
    lat: 10.77985,
    lon: 106.69145,
    activitySlugs: ['van-hoa-nghe-thuat-xem-kich'],
    priceMin: null,
    priceMax: null,
    open: 1140,
    close: 1350,
    sourceUrl: 'https://showtik.com/',
    description:
      'Không gian kịch nói gần gũi lâu đời tại Quận 3, nổi tiếng với phong cách diễn xuất chân thật sát khán giả.',
  },
  {
    slug: 'duong-sach-thu-duc',
    name: 'Đường sách Thành phố Thủ Đức',
    address: 'Đường Hồ Thị Tư, Phường Hiệp Phú, Thành phố Thủ Đức',
    area: 'Thành phố Thủ Đức',
    lat: 10.84795,
    lon: 106.77452,
    activitySlugs: ['van-hoa-nghe-thuat-pho-sach', 'ngoai-troi-dao-pho'],
    priceMin: 0,
    priceMax: 0,
    open: 480,
    close: 1320,
    sourceUrl: 'https://www.greensm.com/',
    description:
      'Không gian văn hóa đọc ngoài trời thoáng mát tại TP. Thủ Đức với nhiều gian hàng sách, quán cà phê sách và hoạt động cuối tuần.',
  },
  {
    slug: 'bao-tang-ho-chi-minh-ben-nha-rong-q4',
    name: 'Bảo tàng Hồ Chí Minh – Bến Nhà Rồng',
    address: '1 Nguyễn Tất Thành, Phường 12, Quận 4',
    area: 'Quận 4',
    lat: 10.76822,
    lon: 106.70685,
    activitySlugs: [
      'van-hoa-nghe-thuat-bao-tang',
      'van-hoa-nghe-thuat-tham-quan-di-tich',
    ],
    priceMin: 0,
    priceMax: 20000,
    open: 450,
    close: 1020,
    sourceUrl: 'https://bennharong.vn/',
    description:
      'Di tích lịch sử kiến trúc Pháp – Á Đông bên bờ sông Sài Gòn tại Quận 4, lưu giữ nhiều tư liệu quý về Chủ tịch Hồ Chí Minh.',
  },
  {
    slug: 'galerie-quynh-da-kao-q1',
    name: 'Galerie Quynh Contemporary Art',
    address: '118 Nguyễn Văn Thủ, Phường Đa Kao, Quận 1',
    area: 'Quận 1',
    lat: 10.78895,
    lon: 106.69765,
    activitySlugs: [
      'van-hoa-nghe-thuat-gallery',
      'van-hoa-nghe-thuat-trien-lam',
      'van-hoa-nghe-thuat-art-date',
    ],
    priceMin: 0,
    priceMax: 0,
    open: 600,
    close: 1140,
    sourceUrl: 'https://galeriequynh.com/',
    description:
      'Phòng trưng bày nghệ thuật đương đại hàng đầu Việt Nam tại Quận 1, thường xuyên có các triển lãm miễn phí vào cửa (Thứ 3 – Thứ 7).',
  },
  {
    slug: 'phuong-nam-book-city-van-hanh-mall-q10',
    name: 'Phương Nam Book City Vạn Hạnh Mall',
    address: 'Tầng 3 Vạn Hạnh Mall, 11 Sư Vạn Hạnh, Phường 12, Quận 10',
    area: 'Quận 10',
    lat: 10.77042,
    lon: 106.66995,
    activitySlugs: ['van-hoa-nghe-thuat-nha-sach'],
    priceMin: 0,
    priceMax: 150000,
    open: 570,
    close: 1320,
    sourceUrl: 'https://vanhanhmall.com/',
    description:
      'Thành phố sách hiện đại rộng lớn tại Quận 10 với không gian đọc sách thoáng đẹp, văn phòng phẩm dễ thương và quán cà phê bên trong.',
  },

  // ===================== CHILL VỀ ĐÊM (JAZZ, SPEAKEASY, LIVE MUSIC, ROOFTOP) =====================
  {
    slug: 'sax-n-art-jazz-club-thao-dien',
    name: "Sax N' Art Jazz Club",
    address: 'BB4 Hẻm 188 Nguyễn Văn Hưởng, Phường Thảo Điền, Thành phố Thủ Đức',
    area: 'Thành phố Thủ Đức',
    lat: 10.80912,
    lon: 106.72795,
    activitySlugs: ['chill-ve-dem-jazz-bar', 'chill-ve-dem-live-music'],
    priceMin: null,
    priceMax: null,
    open: 1140,
    close: 1439,
    sourceUrl: 'https://saxnartclub.com/',
    description:
      'Câu lạc bộ nhạc Jazz trứ danh do nghệ sĩ saxophone Trần Mạnh Tuấn sáng lập, biểu diễn nhạc sống đẳng cấp mỗi tối tại Thảo Điền.',
  },
  {
    slug: 'yoko-cafe-live-music-q3',
    name: 'Yoko Cafe & Live Music',
    address: '22A Nguyễn Thị Diệu, Phường Võ Thị Sáu, Quận 3',
    area: 'Quận 3',
    lat: 10.77785,
    lon: 106.68942,
    activitySlugs: ['chill-ve-dem-live-music', 'chill-ve-dem-acoustic'],
    priceMin: null,
    priceMax: null,
    open: 480,
    close: 1439,
    sourceUrl: 'https://ghiencaphe.com/',
    description:
      'Tụ điểm nhạc sống indie, rock và acoustic lâu đời được giới trẻ Sài Gòn yêu thích tại Quận 3.',
  },
  {
    slug: 'carmen-bar-ly-tu-trong-q1',
    name: 'Carmen Bar Quận 1',
    address: '8 Lý Tự Trọng, Phường Bến Nghé, Quận 1',
    area: 'Quận 1',
    lat: 10.78122,
    lon: 106.70425,
    activitySlugs: ['chill-ve-dem-live-music', 'chill-ve-dem-cocktail-bar'],
    priceMin: null,
    priceMax: null,
    open: 1140,
    close: 1439,
    sourceUrl: 'https://chillvietnam.com/',
    description:
      'Quán bar nhạc sống phong cách Tây Ban Nha – Latinh sôi động với kiến trúc hầm đá độc đáo ngay trung tâm Quận 1.',
  },
  {
    slug: 'rabbit-hole-speakeasy-bar-q1',
    name: 'Rabbit Hole Speakeasy Bar',
    address: '138 Nam Kỳ Khởi Nghĩa, Phường Bến Nghé, Quận 1',
    area: 'Quận 1',
    lat: 10.77642,
    lon: 106.69815,
    activitySlugs: ['chill-ve-dem-speakeasy', 'chill-ve-dem-cocktail-bar'],
    priceMin: null,
    priceMax: null,
    open: 1080,
    close: 1439,
    sourceUrl: 'https://vnguide.vn/',
    description:
      'Speakeasy cocktail bar ẩn mình dưới tầng hầm sang trọng lấy cảm hứng từ Alice in Wonderland ngay Quận 1.',
  },
  {
    slug: 'blank-lounge-landmark-81-binh-thanh',
    name: 'Blank Lounge Landmark 81',
    address: 'Tầng 75–76 Landmark 81, 208 Nguyễn Hữu Cảnh, Quận Bình Thạnh',
    area: 'Quận Bình Thạnh',
    lat: 10.79498,
    lon: 106.72185,
    activitySlugs: ['chill-ve-dem-rooftop-bar', 'chill-ve-dem-cocktail-bar'],
    priceMin: null,
    priceMax: null,
    open: 570,
    close: 1439,
    sourceUrl: 'https://vnguide.vn/',
    description:
      'Lounge trên tầng 75–76 Landmark 81 với cửa kính chạm trần ngắm trọn thành phố lấp lánh về đêm và thực đơn cocktail cao cấp.',
  },
  {
    slug: 'trang-non-rooftop-binh-thanh',
    name: 'Trăng Non Rooftop Bình Thạnh',
    address: 'Tầng thượng, 302 Nguyễn Văn Đậu, Phường 11, Quận Bình Thạnh',
    area: 'Quận Bình Thạnh',
    lat: 10.81475,
    lon: 106.69352,
    activitySlugs: ['chill-ve-dem-rooftop-bar', 'chill-ve-dem-acoustic'],
    priceMin: 50000,
    priceMax: 130000,
    open: 990,
    close: 1439,
    sourceUrl: 'https://mia.vn/',
    description:
      'Quán rooftop cực chill tại Bình Thạnh với không gian mở thoáng gió, ngắm hoàng hôn và nghe nhạc acoustic nhẹ nhàng.',
  },

  // ===================== MUA SẮM (BLIND BOX & TTTM) =====================
  {
    slug: 'pop-mart-saigon-centre-q1',
    name: 'POP MART Saigon Centre Quận 1',
    address: 'Gian L4-19A Tầng 4 Saigon Centre, 65 Lê Lợi, Phường Bến Nghé, Quận 1',
    area: 'Quận 1',
    lat: 10.77292,
    lon: 106.70088,
    activitySlugs: ['mua-sam-blind-box', 'mua-sam-shopping'],
    priceMin: 250000,
    priceMax: 500000,
    open: 570,
    close: 1320,
    sourceUrl: 'https://www.popmart.com/',
    description:
      'Cửa hàng chính hãng POP MART tại Saigon Centre Quận 1 với đầy đủ các bộ sưu tập blind box Labubu, Skullpanda, Molly, Crybaby.',
  },
  {
    slug: 'pop-mart-crescent-mall-q7',
    name: 'POP MART Crescent Mall Quận 7',
    address: 'Tầng trệt Crescent Mall, 101 Tôn Dật Tiên, Phường Tân Phú, Quận 7',
    area: 'Quận 7',
    lat: 10.72898,
    lon: 106.71872,
    activitySlugs: ['mua-sam-blind-box', 'mua-sam-shopping'],
    priceMin: 250000,
    priceMax: 500000,
    open: 600,
    close: 1320,
    sourceUrl: 'https://www.popmart.com/',
    description:
      'Cửa hàng POP MART chính hãng tại tầng trệt Crescent Mall Quận 7, điểm đến yêu thích cho tín đồ săn blind box art toys.',
  },
  {
    slug: 'vincom-mega-mall-grand-park-thu-duc',
    name: 'Vincom Mega Mall Grand Park Thủ Đức',
    address: 'Khu đô thị Vinhomes Grand Park, Đường Nguyễn Xiển, Thành phố Thủ Đức',
    area: 'Thành phố Thủ Đức',
    lat: 10.84095,
    lon: 106.83512,
    activitySlugs: ['mua-sam-i-mall', 'giai-tri-xem-phim'],
    priceMin: 0,
    priceMax: 350000,
    open: 600,
    close: 1320,
    sourceUrl: 'https://vincom.com.vn/',
    description:
      'Trung tâm thương mại chủ đề công viên xanh lớn bậc nhất khu Đông TP.HCM với hàng trăm thương hiệu mua sắm, ẩm thực và giải trí.',
  },
  {
    slug: 'estella-place-an-phu-thu-duc',
    name: 'Estella Place An Phú',
    address: '88 Song Hành, Phường An Phú, Thành phố Thủ Đức',
    area: 'Thành phố Thủ Đức',
    lat: 10.80225,
    lon: 106.74815,
    activitySlugs: ['mua-sam-i-mall', 'mua-sam-window-shopping'],
    priceMin: 0,
    priceMax: 350000,
    open: 570,
    close: 1320,
    sourceUrl: 'https://estellaplace.com.vn/',
    description:
      'Trung tâm thương mại thiết kế thân thiện gia đình và cặp đôi tại An Phú – Thủ Đức với nhiều nhà hàng ngon, rạp phim và photobooth.',
  },
  {
    slug: 'nowzone-fashion-mall-q1',
    name: 'Nowzone Fashion Mall Quận 1',
    address: '235 Nguyễn Văn Cừ, Phường Nguyễn Cư Trinh, Quận 1',
    area: 'Quận 1',
    lat: 10.76342,
    lon: 106.68255,
    activitySlugs: ['mua-sam-i-mall', 'mua-sam-shopping'],
    priceMin: 0,
    priceMax: 300000,
    open: 570,
    close: 1320,
    sourceUrl: 'https://nowzone.vn/',
    description:
      'Trung tâm thương mại thời trang và ẩm thực quen thuộc ngay ngã tư Nguyễn Văn Cừ, Quận 1 với khu food court đa dạng.',
  },

  // ===================== THỂ THAO (PICKLEBALL & HỒ BƠI) =====================
  {
    slug: 'pickleball-d-joy-thu-thiem-thu-duc',
    name: 'Sân Pickleball D-Joy Thủ Thiêm',
    address: '15/1B Lương Định Của, Công viên Bờ sông Sài Gòn, Thành phố Thủ Đức',
    area: 'Thành phố Thủ Đức',
    lat: 10.77985,
    lon: 106.71285,
    activitySlugs: ['the-thao-pickleball'],
    priceMin: null,
    priceMax: null,
    open: 360,
    close: 1380,
    sourceUrl: 'https://djoy.vn/',
    description:
      'Cụm sân Pickleball quy mô lớn ngay công viên bờ sông Thủ Thiêm dưới chân cầu Ba Son, có cho thuê vợt và lớp hướng dẫn cho người mới.',
  },
  {
    slug: 'pickleball-d-joy-nam-sai-gon-q7',
    name: 'Sân Pickleball D-Joy Nam Sài Gòn Quận 7',
    address: '61 Nguyễn Lương Bằng, Phường Tân Phú, Quận 7',
    area: 'Quận 7',
    lat: 10.72795,
    lon: 106.72355,
    activitySlugs: ['the-thao-pickleball'],
    priceMin: null,
    priceMax: null,
    open: 360,
    close: 1380,
    sourceUrl: 'https://djoy.vn/',
    description:
      'Cụm sân Pickleball tiêu chuẩn thi đấu hiện đại tại Phú Mỹ Hưng, Quận 7 với mái che thoáng mát và đầy đủ tiện ích.',
  },
  {
    slug: 'ho-boi-yet-kieu-q1',
    name: 'Hồ bơi Yết Kiêu Quận 1',
    address: '1 Nguyễn Thị Minh Khai, Phường Bến Nghé, Quận 1',
    area: 'Quận 1',
    lat: 10.79055,
    lon: 106.70525,
    activitySlugs: ['the-thao-boi-loi'],
    priceMin: null,
    priceMax: null,
    open: 330,
    close: 1140,
    sourceUrl: 'https://decathlon.vn/',
    description:
      'Trung tâm thể thao dưới nước chuẩn Olympic ngay cạnh Thảo Cầm Viên Quận 1 với hồ bơi 50m ngoài trời sạch đẹp.',
  },
  {
    slug: 'ho-boi-ky-dong-q3',
    name: 'Hồ bơi Kỳ Đồng Quận 3',
    address: '40 Kỳ Đồng, Phường 9, Quận 3',
    area: 'Quận 3',
    lat: 10.78122,
    lon: 106.68052,
    activitySlugs: ['the-thao-boi-loi'],
    priceMin: null,
    priceMax: null,
    open: 360,
    close: 1140,
    sourceUrl: 'https://hanteco.vn/',
    description:
      'Hồ bơi quen thuộc, nước sạch và có mái che thoáng mát ngay trung tâm Quận 3, phù hợp bơi rèn luyện sức khỏe.',
  },

  // ===================== THƯ GIÃN & LÀM ĐẸP =====================
  {
    slug: 'miu-miu-spa-chu-manh-trinh-q1',
    name: 'Miu Miu Spa Chu Mạnh Trinh',
    address: '4 Chu Mạnh Trinh, Phường Bến Nghé, Quận 1',
    area: 'Quận 1',
    lat: 10.78152,
    lon: 106.70485,
    activitySlugs: ['thu-gian-lam-dep-massage', 'thu-gian-lam-dep-spa-couple'],
    priceMin: null,
    priceMax: null,
    open: 570,
    close: 1380,
    sourceUrl: 'https://haku.vn/',
    description:
      'Hệ thống spa massage body và shiatsu cực kỳ uy tín tại Quận 1 với không gian ấm cúng, yên tĩnh và kỹ thuật viên chuyên nghiệp.',
  },
];

function main() {
  const path = join(process.cwd(), 'prisma', 'data', 'hcm-places.json');
  const bundle = JSON.parse(readFileSync(path, 'utf-8')) as StaticBundle;
  const existingSlugs = new Set(bundle.places.map((p) => p.slug));

  let added = 0;
  for (const item of NEW_PLACES) {
    if (existingSlugs.has(item.slug)) continue;
    bundle.places.push({
      slug: item.slug,
      name: item.name,
      description: item.description,
      address: item.address,
      area: item.area,
      city: 'TP. Hồ Chí Minh',
      latitude: item.lat,
      longitude: item.lon,
      priceMin: item.priceMin,
      priceMax: item.priceMax,
      priceUnit: item.priceUnit || 'PERSON',
      durationMinutes: 90,
      openingHours:
        item.open !== null && item.close !== null
          ? makeHours(item.open, item.close)
          : null,
      imageUrl: null,
      activitySlugs: item.activitySlugs,
      links: [],
      sources: [
        {
          sourceType: 'REFERENCE_GUIDE',
          sourceUrl: item.sourceUrl,
          licenseInformation:
            'Tổng hợp địa chỉ và giờ mở cửa từ nguồn tham khảo công khai TP.HCM.',
        },
      ],
    });
    existingSlugs.add(item.slug);
    added++;
  }

  bundle.totalPlaces = bundle.places.length;
  bundle.generatedAt = new Date().toISOString();
  writeFileSync(path, JSON.stringify(bundle, null, 2), 'utf-8');
  console.log({ added, totalPlaces: bundle.totalPlaces });
}

main();
