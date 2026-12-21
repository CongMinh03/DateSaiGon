import type { CardData } from './static-catalog';

// Editorial planning allowances in thousands of VND, not observed venue prices.
// Shopping and walks include optional spending. Sports assume a shared outing.
const perPerson: Record<string, [number, number]> = {
  'an-uong-an-vat': [30, 150],
  'an-uong-o-han': [100, 350],
  'an-uong-o-thai': [100, 350],
  'an-uong-buffet': [200, 700],
  'ca-phe-tra-sua-tra-sua': [30, 80],
  'ca-phe-tra-sua-tra-chieu': [150, 600],
  'ca-phe-tra-sua-cafe-rooftop': [50, 150],
  'ca-phe-tra-sua-matcha': [40, 100],
  'ca-phe-tra-sua-cafe-thu-cung': [60, 150],
  'chill-ve-dem-cocktail-bar': [150, 450],
  'chill-ve-dem-pub': [100, 400],
  'chill-ve-dem-live-music': [100, 400],
  'chill-ve-dem-jazz-bar': [150, 500],
  'chill-ve-dem-speakeasy': [150, 450],
  'chill-ve-dem-dao-pho-dem': [0, 100],
  'chup-anh-chup-anh-concept': [200, 1000],
  'giai-tri-karaoke': [100, 400],
  'giai-tri-escape-room': [150, 350],
  'giai-tri-arcade': [50, 250],
  'giai-tri-cong-vien-giai-tri': [100, 500],
  'giai-tri-go-kart': [150, 500],
  'mua-sam-local-brand': [200, 1000],
  'mua-sam-mua-phu-kien': [50, 300],
  'mua-sam-i-mall': [0, 500],
  'mua-sam-thrift-shop': [50, 300],
  'ngoai-troi-dao-pho': [0, 100],
  'ngoai-troi-camping': [200, 800],
  'ngoai-troi-i-nong-trai': [100, 400],
  'ngoai-troi-cheo-sup': [150, 400],
  'the-thao-bong-da': [40, 150],
  'the-thao-khu-the-thao': [0, 300],
  'thu-gian-lam-dep-yoga': [100, 300],
  'the-thao-tap-gym': [50, 200],
  'the-thao-boi-loi': [30, 150],
  'the-thao-cau-long': [40, 150],
  'the-thao-bida': [40, 150],
  'the-thao-pickleball': [60, 200],
  'the-thao-leo-nui-trong-nha': [150, 350],
  'the-thao-ban-cung': [100, 300],
  'the-thao-tennis': [100, 300],
  'the-thao-hoc-nhay': [100, 300],
  'thu-gian-lam-dep-massage': [200, 650],
  'thu-gian-lam-dep-skincare': [200, 800],
  'thu-gian-lam-dep-lam-nail': [100, 400],
  'thu-gian-lam-dep-spa-couple': [300, 1000],
  'van-hoa-nghe-thuat-nha-sach': [0, 200],
  'van-hoa-nghe-thuat-xem-kich': [150, 500],
  'van-hoa-nghe-thuat-tham-quan-di-tich': [0, 100],
  'van-hoa-nghe-thuat-gallery': [0, 200],
  'van-hoa-nghe-thuat-tham-quan-kien-truc': [0, 100],
  'workshop-diy-lam-nen-thom': [200, 500],
  'workshop-diy-ve-tranh': [150, 500],
  'workshop-diy-lam-nuoc-hoa': [300, 1000],
  'workshop-diy-tufting': [300, 900],
  'workshop-diy-lam-do-handmade': [100, 500],
  'workshop-diy-lam-charm': [100, 350],
  'workshop-diy-lam-nhan-doi': [300, 1200],
  'workshop-diy-cam-hoa': [250, 800],
  'workshop-diy-lam-banh': [200, 600],
};

const perNight: Record<string, [number, number]> = {
  'staycation-hotel-date': [500, 3500],
  'staycation-homestay': [400, 1500],
  'staycation-resort': [1500, 8000],
};

export function activityBudget({ activitySlugs, priceUnit }: CardData) {
  // Some hotels list dining first. Only use lodging activities for nightly costs.
  const range =
    priceUnit === 'NIGHT'
      ? activitySlugs.map((slug) => perNight[slug]).find(Boolean)
      : priceUnit === 'PERSON'
        ? perPerson[activitySlugs[0]]
        : undefined;
  if (!range) return undefined;
  return { min: range[0] * 1000, max: range[1] * 1000, suggested: true };
}
