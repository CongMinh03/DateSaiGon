import { personCost, weightedPick } from '@/features/engine';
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

// Keep estimates separate from the catalog's venue-supplied prices.
export function gamePriceCeiling(p: PlaceView) {
  return (
    p.priceMax ?? (p.priceMin == null ? (p.referencePrice?.max ?? null) : null)
  );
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
    // Apply the budget after grouping so a duplicate without a price cannot
    // bring a known over-budget venue back into the suggestions.
    const venues = [...group.values()].filter((place) => {
      if (budget === undefined) return true;
      if (budget === 0) return place.priceMax === 0;
      const cost = personCost(
        gamePriceCeiling(place),
        place.priceUnit,
        place.durationMinutes,
      );
      if (cost !== null) return cost <= budget;
      const minimum = personCost(
        place.priceMin ?? null,
        place.priceUnit,
        place.durationMinutes,
      );
      return (
        budget > 0 && includeUnknown && (minimum === null || minimum <= budget)
      );
    });
    if (!venues.length) return [];
    const uncertain =
      budget === undefined
        ? 0
        : venues.filter((p) => gamePriceCeiling(p) === null).length;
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
