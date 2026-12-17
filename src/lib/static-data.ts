import catalog from '../../prisma/data/hcm-places.json';
import { hydratePlace, home, type CardData } from './static-catalog';

type CatalogPlace = CardData & {
  sources: {
    sourceType: string;
    sourceUrl: string | null;
    licenseInformation: string;
  }[];
};

const rows: CatalogPlace[] = catalog.places;
export const places = rows
  .map(hydratePlace)
  .sort((a, b) => Number(!!b.imageUrl) - Number(!!a.imageUrl));
export const bySlug = new Map(places.map((p) => [p.slug, p]));
export const collections = catalog.collections;
export function homeData() {
  return {
    ...home,
    places: [
      'every-half-coffee-roasters-ngo-van-nam-quan-1',
      'saigon-waterbus-ben-bach-dang-q1',
      'note-the-scent-lab-q1',
      'banh-mi-huynh-hoa-quan-1',
      'thao-cam-vien-sai-gon-q1',
      'bakes-saigon-tran-cao-van-q3',
    ].flatMap((slug) => bySlug.get(slug) ?? []),
  };
}
