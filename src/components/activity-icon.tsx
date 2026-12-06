import {
  Armchair,
  Camera,
  Coffee,
  Dumbbell,
  Gamepad2,
  House,
  Landmark,
  Moon,
  Palette,
  ShoppingBag,
  Sparkles,
  TreePine,
  Utensils,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

const groupIcons: Record<string, LucideIcon> = {
  'an-uong': Utensils,
  'ca-phe-tra-sua': Coffee,
  'chup-anh': Camera,
  'giai-tri': Gamepad2,
  'ngoai-troi': TreePine,
  'workshop-diy': Palette,
  'van-hoa-nghe-thuat': Landmark,
  staycation: House,
  'mua-sam': ShoppingBag,
  'the-thao': Dumbbell,
  'thu-gian-lam-dep': Sparkles,
  'chill-ve-dem': Moon,
};
const keywordIcons: Array<[RegExp, LucideIcon]> = [
  [/cafe|cà phê|matcha|trà sữa/i, Coffee],
  [/ảnh|photo|film|camera/i, Camera],
  [/ăn|lẩu|buffet|đồ |food|bar/i, Utensils],
  [/gym|bóng|bida|pickle|tennis|bơi|trượt|đạp|leo|nhảy/i, Dumbbell],
  [/gốm|vẽ|nến|bánh|len|tuft|charm|hoa|handmade|art/i, Palette],
  [/phim|game|karaoke|bowling|arcade|vr|gắp|escape/i, Gamepad2],
  [/mall|shopping|mua|shop|chợ|blind/i, ShoppingBag],
  [/spa|massage|nail|yoga|pilates|onsen|skincare/i, Sparkles],
  [/picnic|dạo|camp|đạp|chèo|metro|sở thú|trek|nông trại/i, TreePine],
];
export function ActivityIcon({
  name,
  categorySlug,
}: {
  name: string;
  categorySlug: string;
}) {
  const Icon =
    keywordIcons.find(([pattern]) => pattern.test(name))?.[1] ||
    groupIcons[categorySlug] ||
    Armchair;
  return <Icon aria-hidden="true" size={18} strokeWidth={2} />;
}
