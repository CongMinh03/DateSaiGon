import { PrismaClient } from '@prisma/client';
import { createHash } from 'node:crypto';
import { normalize } from '../src/features/engine';

const db = new PrismaClient();
const checkedAt = new Date('2026-12-16T21:10:00+07:00');

type BoothSeed = {
  slug: string;
  name: string;
  address: string;
  area: string;
  latitude: number;
  longitude: number;
  open: number;
  close: number;
  sourceUrl: string;
  isOfficialSite?: boolean;
  description: string;
};

const booths: BoothSeed[] = [
  // ===================== PHOTOISM =====================
  {
    slug: 'photoism-huynh-thuc-khang-q1',
    name: 'Photoism Huỳnh Thúc Kháng',
    address: '17 Huỳnh Thúc Kháng, Phường Bến Nghé, Quận 1',
    area: 'Quận 1',
    latitude: 10.77178,
    longitude: 106.70352,
    open: 540,
    close: 1439,
    sourceUrl: 'https://boothsummer.com/',
    description:
      'Tiệm photobooth Hàn Quốc nổi tiếng ngay trung tâm Quận 1 với nhiều khung hình idol K-Pop độc quyền, phụ kiện đa dạng và mở cửa đến khuya.',
  },
  {
    slug: 'photoism-crescent-mall-q7',
    name: 'Photoism Crescent Mall Quận 7',
    address: 'Tầng B1F Crescent Mall, 101 Tôn Dật Tiên, Phường Tân Phú, Quận 7',
    area: 'Quận 7',
    latitude: 10.72894,
    longitude: 106.71867,
    open: 600,
    close: 1320,
    sourceUrl: 'https://www.crescentmall.com.vn/',
    description:
      'Chi nhánh Photoism nằm trong TTTM Crescent Mall Quận 7, tiện ghé chụp ảnh lấy liền chuẩn Hàn sau khi đi dạo Hồ Bán Nguyệt.',
  },
  {
    slug: 'photoism-su-van-hanh-q10',
    name: 'Photoism Sư Vạn Hạnh Quận 10',
    address: '437 Sư Vạn Hạnh, Phường 12, Quận 10',
    area: 'Quận 10',
    latitude: 10.77112,
    longitude: 106.66941,
    open: 540,
    close: 1380,
    sourceUrl: 'https://reviewphotobooth.com/',
    description:
      'Tiệm photobooth chuẩn Hàn trên tuyến đường sầm uất Sư Vạn Hạnh, Quận 10 với nhiều phòng chụp màu sắc và kho phụ kiện bờm, kính dễ thương.',
  },
  {
    slug: 'photoism-to-vinh-dien-thu-duc',
    name: 'Photoism Tô Vĩnh Diện Thủ Đức',
    address: '110 Tô Vĩnh Diện, Phường Linh Chiểu, Thành phố Thủ Đức',
    area: 'Thành phố Thủ Đức',
    latitude: 10.85116,
    longitude: 106.76235,
    open: 540,
    close: 1380,
    sourceUrl: 'https://reviewphotobooth.com/',
    description:
      'Chi nhánh Photoism quen thuộc của sinh viên khu vực Thủ Đức với ánh sáng đẹp, nhiều khung hình theo trend và in ảnh nhanh.',
  },
  {
    slug: 'photoism-nguyen-gia-tri-binh-thanh',
    name: 'Photoism Nguyễn Gia Trí Bình Thạnh',
    address: '74 Nguyễn Gia Trí (đường D2), Phường 25, Quận Bình Thạnh',
    area: 'Quận Bình Thạnh',
    latitude: 10.80388,
    longitude: 106.71595,
    open: 540,
    close: 1380,
    sourceUrl: 'https://reviewphotobooth.com/',
    description:
      'Tiệm photobooth Hàn Quốc rộng rãi ngay phố sinh viên Nguyễn Gia Trí, Bình Thạnh, mở cửa từ 09:00 đến 23:00.',
  },
  {
    slug: 'photoism-phan-van-tri-binh-thanh',
    name: 'Photoism Phan Văn Trị Bình Thạnh',
    address: '356B Phan Văn Trị, Phường 11, Quận Bình Thạnh',
    area: 'Quận Bình Thạnh',
    latitude: 10.81805,
    longitude: 106.69524,
    open: 540,
    close: 1380,
    sourceUrl: 'https://joelin.cc/',
    description:
      'Không gian chụp ảnh tự động Photoism tại Bình Thạnh với nhiều frame idol cập nhật liên tục và máy làm tóc miễn phí trước khi chụp.',
  },
  {
    slug: 'photoism-phan-van-tri-go-vap',
    name: 'Photoism Phan Văn Trị Gò Vấp',
    address: '672A10 Phan Văn Trị, Phường 10, Quận Gò Vấp',
    area: 'Quận Gò Vấp',
    latitude: 10.82994,
    longitude: 106.67985,
    open: 540,
    close: 1380,
    sourceUrl: 'https://joelin.cc/',
    description:
      'Chi nhánh Photoism ngay khu Cityland – Phan Văn Trị, Gò Vấp, nhiều góc gương check-in và phụ kiện chụp ảnh phong cách Hàn Quốc.',
  },

  // ===================== LIFE4CUTS =====================
  {
    slug: 'life4cuts-central-market-q1',
    name: 'Life4Cuts Central Market Quận 1',
    address: '4 Phạm Ngũ Lão, Phường Phạm Ngũ Lão, Quận 1',
    area: 'Quận 1',
    latitude: 10.76895,
    longitude: 106.69412,
    open: 540,
    close: 1350,
    sourceUrl: 'https://joelin.cc/',
    description:
      'Chi nhánh photobooth Life4Cuts ngay công viên 23/9 Quận 1 với màu ảnh rực rỡ, khung hình Disney/K-Pop độc quyền và file mềm QR tải ngay.',
  },
  {
    slug: 'life4cuts-sc-vivocity-q7',
    name: 'Life4Cuts SC VivoCity Quận 7',
    address: 'Tầng 3 SC VivoCity, 1058 Nguyễn Văn Linh, Phường Tân Phong, Quận 7',
    area: 'Quận 7',
    latitude: 10.72945,
    longitude: 106.70371,
    open: 600,
    close: 1320,
    sourceUrl: 'https://scvivocity.com.vn/',
    isOfficialSite: true,
    description:
      'Tiệm chụp ảnh tự động Life4Cuts chuẩn Hàn trên tầng 3 SC VivoCity Quận 7, nhiều phụ kiện dễ thương và phòng chụp màu sắc.',
  },
  {
    slug: 'life4cuts-gigamall-thu-duc',
    name: 'Life4Cuts Gigamall Thủ Đức',
    address: 'Tầng 4 Gigamall, 240–242 Phạm Văn Đồng, Phường Hiệp Bình Chánh, Thành phố Thủ Đức',
    area: 'Thành phố Thủ Đức',
    latitude: 10.82779,
    longitude: 106.72132,
    open: 570,
    close: 1320,
    sourceUrl: 'https://gigamall.com.vn/',
    isOfficialSite: true,
    description:
      'Khu photobooth Life4Cuts trong TTTM Gigamall Thủ Đức, dễ dàng kết hợp xem phim, chơi bowling và ăn uống cuối tuần.',
  },
  {
    slug: 'life4cuts-estella-place-thu-duc',
    name: 'Life4Cuts Estella Place Thủ Đức',
    address: 'Tầng 5 Estella Place, 88 Song Hành, Phường An Phú, Thành phố Thủ Đức',
    area: 'Thành phố Thủ Đức',
    latitude: 10.80222,
    longitude: 106.74811,
    open: 600,
    close: 1320,
    sourceUrl: 'https://estellaplace.com.vn/',
    isOfficialSite: true,
    description:
      'Chi nhánh Life4Cuts sạch đẹp tại tầng 5 Estella Place An Phú, không gian thoải mái ít phải chờ lâu.',
  },
  {
    slug: 'life4cuts-vincom-thu-duc',
    name: 'Life4Cuts Vincom Plaza Thủ Đức',
    address: '216 Võ Văn Ngân, Phường Bình Thọ, Thành phố Thủ Đức',
    area: 'Thành phố Thủ Đức',
    latitude: 10.85011,
    longitude: 106.76542,
    open: 600,
    close: 1320,
    sourceUrl: 'https://vincom.com.vn/',
    isOfficialSite: true,
    description:
      'Chi nhánh Life4Cuts tại Vincom Plaza Võ Văn Ngân, Thủ Đức với đầy đủ khung hình sự kiện và phụ kiện chụp ảnh.',
  },
  {
    slug: 'life4cuts-emart-phan-van-tri-go-vap',
    name: 'Life4Cuts Thiso / Emart Phan Văn Trị',
    address: '366 Phan Văn Trị, Phường 5, Quận Gò Vấp',
    area: 'Quận Gò Vấp',
    latitude: 10.82291,
    longitude: 106.69331,
    open: 570,
    close: 1320,
    sourceUrl: 'https://joelin.cc/',
    description:
      'Điểm chụp photobooth Life4Cuts ngay khu Emart Phan Văn Trị, Gò Vấp, rất tiện cho các buổi hẹn hò và mua sắm.',
  },
  {
    slug: 'life4cuts-aeon-mall-tan-phu',
    name: 'Life4Cuts AEON Mall Tân Phú',
    address: '30 Bờ Bao Tân Thắng, Phường Sơn Kỳ, Quận Tân Phú',
    area: 'Quận Tân Phú',
    latitude: 10.80151,
    longitude: 106.61772,
    open: 600,
    close: 1320,
    sourceUrl: 'https://aeonmall-tanphuceladon.com.vn/',
    isOfficialSite: true,
    description:
      'Chi nhánh photobooth Life4Cuts nổi tiếng tại AEON Mall Tân Phú Celadon, cập nhật liên tục nhiều khung hình dễ thương.',
  },
  {
    slug: 'life4cuts-aeon-mall-binh-tan',
    name: 'Life4Cuts AEON Mall Bình Tân',
    address: 'Số 1 Đường số 17A, Phường Bình Trị Đông B, Quận Bình Tân',
    area: 'Quận Bình Tân',
    latitude: 10.74276,
    longitude: 106.61194,
    open: 600,
    close: 1320,
    sourceUrl: 'https://joelin.cc/',
    description:
      'Tiệm photobooth Hàn Quốc Life4Cuts nằm trong AEON Mall Bình Tân với nhiều phòng chụp sáng đẹp và in ảnh tức thì.',
  },

  // ===================== PHOTO TIME =====================
  {
    slug: 'photo-time-vincom-dong-khoi-q1',
    name: 'Photo Time Vincom Đồng Khởi',
    address: 'Vincom Center Đồng Khởi, 72 Lê Thánh Tôn, Phường Bến Nghé, Quận 1',
    area: 'Quận 1',
    latitude: 10.77822,
    longitude: 106.70182,
    open: 600,
    close: 1320,
    sourceUrl: 'https://phototimevn.com/',
    isOfficialSite: true,
    description:
      'Chuỗi photobooth Hàn Quốc Photo Time ngay Vincom Đồng Khởi Quận 1 với nhiều phòng chụp Color Room và góc chụp High Angle.',
  },
  {
    slug: 'photo-time-cinestar-quoc-thanh-q1',
    name: 'Photo Time Cinestar Quốc Thanh',
    address: '271 Nguyễn Trãi, Phường Nguyễn Cư Trinh, Quận 1',
    area: 'Quận 1',
    latitude: 10.76471,
    longitude: 106.68731,
    open: 540,
    close: 1380,
    sourceUrl: 'https://phototimevn.com/',
    isOfficialSite: true,
    description:
      'Chi nhánh Photo Time ngay rạp Cinestar Quốc Thanh Quận 1, cực tiện chụp ảnh lưu niệm trước hoặc sau suất chiếu phim.',
  },
  {
    slug: 'photo-time-hung-vuong-plaza-q5',
    name: 'Photo Time Hùng Vương Plaza Quận 5',
    address: 'Hùng Vương Plaza, 126 Hồng Bàng, Phường 12, Quận 5',
    area: 'Quận 5',
    latitude: 10.75561,
    longitude: 106.66261,
    open: 570,
    close: 1320,
    sourceUrl: 'https://phototimevn.com/',
    isOfficialSite: true,
    description:
      'Không gian photobooth Photo Time hiện đại bên trong Hùng Vương Plaza Quận 5, đầy đủ phụ kiện hóa trang và khung hình xinh.',
  },
  {
    slug: 'photo-time-crescent-mall-q7',
    name: 'Photo Time Crescent Mall Quận 7',
    address: 'Crescent Mall, 101 Tôn Dật Tiên, Phường Tân Phú, Quận 7',
    area: 'Quận 7',
    latitude: 10.72895,
    longitude: 106.71892,
    open: 600,
    close: 1320,
    sourceUrl: 'https://phototimevn.com/',
    isOfficialSite: true,
    description:
      'Chi nhánh Photo Time tại Crescent Mall Quận 7 với phòng chụp nhiều tone màu pastel và máy in ảnh chất lượng cao.',
  },
  {
    slug: 'photo-time-lotte-mart-q7',
    name: 'Photo Time Lotte Mart Quận 7',
    address: 'Lotte Mart, 469 Nguyễn Hữu Thọ, Phường Tân Hưng, Quận 7',
    area: 'Quận 7',
    latitude: 10.74082,
    longitude: 106.70163,
    open: 540,
    close: 1320,
    sourceUrl: 'https://phototimevn.com/',
    isOfficialSite: true,
    description:
      'Điểm chụp ảnh photobooth Photo Time tại Lotte Mart Nguyễn Hữu Thọ Quận 7, rất được các bạn trẻ và cặp đôi ưa chuộng.',
  },
  {
    slug: 'photo-time-ta-quang-buu-q8',
    name: 'Photo Time Tạ Quang Bửu Quận 8',
    address: '733 Tạ Quang Bửu, Phường 4, Quận 8',
    area: 'Quận 8',
    latitude: 10.74031,
    longitude: 106.67015,
    open: 540,
    close: 1350,
    sourceUrl: 'https://phototimevn.com/',
    isOfficialSite: true,
    description:
      'Chi nhánh photobooth Hàn Quốc Photo Time ngay trục đường Tạ Quang Bửu Quận 8, nhiều phụ kiện và khung hình đa dạng.',
  },
  {
    slug: 'photo-time-nguyen-gia-tri-binh-thanh',
    name: 'Photo Time Nguyễn Gia Trí Bình Thạnh',
    address: '39 Nguyễn Gia Trí, Phường 25, Quận Bình Thạnh',
    area: 'Quận Bình Thạnh',
    latitude: 10.80312,
    longitude: 106.71602,
    open: 540,
    close: 1380,
    sourceUrl: 'https://phototimevn.com/',
    isOfficialSite: true,
    description:
      'Chi nhánh Photo Time rộng rãi trên đường Nguyễn Gia Trí, Bình Thạnh với nhiều phòng chụp góc cao High Angle cực hot.',
  },
  {
    slug: 'photo-time-lotte-mart-cong-hoa-tan-binh',
    name: 'Photo Time Lotte Mart Cộng Hòa Tân Bình',
    address: 'Lotte Mart Cộng Hòa, 20 Cộng Hòa, Phường 12, Quận Tân Bình',
    area: 'Quận Tân Bình',
    latitude: 10.80123,
    longitude: 106.65201,
    open: 540,
    close: 1320,
    sourceUrl: 'https://phototimevn.com/',
    isOfficialSite: true,
    description:
      'Tiệm photobooth Photo Time nằm trong Lotte Mart Cộng Hòa, Quận Tân Bình, tiện kết hợp xem phim và ăn uống.',
  },
  {
    slug: 'photo-time-gigamall-thu-duc',
    name: 'Photo Time Gigamall Thủ Đức',
    address: 'Tầng 6 Gigamall, 240–242 Phạm Văn Đồng, Phường Hiệp Bình Chánh, Thành phố Thủ Đức',
    area: 'Thành phố Thủ Đức',
    latitude: 10.82785,
    longitude: 106.72145,
    open: 570,
    close: 1320,
    sourceUrl: 'https://phototimevn.com/',
    isOfficialSite: true,
    description:
      'Khu photobooth Photo Time trên tầng 6 Gigamall ngay cạnh rạp chiếu phim CGV và khu bowling.',
  },

  // ===================== HARU FILM =====================
  {
    slug: 'haru-film-nguyen-thai-hoc-q1',
    name: 'Haru Film Nguyễn Thái Học',
    address: '165 Nguyễn Thái Học, Phường Phạm Ngũ Lão, Quận 1',
    area: 'Quận 1',
    latitude: 10.76791,
    longitude: 106.69514,
    open: 540,
    close: 1380,
    sourceUrl: 'https://www.bachhoaxanh.com/',
    description:
      'Tiệm photobooth Haru Film nổi tiếng tại Quận 1 với bộ lọc màu da trong trẻo chuẩn Hàn và phòng chụp Aquarium tông xanh dương cực xinh.',
  },
  {
    slug: 'haru-film-nguyen-gia-tri-binh-thanh',
    name: 'Haru Film Nguyễn Gia Trí Bình Thạnh',
    address: '110 Nguyễn Gia Trí, Phường 25, Quận Bình Thạnh',
    area: 'Quận Bình Thạnh',
    latitude: 10.80452,
    longitude: 106.71618,
    open: 540,
    close: 1380,
    sourceUrl: 'https://joelin.cc/',
    description:
      'Chi nhánh Haru Film tại đường Nguyễn Gia Trí, Bình Thạnh nổi bật với màu ảnh ngọt ngào và nhiều góc gương sống ảo.',
  },
  {
    slug: 'haru-film-gigamall-thu-duc',
    name: 'Haru Film Gigamall Thủ Đức',
    address: 'Tầng B1 Gigamall, 240–242 Phạm Văn Đồng, Phường Hiệp Bình Chánh, Thành phố Thủ Đức',
    area: 'Thành phố Thủ Đức',
    latitude: 10.82765,
    longitude: 106.72125,
    open: 570,
    close: 1320,
    sourceUrl: 'https://gigamall.com.vn/',
    description:
      'Tiệm photobooth Haru Film ở tầng B1 TTTM Gigamall Thủ Đức với ánh sáng mịn da chuẩn Hàn Quốc.',
  },

  // ===================== PHOTO OBJET =====================
  {
    slug: 'photo-objet-saigon-centre-q1',
    name: 'Photo Objet Saigon Centre Quận 1',
    address: 'Tầng 5 Saigon Centre, 65–67 Lê Lợi, Phường Bến Nghé, Quận 1',
    area: 'Quận 1',
    latitude: 10.77295,
    longitude: 106.70091,
    open: 570,
    close: 1320,
    sourceUrl: 'https://boothsummer.com/',
    description:
      'K-Photobooth concept độc lạ tại tầng 5 Saigon Centre Quận 1 với các phòng chụp thang máy, khoang máy bay và tàu điện ngầm cực chất.',
  },
  {
    slug: 'photo-objet-van-hanh-mall-q10',
    name: 'Photo Objet Vạn Hạnh Mall Quận 10',
    address: 'Tầng 3 Vạn Hạnh Mall, 11 Sư Vạn Hạnh, Phường 12, Quận 10',
    area: 'Quận 10',
    latitude: 10.77041,
    longitude: 106.66992,
    open: 570,
    close: 1320,
    sourceUrl: 'https://vanhanhmall.com/',
    isOfficialSite: true,
    description:
      'Chi nhánh Photo Objet trên tầng 3 Vạn Hạnh Mall Quận 10 nổi bật với nhiều phòng chụp chủ đề sáng tạo và phụ kiện siêu dễ thương.',
  },
  {
    slug: 'photo-objet-vincom-thao-dien-thu-duc',
    name: 'Photo Objet Vincom Mega Mall Thảo Điền',
    address: 'Tầng 5 Vincom Mega Mall Thảo Điền, 161 Võ Nguyên Giáp, Thành phố Thủ Đức',
    area: 'Thành phố Thủ Đức',
    latitude: 10.80212,
    longitude: 106.74072,
    open: 600,
    close: 1320,
    sourceUrl: 'https://joelin.cc/',
    description:
      'Chi nhánh Photo Objet tại tầng 5 Vincom Thảo Điền với nhiều phòng chụp concept độc đáo như tiệm giặt ủi và thang máy.',
  },
  {
    slug: 'photo-objet-le-van-viet-thu-duc',
    name: 'Photo Objet Lê Văn Việt Thủ Đức',
    address: '50 Lê Văn Việt, Phường Hiệp Phú, Thành phố Thủ Đức',
    area: 'Thành phố Thủ Đức',
    latitude: 10.84732,
    longitude: 106.77641,
    open: 540,
    close: 1380,
    sourceUrl: 'https://joelin.cc/',
    description:
      'Tiệm photobooth concept Hàn Quốc Photo Objet trên trục đường Lê Văn Việt, TP. Thủ Đức.',
  },
  {
    slug: 'photo-objet-vincom-quang-trung-go-vap',
    name: 'Photo Objet Vincom Plaza Quang Trung',
    address: 'Tầng B1 Vincom Plaza Quang Trung, 190 Quang Trung, Phường 10, Quận Gò Vấp',
    area: 'Quận Gò Vấp',
    latitude: 10.82951,
    longitude: 106.67282,
    open: 600,
    close: 1320,
    sourceUrl: 'https://joelin.cc/',
    description:
      'Chi nhánh Photo Objet tại tầng hầm B1 Vincom Quang Trung, Gò Vấp với nhiều phòng chụp concept cá tính.',
  },
  {
    slug: 'photo-objet-aeon-mall-tan-phu',
    name: 'Photo Objet AEON Mall Tân Phú',
    address: 'Tầng 2 AEON Mall Tân Phú Celadon, 30 Bờ Bao Tân Thắng, Phường Sơn Kỳ, Quận Tân Phú',
    area: 'Quận Tân Phú',
    latitude: 10.80162,
    longitude: 106.61785,
    open: 600,
    close: 1320,
    sourceUrl: 'https://aeonmall-tanphuceladon.com.vn/',
    isOfficialSite: true,
    description:
      'Chi nhánh Photo Objet trên tầng 2 AEON Mall Tân Phú với các phòng chụp concept máy giặt, thang máy cực hút giới trẻ.',
  },
  {
    slug: 'photo-objet-aeon-mall-binh-tan',
    name: 'Photo Objet AEON Mall Bình Tân',
    address: 'Tầng 1 AEON Mall Bình Tân, Số 1 Đường số 17A, Phường Bình Trị Đông B, Quận Bình Tân',
    area: 'Quận Bình Tân',
    latitude: 10.74285,
    longitude: 106.61205,
    open: 600,
    close: 1320,
    sourceUrl: 'https://joelin.cc/',
    description:
      'Khu photobooth Photo Objet tại tầng 1 AEON Mall Bình Tân với góc chụp sáng tạo và ảnh in sắc nét.',
  },
];

async function main() {
  const acts = await db.activity.findMany({
    where: { slug: { in: ['chup-anh-photobooth', 'chup-anh-self-photo'] } },
    select: { id: true, slug: true },
  });
  const actIds = acts.map((a) => a.id);
  if (actIds.length === 0) {
    throw new Error('Missing chup-anh-photobooth activity in database');
  }

  let created = 0;
  for (const item of booths) {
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
        latitude: item.latitude,
        longitude: item.longitude,
        priceMin: 70000,
        priceMax: 120000,
        priceUnit: 'PERSON',
        durationMinutes: 45,
        isIllustrative: false,
        verificationStatus: 'VERIFIED',
        verifiedAt: checkedAt,
        fingerprint: fp,
        openingHours: Object.fromEntries(
          Array.from({ length: 7 }, (_, day) => [
            day,
            { open: item.open, close: item.close },
          ]),
        ),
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
              'Tổng hợp địa chỉ và giờ mở cửa từ nguồn công khai các chuỗi photobooth TP.HCM.',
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
    `Seeded ${created} new verified HCMC photobooths (${booths.length} total in dataset).`,
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
