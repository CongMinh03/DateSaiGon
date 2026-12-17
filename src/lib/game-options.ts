import { activities, type PlaceView } from './static-catalog';

// Same venues imported under different slugs. Group only inside each activity,
// after filtering, so an excluded listing cannot hide a valid alternative.
const aliases = new Map([
  ['toa-nha-saigon-centre-quan-1', 'saigon-centre-takashimaya-q1'],
  ['cho-dem-ho-thi-ky', 'cho-dem-ho-thi-ky-q10'],
  [
    'city-park-the-global-city-go-kart',
    'city-park-go-kart-global-city-thu-duc',
  ],
  ['duong-sach-tp-thu-duc', 'duong-sach-thu-duc'],
]);

export function venueKey(place: PlaceView) {
  return aliases.get(place.slug) ?? place.slug;
}

function supportsActivity(place: PlaceView, id: string) {
  if (id !== 'the-thao-tap-gym') return true;
  if (/^(sân bóng|sân banh|sân vận động|nhà thi đấu)\b/iu.test(place.name))
    return false;
  return !/yoga/i.test(place.name) || /gym|fitness/i.test(place.name);
}

export function gameOptions(places: PlaceView[], category: string) {
  const groups = new Map<string, Map<string, PlaceView>>();
  for (const place of places) {
    for (const id of place.activitySlugs) {
      if (!supportsActivity(place, id)) continue;
      const group = groups.get(id) ?? new Map<string, PlaceView>();
      const key = venueKey(place);
      const existing = group.get(key);
      if (
        !existing ||
        (existing.priceMax === null && place.priceMax !== null)
      ) {
        group.set(key, place);
      }
      groups.set(id, group);
    }
  }
  return activities.flatMap((activity) => {
    const group = groups.get(activity.id);
    if (!group || (category && category !== activity.category.slug)) return [];
    return [
      { ...activity, placeCount: group.size, venues: [...group.values()] },
    ];
  });
}

export type ActivityChoice = ReturnType<typeof gameOptions>[number];
