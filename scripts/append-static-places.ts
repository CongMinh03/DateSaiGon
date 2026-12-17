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
  open: number | null;
  close: number | null;
  sourceUrl: string;
  description: string;
};

const NEW_PLACES: RawItem[] = [
  // ===================== PHOTOBOOTHS (Photo Palette, MonoBooth, Mothaiba, Trạm Booth, Fun Studio, PixelB, Photoby, Life4Cuts) =====================
  {
    slug: 'photo-palette-nguyen-gia-tri-binh-thanh',
    name: 'Photo Palette Nguyễn Gia Trí',
    address: '16–18 Nguyễn Gia Trí, Phường 25, Quận Bình Thạnh',
    area: 'Quận Bình Thạnh',
    lat: 10.80271,
    lon: 106.71588,
    activitySlugs: ['chup-anh-photobooth', 'chup-anh-self-photo'],
    priceMin: 70000,
    priceMax: 120000,
    open: 570,
    close: 1380,
    sourceUrl: 'https://joelin.cc/',
    description:
      'Chi nhánh Photo Palette phong cách Hàn Quốc thanh lịch tại phố sinh viên Nguyễn Gia Trí, Bình Thạnh với nhiều khung hình trend và phụ kiện xinh.',
  },
  {
    slug: 'photo-palette-huynh-thuc-khang-q1',
    name: 'Photo Palette Huỳnh Thúc Kháng',
    address: '10 Huỳnh Thúc Kháng, Phường Bến Nghé, Quận 1',
    area: 'Quận 1',
    lat: 10.77188,
    lon: 106.70378,
    activitySlugs: ['chup-anh-photobooth', 'chup-anh-self-photo'],
    priceMin: 70000,
    priceMax: 120000,
    open: 570,
    close: 1380,
    sourceUrl: 'https://reviewphotobooth.com/',
    description:
      'Tiệm photobooth Photo Palette ngay trung tâm Quận 1, không gian sáng đẹp với đa dạng phòng chụp màu sắc và kho phụ kiện phong phú.',
  },
  {
    slug: 'photo-palette-phan-van-tri-go-vap',
    name: 'Photo Palette Phan Văn Trị Gò Vấp',
    address: '513 Phan Văn Trị, Phường 5, Quận Gò Vấp',
    area: 'Quận Gò Vấp',
    lat: 10.82455,
    lon: 106.68941,
    activitySlugs: ['chup-anh-photobooth', 'chup-anh-self-photo'],
    priceMin: 70000,
    priceMax: 120000,
    open: 570,
    close: 1380,
    sourceUrl: 'https://reviewphotobooth.com/',
    description:
      'Chi nhánh Photo Palette nổi tiếng trên trục đường Phan Văn Trị, Gò Vấp với nhiều phòng chụp concept Hàn Quốc hiện đại.',
  },
  {
    slug: 'photo-palette-le-trong-tan-tan-phu',
    name: 'Photo Palette Lê Trọng Tấn Tân Phú',
    address: '166 Lê Trọng Tấn, Phường Tây Thạnh, Quận Tân Phú',
    area: 'Quận Tân Phú',
    lat: 10.80912,
    lon: 106.62518,
    activitySlugs: ['chup-anh-photobooth', 'chup-anh-self-photo'],
    priceMin: 70000,
    priceMax: 120000,
    open: 570,
    close: 1380,
    sourceUrl: 'https://reviewphotobooth.com/',
    description:
      'Điểm chụp ảnh photobooth Photo Palette tại Quận Tân Phú, màu ảnh đẹp, nhiều frame dễ thương và tiện ghé sau giờ học, giờ làm.',
  },
  {
    slug: 'photo-palette-hoang-dieu-2-thu-duc',
    name: 'Photo Palette Hoàng Diệu 2 Thủ Đức',
    address: '73 Hoàng Diệu 2, Phường Linh Trung, Thành phố Thủ Đức',
    area: 'Thành phố Thủ Đức',
    lat: 10.85512,
    lon: 106.76695,
    activitySlugs: ['chup-anh-photobooth', 'chup-anh-self-photo'],
    priceMin: 70000,
    priceMax: 120000,
    open: 570,
    close: 1380,
    sourceUrl: 'https://joelin.cc/',
    description:
      'Chi nhánh Photo Palette trên tuyến đường ăn chơi Hoàng Diệu 2, TP. Thủ Đức, rất được giới trẻ và sinh viên yêu thích.',
  },
  {
    slug: 'monobooth-ton-that-thiep-q1',
    name: 'MonoBooth Tôn Thất Thiệp',
    address: 'Tầng 3, 42 Tôn Thất Thiệp, Phường Bến Nghé, Quận 1',
    area: 'Quận 1',
    lat: 10.77452,
    lon: 106.70142,
    activitySlugs: ['chup-anh-photobooth', 'chup-anh-self-photo'],
    priceMin: 80000,
    priceMax: 150000,
    open: 600,
    close: 1290,
    sourceUrl: 'https://boothsummer.com/',
    description:
      'Tiệm photobooth nghệ thuật tối giản tại chung cư 42 Tôn Thất Thiệp, Quận 1 nổi tiếng với ảnh trắng đen và sắc thái vintage tinh tế.',
  },
  {
    slug: 'monobooth-nguyen-hue-q1',
    name: 'MonoBooth Nguyễn Huệ',
    address: '99 Nguyễn Huệ, Phường Bến Nghé, Quận 1',
    area: 'Quận 1',
    lat: 10.77362,
    lon: 106.70371,
    activitySlugs: ['chup-anh-photobooth', 'chup-anh-self-photo'],
    priceMin: 80000,
    priceMax: 150000,
    open: 600,
    close: 1290,
    sourceUrl: 'https://reviewphotobooth.com/',
    description:
      'Chi nhánh MonoBooth ngay phố đi bộ Nguyễn Huệ, Quận 1 với phong cách ảnh tối giản đậm chất tạp chí.',
  },
  {
    slug: 'mothaiba-neutral-photobooth-q3',
    name: 'Mothaiba Neutral Photobooth',
    address: '87 Ngô Thời Nhiệm, Phường Võ Thị Sáu, Quận 3',
    area: 'Quận 3',
    lat: 10.77822,
    lon: 106.68715,
    activitySlugs: ['chup-anh-photobooth', 'chup-anh-self-photo'],
    priceMin: 70000,
    priceMax: 120000,
    open: 570,
    close: 1320,
    sourceUrl: 'https://reviewphotobooth.com/',
    description:
      'Tiệm photobooth tông màu trung tính tối giản cực aesthetic tại Quận 3, ánh sáng tôn da và không gian decor nhẹ nhàng.',
  },
  {
    slug: 'tram-booth-nguyen-hien-q3',
    name: 'Trạm Booth Quận 3',
    address: '28 Nguyễn Hiền, Phường 4, Quận 3',
    area: 'Quận 3',
    lat: 10.77112,
    lon: 106.68245,
    activitySlugs: ['chup-anh-photobooth', 'chup-anh-self-photo'],
    priceMin: 70000,
    priceMax: 120000,
    open: 570,
    close: 1320,
    sourceUrl: 'https://joelin.cc/',
    description:
      'Tiệm photobooth xinh xắn nằm khu Cư xá Đô Thành, Quận 3 với nhiều khung hình sáng tạo và phụ kiện dễ thương.',
  },
  {
    slug: 'life4cuts-su-van-hanh-q10',
    name: 'Life4Cuts Sư Vạn Hạnh Quận 10',
    address: '537 Sư Vạn Hạnh, Phường 12, Quận 10',
    area: 'Quận 10',
    lat: 10.77285,
    lon: 106.66865,
    activitySlugs: ['chup-anh-photobooth', 'chup-anh-self-photo'],
    priceMin: 70000,
    priceMax: 120000,
    open: 540,
    close: 1380,
    sourceUrl: 'https://www.elle.vn/',
    description:
      'Chi nhánh photobooth Life4Cuts ngay trục đường Sư Vạn Hạnh sầm uất của Quận 10 với đầy đủ khung hình K-Pop và hoạt hình độc quyền.',
  },
  {
    slug: 'life4cuts-nguyen-hue-q1',
    name: 'Life4Cuts Phố đi bộ Nguyễn Huệ',
    address: '68 Nguyễn Huệ, Phường Bến Nghé, Quận 1',
    area: 'Quận 1',
    lat: 10.77401,
    lon: 106.70342,
    activitySlugs: ['chup-anh-photobooth', 'chup-anh-self-photo'],
    priceMin: 70000,
    priceMax: 120000,
    open: 540,
    close: 1380,
    sourceUrl: 'https://www.elle.vn/',
    description:
      'Tiệm Life4Cuts ngay mặt tiền phố đi bộ Nguyễn Huệ, Quận 1, cực tiện ghé chụp ảnh lưu niệm khi dạo phố tối.',
  },
  {
    slug: 'photoby-vietnam-nguyen-binh-khiem-q1',
    name: 'Photoby Vietnam Quận 1',
    address: '113 Nguyễn Bỉnh Khiêm, Phường Đa Kao, Quận 1',
    area: 'Quận 1',
    lat: 10.79012,
    lon: 106.69891,
    activitySlugs: ['chup-anh-photobooth', 'chup-anh-self-photo'],
    priceMin: 70000,
    priceMax: 120000,
    open: 540,
    close: 1320,
    sourceUrl: 'https://www.elle.vn/',
    description:
      'Tiệm chụp ảnh lấy liền chuẩn Hàn tại Quận 1 với không gian trẻ trung, ánh sáng sắc nét và nhiều phụ kiện hóa trang.',
  },
  {
    slug: 'fun-studio-dien-bien-phu-q10',
    name: 'Fun Studio Điện Biên Phủ Quận 10',
    address: '482 Điện Biên Phủ, Phường 11, Quận 10',
    area: 'Quận 10',
    lat: 10.77475,
    lon: 106.67885,
    activitySlugs: ['chup-anh-photobooth', 'chup-anh-self-photo'],
    priceMin: 70000,
    priceMax: 120000,
    open: 540,
    close: 1350,
    sourceUrl: 'https://reviewphotobooth.com/',
    description:
      'Tiệm photobooth Fun Studio ngay ngã tư Cao Thắng – Điện Biên Phủ, Quận 10 với nhiều phòng chụp màu sắc rực rỡ.',
  },
  {
    slug: 'fun-studio-go-vap',
    name: 'Fun Studio Gò Vấp',
    address: '20 Đường số 53, Phường 14, Quận Gò Vấp',
    area: 'Quận Gò Vấp',
    lat: 10.84612,
    lon: 106.64582,
    activitySlugs: ['chup-anh-photobooth', 'chup-anh-self-photo'],
    priceMin: 70000,
    priceMax: 120000,
    open: 540,
    close: 1350,
    sourceUrl: 'https://reviewphotobooth.com/',
    description:
      'Chi nhánh photobooth Fun Studio tại Gò Vấp, nhiều khung hình dễ thương và phụ kiện chụp ảnh theo mùa.',
  },
  {
    slug: 'pixelb-photobooth-bau-cat-tan-binh',
    name: 'PixelB Vintage Photobooth',
    address: '31A Bàu Cát 1, Phường 14, Quận Tân Bình',
    area: 'Quận Tân Bình',
    lat: 10.79318,
    lon: 106.64162,
    activitySlugs: ['chup-anh-photobooth', 'chup-anh-self-photo'],
    priceMin: 70000,
    priceMax: 120000,
    open: 540,
    close: 1350,
    sourceUrl: 'https://joelin.cc/',
    description:
      'Tiệm photobooth concept vintage dễ thương khu Bàu Cát, Tân Bình với tông màu film ấm áp và nhiều góc gương check-in.',
  },
  {
    slug: 'fun-studio-lotte-cong-hoa-tan-binh',
    name: 'Fun Studio Pico Plaza Cộng Hòa',
    address: 'Tầng 4 Pico Plaza, 20 Cộng Hòa, Phường 12, Quận Tân Bình',
    area: 'Quận Tân Bình',
    lat: 10.80128,
    lon: 106.65215,
    activitySlugs: ['chup-anh-photobooth', 'chup-anh-self-photo'],
    priceMin: 70000,
    priceMax: 120000,
    open: 570,
    close: 1320,
    sourceUrl: 'https://joelin.cc/',
    description:
      'Khu photobooth Fun Studio cạnh rạp Lotte Cinema Cộng Hòa, Tân Bình, tiện chụp ảnh trước hoặc sau khi xem phim.',
  },

  // ===================== WORKSHOPS (Gốm, Nến thơm, Vẽ tranh, Nước hoa) =====================
  {
    slug: 'gom-sai-gon-ly-tu-trong-q1',
    name: 'Gốm Sài Gòn Workshop',
    address: 'Lầu 2, 26 Lý Tự Trọng, Phường Bến Nghé, Quận 1',
    area: 'Quận 1',
    lat: 10.77802,
    lon: 106.70198,
    activitySlugs: ['workshop-diy-lam-gom', 'workshop-diy-lam-do-handmade'],
    priceMin: null,
    priceMax: null,
    open: 540,
    close: 1260,
    sourceUrl: 'https://vinpearl.com/',
    description:
      'Không gian workshop nặn gốm và xoay bàn xoay nổi tiếng ngay chung cư cổ 26 Lý Tự Trọng, Quận 1.',
  },
  {
    slug: 'coming-home-candle-q1',
    name: 'Coming Home Candle Workshop',
    address: 'Tầng 1, 158/17 Nguyễn Công Trứ, Phường Nguyễn Thái Bình, Quận 1',
    area: 'Quận 1',
    lat: 10.76885,
    lon: 106.69965,
    activitySlugs: ['workshop-diy-lam-nen-thom'],
    priceMin: null,
    priceMax: null,
    open: 540,
    close: 1260,
    sourceUrl: 'https://www.coolmate.me/',
    description:
      'Tiệm workshop làm nến thơm ấm cúng tại Quận 1, tự tay phối tinh dầu và trang trí hũ nến làm quà tặng.',
  },
  {
    slug: 'diy-house-ho-hao-hon-q1',
    name: 'DIY House Hồ Hảo Hớn',
    address: '42/7 Hồ Hảo Hớn, Phường Cô Giang, Quận 1',
    area: 'Quận 1',
    lat: 10.76212,
    lon: 106.69395,
    activitySlugs: ['workshop-diy-lam-nen-thom', 'workshop-diy-lam-do-handmade'],
    priceMin: null,
    priceMax: null,
    open: 540,
    close: 1260,
    sourceUrl: 'https://www.coolmate.me/',
    description:
      'Không gian sáng tạo thủ công tại Quận 1 với các buổi workshop làm nến thơm, xà phòng và đồ handmade.',
  },
  {
    slug: 'nep-art-studio-suong-nguyet-anh-q1',
    name: 'Nép Art Studio',
    address: '120 Sương Nguyệt Ánh, Phường Bến Thành, Quận 1',
    area: 'Quận 1',
    lat: 10.77171,
    lon: 106.68895,
    activitySlugs: ['workshop-diy-ve-tranh', 'van-hoa-nghe-thuat-art-date'],
    priceMin: null,
    priceMax: null,
    open: 540,
    close: 1260,
    sourceUrl: 'https://mia.vn/',
    description:
      'Studio tổ chức workshop vẽ tranh thư giãn ngay trung tâm Quận 1, phù hợp cho cả người chưa từng học vẽ.',
  },
  {
    slug: 'bopbi-house-workshop-gom-q3',
    name: 'Bopbi House – Workshop Làm Gốm',
    address: '6C Tú Xương, Phường Võ Thị Sáu, Quận 3',
    area: 'Quận 3',
    lat: 10.77935,
    lon: 106.68905,
    activitySlugs: ['workshop-diy-lam-gom', 'workshop-diy-lam-do-handmade'],
    priceMin: null,
    priceMax: null,
    open: 540,
    close: 1260,
    sourceUrl: 'https://mia.vn/',
    description:
      'Xưởng gốm sân vườn xanh mát trên đường Tú Xương, Quận 3 chuyên tổ chức workshop nặn tay và xoay gốm cuối tuần.',
  },
  {
    slug: 'diy-house-hai-ba-trung-q3',
    name: 'DIY House Hai Bà Trưng Quận 3',
    address: '187/3 Hai Bà Trưng, Phường Võ Thị Sáu, Quận 3',
    area: 'Quận 3',
    lat: 10.78521,
    lon: 106.69385,
    activitySlugs: ['workshop-diy-lam-nen-thom', 'workshop-diy-lam-do-handmade'],
    priceMin: null,
    priceMax: null,
    open: 540,
    close: 1260,
    sourceUrl: 'https://mia.vn/',
    description:
      'Tiệm workshop làm nến thơm, sáp thơm và đồ thủ công nhỏ xinh trong hẻm yên tĩnh tại Quận 3.',
  },
  {
    slug: 'rom-handmade-nen-thom-q7',
    name: 'Rọm Handmade Workshop Quận 7',
    address: '33/7 Đường số 1, Phường Bình Thuận, Quận 7',
    area: 'Quận 7',
    lat: 10.74295,
    lon: 106.72615,
    activitySlugs: ['workshop-diy-lam-nen-thom', 'workshop-diy-lam-do-handmade'],
    priceMin: null,
    priceMax: null,
    open: 540,
    close: 1260,
    sourceUrl: 'https://www.coolmate.me/',
    description:
      'Không gian workshop làm nến thơm và quà tặng thủ công ấm cúng tại Quận 7.',
  },
  {
    slug: 'co-bay-art-studio-q7',
    name: 'Cọ Bay Art Studio Quận 7',
    address: '695 Trần Xuân Soạn, Phường Tân Hưng, Quận 7',
    area: 'Quận 7',
    lat: 10.74952,
    lon: 106.69745,
    activitySlugs: ['workshop-diy-ve-tranh'],
    priceMin: null,
    priceMax: null,
    open: 540,
    close: 1260,
    sourceUrl: 'https://finhay.com.vn/',
    description:
      'Studio vẽ tranh Acrylic và màu nước tại Quận 7 dành cho cặp đôi, nhóm bạn hoặc người muốn thư giãn cuối tuần.',
  },
  {
    slug: 'clover-pottery-studio-binh-thanh',
    name: 'Clover Pottery Studio & Cafe',
    address: 'Lầu 1, 193 Lê Quang Định, Phường 7, Quận Bình Thạnh',
    area: 'Quận Bình Thạnh',
    lat: 10.80872,
    lon: 106.69465,
    activitySlugs: ['workshop-diy-lam-gom', 'ca-phe-tra-sua-cafe-concept'],
    priceMin: null,
    priceMax: null,
    open: 540,
    close: 1260,
    sourceUrl: 'https://finhay.com.vn/',
    description:
      'Xưởng gốm kết hợp quán cà phê ấm áp tại Bình Thạnh, có lớp xoay gốm và tô màu gốm cho người mới bắt đầu.',
  },
  {
    slug: 'thom-heaven-workshop-binh-thanh',
    name: 'Thơm Heaven Workshop Nến Thơm',
    address: '412/16 Nơ Trang Long, Phường 13, Quận Bình Thạnh',
    area: 'Quận Bình Thạnh',
    lat: 10.81865,
    lon: 106.70142,
    activitySlugs: ['workshop-diy-lam-nen-thom'],
    priceMin: null,
    priceMax: null,
    open: 540,
    close: 1260,
    sourceUrl: 'https://freshhomelab.com/',
    description:
      'Không gian trải nghiệm tự pha chế mùi hương và đổ nến thơm thủ công tại Bình Thạnh.',
  },
  {
    slug: 'kloud-art-vinhomes-binh-thanh',
    name: 'Kloud Art Vinhomes Central Park',
    address: 'SH.09 Park 4, Vinhomes Central Park, Phường 22, Quận Bình Thạnh',
    area: 'Quận Bình Thạnh',
    lat: 10.79422,
    lon: 106.72195,
    activitySlugs: ['workshop-diy-ve-tranh', 'workshop-diy-lam-gom'],
    priceMin: null,
    priceMax: null,
    open: 540,
    close: 1260,
    sourceUrl: 'https://kloudart.com/',
    description:
      'Studio nghệ thuật hiện đại trong khu Vinhomes Central Park Bình Thạnh chuyên workshop vẽ tranh và gốm sáng tạo.',
  },
  {
    slug: 'first-sight-present-phu-nhuan',
    name: 'First Sight Present Workshop',
    address: '23 Hoa Huệ, Phường 7, Quận Phú Nhuận',
    area: 'Quận Phú Nhuận',
    lat: 10.80015,
    lon: 106.68812,
    activitySlugs: ['workshop-diy-lam-nen-thom', 'workshop-diy-lam-do-handmade'],
    priceMin: null,
    priceMax: null,
    open: 540,
    close: 1260,
    sourceUrl: 'https://firstsight.vn/',
    description:
      'Tiệm workshop làm nến thơm và quà tặng thủ công nhỏ xinh ngay khu đường Hoa – Phú Nhuận.',
  },
  {
    slug: 'note-the-scent-lab-thao-dien',
    name: 'NOTE – The Scent Lab Thảo Điền',
    address: '34 Nguyễn Duy Hiệu, Phường Thảo Điền, Thành phố Thủ Đức',
    area: 'Thành phố Thủ Đức',
    lat: 10.80492,
    lon: 106.73645,
    activitySlugs: ['workshop-diy-lam-nuoc-hoa'],
    priceMin: null,
    priceMax: null,
    open: 540,
    close: 1260,
    sourceUrl: 'https://thescentnote.com/',
    description:
      'Phòng lab điều chế nước hoa nổi tiếng tại Thảo Điền, nơi bạn tự chọn tầng hương và pha chai nước hoa mang dấu ấn riêng.',
  },
  {
    slug: 'kloud-art-thao-dien-thu-duc',
    name: 'Kloud Art Thảo Điền',
    address: '58 Đường số 47, Phường An Khánh, Thành phố Thủ Đức',
    area: 'Thành phố Thủ Đức',
    lat: 10.80312,
    lon: 106.73182,
    activitySlugs: ['workshop-diy-ve-tranh', 'workshop-diy-lam-gom'],
    priceMin: null,
    priceMax: null,
    open: 540,
    close: 1260,
    sourceUrl: 'https://kloudart.com/',
    description:
      'Không gian workshop hội họa và nghệ thuật sáng tạo thoáng đãng tại khu Thảo Điền – An Khánh, TP. Thủ Đức.',
  },

  // ===================== BOWLING & DREAM GAMES =====================
  {
    slug: 'superbowl-diamond-plaza-q1',
    name: 'Superbowl Diamond Plaza',
    address: 'Tầng 5 Diamond Plaza, 34 Lê Duẩn, Phường Bến Nghé, Quận 1',
    area: 'Quận 1',
    lat: 10.78085,
    lon: 106.69862,
    activitySlugs: ['giai-tri-bowling', 'giai-tri-arcade'],
    priceMin: 80000,
    priceMax: 160000,
    open: 570,
    close: 1320,
    sourceUrl: 'https://mia.vn/',
    description:
      'Khu chơi bowling hiện đại lâu đời ngay trung tâm Quận 1 trên tầng 5 Diamond Plaza, dễ dàng kết hợp ăn uống và dạo Nhà thờ Đức Bà.',
  },
  {
    slug: 'powerbowl-the-garden-mall-q5',
    name: 'PowerBowl The Garden Mall Quận 5',
    address: 'Tầng 1 The Garden Mall, 190 Hồng Bàng, Phường 12, Quận 5',
    area: 'Quận 5',
    lat: 10.75365,
    lon: 106.65665,
    activitySlugs: ['giai-tri-bowling', 'giai-tri-arcade'],
    priceMin: 70000,
    priceMax: 150000,
    open: 570,
    close: 1320,
    sourceUrl: 'https://mia.vn/',
    description:
      'Khu vui chơi bowling và máy game giải trí tại The Garden Mall Quận 5, rộng rãi và sôi động cho nhóm bạn hoặc cặp đôi.',
  },
  {
    slug: 'powerbowl-388-van-hanh-mall-q10',
    name: 'PowerBowl 388 Vạn Hạnh Mall',
    address: 'Tầng 5 Vạn Hạnh Mall, 11 Sư Vạn Hạnh, Phường 12, Quận 10',
    area: 'Quận 10',
    lat: 10.77045,
    lon: 106.66988,
    activitySlugs: ['giai-tri-bowling', 'giai-tri-arcade'],
    priceMin: 80000,
    priceMax: 160000,
    open: 570,
    close: 1320,
    sourceUrl: 'https://vanhanhmall.com/',
    description:
      'Sân chơi bowling tiêu chuẩn ngay tầng 5 Vạn Hạnh Mall Quận 10 với nhiều làn bóng hiện đại và ánh đèn neon cực vui.',
  },
  {
    slug: 'dream-games-aeon-mall-tan-phu',
    name: 'Dream Games AEON Mall Tân Phú',
    address: 'Tầng 2 AEON Mall Tân Phú Celadon, 30 Tân Thắng, Quận Tân Phú',
    area: 'Quận Tân Phú',
    lat: 10.80155,
    lon: 106.61775,
    activitySlugs: ['giai-tri-bowling', 'giai-tri-arcade', 'giai-tri-gap-gau-bong'],
    priceMin: 70000,
    priceMax: 180000,
    open: 600,
    close: 1320,
    sourceUrl: 'https://aeonmall-tanphuceladon.com.vn/',
    description:
      'Tổ hợp giải trí Nhật Bản cực lớn tại AEON Mall Tân Phú gồm bowling, gắp thú bông, đua xe arcade và trò chơi vận động.',
  },
  {
    slug: 'dream-games-aeon-mall-binh-tan',
    name: 'Dream Games AEON Mall Bình Tân',
    address: 'Tầng 1–2 AEON Mall Bình Tân, Số 1 Đường số 17A, Quận Bình Tân',
    area: 'Quận Bình Tân',
    lat: 10.74278,
    lon: 106.61192,
    activitySlugs: ['giai-tri-bowling', 'giai-tri-arcade', 'giai-tri-gap-gau-bong'],
    priceMin: 70000,
    priceMax: 180000,
    open: 600,
    close: 1320,
    sourceUrl: 'https://dreamgames-net.com/',
    description:
      'Khu vui chơi Dream Games & Dream Stadium tại AEON Mall Bình Tân với sân bowling, máy gắp thú và khu trò chơi hiện đại.',
  },
  {
    slug: 'speedbowl-vincom-go-vap',
    name: 'Speedbowl Vincom Plaza Gò Vấp',
    address: 'Tầng 5 Vincom Plaza Gò Vấp, 12 Phan Văn Trị, Phường 7, Quận Gò Vấp',
    area: 'Quận Gò Vấp',
    lat: 10.82712,
    lon: 106.68875,
    activitySlugs: ['giai-tri-bowling'],
    priceMin: 70000,
    priceMax: 150000,
    open: 600,
    close: 1320,
    sourceUrl: 'https://vincom.com.vn/',
    description:
      'Khu chơi bowling hiện đại trên tầng 5 Vincom Plaza Phan Văn Trị, Gò Vấp, rất tiện kết hợp xem phim CGV và ăn uống.',
  },
  {
    slug: 'megabowl-bowling-thu-duc',
    name: 'Megabowl Bowling Center Thủ Đức',
    address: 'Tầng 2 CBD Premium Home, 125 Đồng Văn Cống, Thành phố Thủ Đức',
    area: 'Thành phố Thủ Đức',
    lat: 10.77932,
    lon: 106.75912,
    activitySlugs: ['giai-tri-bowling'],
    priceMin: 70000,
    priceMax: 150000,
    open: 570,
    close: 1320,
    sourceUrl: 'https://kenh14.vn/',
    description:
      'Trung tâm bowling rộng rãi tại khu Thạnh Mỹ Lợi – TP. Thủ Đức với nhiều làn bóng và giá chơi hợp lý.',
  },
  {
    slug: 'powerbowl-cantavil-an-phu-thu-duc',
    name: 'PowerBowl Cantavil Premier',
    address: 'Tầng 5 Cantavil Premier, 1 Song Hành, Phường An Phú, Thành phố Thủ Đức',
    area: 'Thành phố Thủ Đức',
    lat: 10.80052,
    lon: 106.74685,
    activitySlugs: ['giai-tri-bowling'],
    priceMin: 80000,
    priceMax: 160000,
    open: 570,
    close: 1320,
    sourceUrl: 'https://hdvlocal.com/',
    description:
      'Khu chơi bowling chất lượng ngay tại Cantavil Premier An Phú, TP. Thủ Đức.',
  },

  // ===================== BOARD GAME CAFES =====================
  {
    slug: 'the-prow-board-game-q1',
    name: 'The Prow Coffee & Board Game',
    address: '148 Lê Thị Riêng, Phường Bến Thành, Quận 1',
    area: 'Quận 1',
    lat: 10.77122,
    lon: 106.69042,
    activitySlugs: ['giai-tri-board-game', 'ca-phe-tra-sua-cafe-chill'],
    priceMin: 50000,
    priceMax: 100000,
    open: 540,
    close: 1350,
    sourceUrl: 'https://ipos.vn/',
    description:
      'Quán cà phê board game ấm cúng ngay trung tâm Quận 1 với hàng trăm tựa game từ nhẹ nhàng đến chiến thuật.',
  },
  {
    slug: 'cashflow-cafe-board-game-q10',
    name: 'Cashflow Cafe – Board Game Space',
    address: '7A/19 Thành Thái, Phường 14, Quận 10',
    area: 'Quận 10',
    lat: 10.77225,
    lon: 106.66345,
    activitySlugs: ['giai-tri-board-game'],
    priceMin: 45000,
    priceMax: 90000,
    open: 540,
    close: 1350,
    sourceUrl: 'https://www.bachhoaxanh.com/',
    description:
      'Điểm tụ họp board game lâu đời tại Quận 10 với kho game phong phú và nhân viên hướng dẫn luật chơi nhiệt tình.',
  },
  {
    slug: 'the-guild-board-game-cafe-q10',
    name: 'The Guild Board Game Cafe',
    address: '429 Hòa Hảo, Phường 5, Quận 10',
    area: 'Quận 10',
    lat: 10.76152,
    lon: 106.66485,
    activitySlugs: ['giai-tri-board-game'],
    priceMin: 45000,
    priceMax: 90000,
    open: 540,
    close: 1350,
    sourceUrl: 'https://mia.vn/',
    description:
      'Quán board game rộng rãi tại Quận 10 với không gian thoải mái cho cả cặp đôi lẫn hội bạn đông người.',
  },
  {
    slug: 'chus-coffee-board-game-q10',
    name: 'Chus Coffee & Board Game',
    address: '40/1 Nguyễn Giản Thanh, Phường 15, Quận 10',
    area: 'Quận 10',
    lat: 10.77985,
    lon: 106.66421,
    activitySlugs: ['giai-tri-board-game', 'ca-phe-tra-sua-cafe-chill'],
    priceMin: 45000,
    priceMax: 85000,
    open: 540,
    close: 1350,
    sourceUrl: 'https://ybox.vn/',
    description:
      'Quán cà phê board game dễ thương khu Cư xá Bắc Hải, Quận 10 với nhiều game Ma Sói, Uno, Splendor, Catan.',
  },
  {
    slug: 'd20-boardgame-cafe-phu-nhuan',
    name: 'd20 Boardgame Cafe Phú Nhuận',
    address: '34 Trương Quốc Dung, Phường 10, Quận Phú Nhuận',
    area: 'Quận Phú Nhuận',
    lat: 10.79745,
    lon: 106.67362,
    activitySlugs: ['giai-tri-board-game'],
    priceMin: 50000,
    priceMax: 95000,
    open: 540,
    close: 1350,
    sourceUrl: 'https://mia.vn/',
    description:
      'Quán board game cực nổi tiếng tại Phú Nhuận với kho hơn 300 tựa game cập nhật liên tục và đồ uống ngon.',
  },
  {
    slug: 'board-game-space-binh-thanh',
    name: 'Board Game Space Bình Thạnh',
    address: '63M Ung Văn Khiêm, Phường 25, Quận Bình Thạnh',
    area: 'Quận Bình Thạnh',
    lat: 10.80542,
    lon: 106.71892,
    activitySlugs: ['giai-tri-board-game'],
    priceMin: 45000,
    priceMax: 90000,
    open: 540,
    close: 1350,
    sourceUrl: 'https://boardgamecf.com/',
    description:
      'Không gian chơi board game sôi động tại Bình Thạnh, có quản trò hướng dẫn cực dễ nhập cuộc cho người mới.',
  },
  {
    slug: 'greenway-board-game-q7',
    name: 'Greenway Coffee & Board Game Quận 7',
    address: 'B68 Đường số 3, KDC Kim Sơn, Phường Tân Phong, Quận 7',
    area: 'Quận 7',
    lat: 10.73512,
    lon: 106.69945,
    activitySlugs: ['giai-tri-board-game', 'ca-phe-tra-sua-cafe-chill'],
    priceMin: 45000,
    priceMax: 90000,
    open: 540,
    close: 1320,
    sourceUrl: 'https://ipos.vn/',
    description:
      'Quán cà phê kết hợp board game thân thiện tại khu KDC Kim Sơn, Quận 7, thích hợp tụ tập cuối tuần.',
  },

  // ===================== ESCAPE ROOMS =====================
  {
    slug: 'master-escape-room-tran-phu-q5',
    name: 'Master Escape Room Quận 5',
    address: 'Tầng 1, 226 Trần Phú, Phường 9, Quận 5',
    area: 'Quận 5',
    lat: 10.75735,
    lon: 106.67315,
    activitySlugs: ['giai-tri-escape-room'],
    priceMin: null,
    priceMax: null,
    open: 570,
    close: 1380,
    sourceUrl: 'https://masterescape.vn/',
    description:
      'Chi nhánh Master Escape Room tại Quận 5 với nhiều phòng chơi giải đố nhập vai đầu tư bối cảnh và âm thanh sống động.',
  },
  {
    slug: 'real-escape-room-su-van-hanh-q10',
    name: 'Real Escape Room Sư Vạn Hạnh',
    address: '662/3 Sư Vạn Hạnh, Phường 12, Quận 10',
    area: 'Quận 10',
    lat: 10.77455,
    lon: 106.66812,
    activitySlugs: ['giai-tri-escape-room'],
    priceMin: null,
    priceMax: null,
    open: 570,
    close: 1380,
    sourceUrl: 'https://realescape.vn/',
    description:
      'Phòng chơi giải đố thực tế Real Escape Room tại Quận 10 với nhiều cốt truyện trinh thám, phiêu lưu và kinh dị hấp dẫn.',
  },
  {
    slug: 'real-escape-room-phan-dang-luu-phu-nhuan',
    name: 'Real Escape Room Phú Nhuận',
    address: '170D/6 Phan Đăng Lưu, Phường 3, Quận Phú Nhuận',
    area: 'Quận Phú Nhuận',
    lat: 10.80072,
    lon: 106.68285,
    activitySlugs: ['giai-tri-escape-room'],
    priceMin: null,
    priceMax: null,
    open: 570,
    close: 1380,
    sourceUrl: 'https://realescape.vn/',
    description:
      'Cơ sở Real Escape Room tại Phú Nhuận với cơ chế giải mật mã thông minh, cực hợp chơi nhóm hoặc hẹn hò đổi gió.',
  },
  {
    slug: 'travel-escape-phu-nhuan',
    name: 'Travel Escape Room Phú Nhuận',
    address: '9 Lam Sơn, Phường 5, Quận Phú Nhuận',
    area: 'Quận Phú Nhuận',
    lat: 10.80512,
    lon: 106.68815,
    activitySlugs: ['giai-tri-escape-room'],
    priceMin: null,
    priceMax: null,
    open: 570,
    close: 1350,
    sourceUrl: 'https://suoitien.vn/',
    description:
      'Phòng chơi thoát khỏi phòng kín độc đáo tại Phú Nhuận với nhiều thử thách tương tác sáng tạo.',
  },
  {
    slug: 'spirit-escape-phu-nhuan',
    name: 'Spirit Escape Room Phú Nhuận',
    address: 'Tầng 4, 240 Nguyễn Đình Chính, Phường 11, Quận Phú Nhuận',
    area: 'Quận Phú Nhuận',
    lat: 10.79595,
    lon: 106.67685,
    activitySlugs: ['giai-tri-escape-room', 'giai-tri-nha-ma'],
    priceMin: null,
    priceMax: null,
    open: 570,
    close: 1380,
    sourceUrl: 'https://spiritescape.vn/',
    description:
      'Tổ hợp escape room kịch tính tại Phú Nhuận nổi tiếng với các chủ đề trinh thám và kinh dị nhập vai sống động.',
  },
  {
    slug: 'jinzo-escape-nguyen-kiem-phu-nhuan',
    name: 'Jinzo Escape Room',
    address: '778/7 Nguyễn Kiệm, Phường 4, Quận Phú Nhuận',
    area: 'Quận Phú Nhuận',
    lat: 10.81242,
    lon: 106.67915,
    activitySlugs: ['giai-tri-escape-room'],
    priceMin: null,
    priceMax: null,
    open: 570,
    close: 1350,
    sourceUrl: 'https://www.greensm.com/',
    description:
      'Phòng chơi giải đố phong cách Nhật Bản tại Phú Nhuận với nhiều câu đố logic thú vị.',
  },
  {
    slug: 'ace-escape-room-binh-thanh',
    name: 'ACE Escape Room Bình Thạnh',
    address: '285A Nguyễn Văn Đậu, Phường 11, Quận Bình Thạnh',
    area: 'Quận Bình Thạnh',
    lat: 10.81412,
    lon: 106.69395,
    activitySlugs: ['giai-tri-escape-room'],
    priceMin: null,
    priceMax: null,
    open: 570,
    close: 1380,
    sourceUrl: 'https://mia.vn/',
    description:
      'Phòng chơi escape room đầu tư bối cảnh công phu tại Bình Thạnh, phù hợp nhóm bạn thích phiêu lưu giải mã.',
  },
  {
    slug: 'spirit-escape-binh-thanh',
    name: 'Spirit Escape Room Bình Thạnh',
    address: '71D Nguyễn Thượng Hiền, Phường 5, Quận Bình Thạnh',
    area: 'Quận Bình Thạnh',
    lat: 10.80822,
    lon: 106.68895,
    activitySlugs: ['giai-tri-escape-room', 'giai-tri-nha-ma'],
    priceMin: null,
    priceMax: null,
    open: 570,
    close: 1380,
    sourceUrl: 'https://spiritescape.vn/',
    description:
      'Cơ sở Spirit Escape tại Bình Thạnh với nhiều kịch bản giải đố hồi hộp và đạo cụ tương tác chân thực.',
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
      priceUnit: 'PERSON',
      durationMinutes: 60,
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

  const photoboothCount = bundle.places.filter((p) =>
    p.activitySlugs.includes('chup-anh-photobooth'),
  ).length;
  const workshopCount = bundle.places.filter((p) =>
    p.activitySlugs.some((s) => s.startsWith('workshop-diy-')),
  ).length;
  const entCount = bundle.places.filter((p) =>
    p.activitySlugs.some((s) => s.startsWith('giai-tri-')),
  ).length;

  console.log(
    JSON.stringify(
      {
        added,
        totalPlaces: bundle.totalPlaces,
        photoboothCount,
        workshopCount,
        entertainmentCount: entCount,
      },
      null,
      2,
    ),
  );
}

main();
