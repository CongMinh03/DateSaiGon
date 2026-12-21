import { fitsBudget, priceCeiling } from './place-budget';
import { weightedPick } from '@/features/engine';
import { activities, type PlaceView } from './static-catalog';

// Same venues imported under different slugs. Group only inside each activity,
// after filtering, so an excluded listing cannot hide a valid alternative.
const aliases = new Map([
  ['cua-hang-pizza-4p-s-quan-1', 'pizza-4p-s-le-thanh-ton'],
  ['cua-hang-pizza-4p-s-thanh-pho-thu-duc', 'pizza-4ps-xuan-thuy-thao-dien'],
  [
    'bao-tang-my-thuat-thanh-pho-ho-chi-minh-quan-1',
    'bao-tang-my-thuat-tphcm-q1',
  ],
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

export function gameOptions(
  places: PlaceView[],
  category: string,
  budget?: number,
  includeUnknown = true,
) {
  const groups = new Map<string, Map<string, PlaceView>>();
  for (const place of places) {
    for (const id of place.activitySlugs) {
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
    // Apply the budget after grouping so a duplicate without a price cannot
    // bring a known over-budget venue back into the suggestions.
    const venues = [...group.values()].filter((p) =>
      fitsBudget(p, budget, includeUnknown),
    );
    if (!venues.length) return [];
    const uncertain =
      budget === undefined
        ? 0
        : venues.filter((p) => priceCeiling(p) === null).length;
    return [{ ...activity, placeCount: venues.length, uncertain, venues }];
  });
}

export type ActivityChoice = ReturnType<typeof gameOptions>[number];

export const GAME_PAGE_SIZE = 18;

// Sample without replacement. A full page gets more weight, but a small
// activity can still win. Reuse previous activities only once fresh ones run out.
export function drawActivities(
  options: ActivityChoice[],
  count: number,
  recent: string[],
  recentVenues: string[],
  rng = Math.random,
) {
  const entries = options.map((value) => ({
    value,
    weight:
      Math.min(value.placeCount, GAME_PAGE_SIZE) *
      (value.venues.every((p) => recentVenues.includes(venueKey(p)))
        ? 0.1
        : 1) *
      (value.uncertain === value.placeCount ? 0.25 : 1),
  }));
  const picked: ActivityChoice[] = [];
  for (const seen of [false, true]) {
    const pool = entries.filter((e) => recent.includes(e.value.id) === seen);
    while (pool.length && picked.length < count) {
      const choice = weightedPick(pool, rng)!;
      picked.push(choice);
      pool.splice(
        pool.findIndex((e) => e.value === choice),
        1,
      );
    }
    if (picked.length === count) break;
  }
  return picked;
}
