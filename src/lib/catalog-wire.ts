import type { CardData } from './static-catalog';

// Only the public card fields cross the wire. A repeated address in an
// imported description can be reconstructed exactly from its two sides.
type CompactCard = [
  slug: string,
  name: string,
  area: string,
  address: string,
  activities: string[],
  description: string | [string, string],
  extras: Partial<
    Pick<
      CardData,
      | 'priceMin'
      | 'priceMax'
      | 'referencePrice'
      | 'priceUnit'
      | 'durationMinutes'
      | 'city'
      | 'openingHours'
      | 'imageUrl'
    >
  > & { website?: string },
];
const city = 'TP. Hồ Chí Minh';

export function packCard(p: CardData): CompactCard {
  const extras: CompactCard[6] = {};
  if (p.priceMin != null) extras.priceMin = p.priceMin;
  if (p.priceMax != null) extras.priceMax = p.priceMax;
  if (p.referencePrice) extras.referencePrice = p.referencePrice;
  if (p.priceUnit !== 'PERSON') extras.priceUnit = p.priceUnit;
  if (p.city !== city) extras.city = p.city;
  if (p.durationMinutes !== 90) extras.durationMinutes = p.durationMinutes;
  if (p.openingHours) extras.openingHours = p.openingHours;
  if (p.imageUrl) extras.imageUrl = p.imageUrl;
  const link = p.links.find(
    (l) => l.isOfficial && l.url.startsWith('https://'),
  );
  if (link) extras.website = link.url;
  const at = p.description.indexOf(p.address);
  return [
    p.slug,
    p.name,
    p.area,
    p.address,
    p.activitySlugs,
    at < 0
      ? p.description
      : [
          p.description.slice(0, at),
          p.description.slice(at + p.address.length),
        ],
    extras,
  ];
}
export function unpackCard([
  slug,
  name,
  area,
  address,
  activitySlugs,
  description,
  { website, ...extra },
]: CompactCard): CardData {
  return {
    slug,
    name,
    area,
    address,
    activitySlugs,
    description:
      typeof description === 'string' ? description : description.join(address),
    city,
    links: website ? [{ url: website, isOfficial: true }] : [],
    priceMin: null,
    priceMax: null,
    priceUnit: 'PERSON',
    durationMinutes: 90,
    imageUrl: null,
    openingHours: null,
    ...extra,
  };
}
