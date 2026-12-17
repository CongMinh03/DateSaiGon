import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { activities } from '@/lib/static-catalog';
import { places } from '@/lib/static-data';
import { illustrationKey } from '@/components/activity-illustration';
import catalog from '../../prisma/data/hcm-places.json';

describe('public place catalog', () => {
  it('has a cartoon for every activity and every place without a photo', () => {
    const keys = new Set(activities.map((a) => a.slug));
    for (const place of places) {
      if (!place.imageUrl) {
        keys.add(
          illustrationKey(place.activities[0]?.activity.slug, place.name),
        );
      }
    }
    expect(
      [...keys].filter(
        (key) => !existsSync('public/illustrations/dates/' + key + '.svg'),
      ),
    ).toEqual([]);
  });

  it('exports one page per place with valid activities', () => {
    const valid = new Set(activities.map((a) => a.slug));
    expect(new Set(places.map((p) => p.slug)).size).toBe(catalog.totalPlaces);
    expect(places.length).toBe(catalog.totalPlaces);
    expect(
      places
        .filter(
          (p) =>
            !p.activities.length || p.activitySlugs.some((s) => !valid.has(s)),
        )
        .map((p) => p.slug),
    ).toEqual([]);
  });

  it('keeps sources readable and all external links HTTPS', () => {
    const https = (url: string) =>
      URL.canParse(url) && new URL(url).protocol === 'https:';
    const invalid = places.filter(
      (p) =>
        p.links.some((link) => !https(link.url)) ||
        p.sources.some(
          (source) =>
            !source?.sourceType ||
            !source.licenseInformation?.trim() ||
            (source.sourceUrl !== null && !https(source.sourceUrl)),
        ),
    );
    expect(invalid.map((p) => p.slug)).toEqual([]);
  });

  it('only references available local photos or HTTPS images', () => {
    const missing = places.filter(
      ({ imageUrl }) =>
        imageUrl &&
        !imageUrl.startsWith('https://') &&
        (!imageUrl.startsWith('/uploads/') || !existsSync('public' + imageUrl)),
    );
    expect(missing.map((p) => p.slug)).toEqual([]);
  });
});
