import Image from 'next/image';
import { MapPin, Clock, Wallet, ExternalLink } from 'lucide-react';
import { personCost } from '@/features/engine';
import { money } from '@/lib/utils';
import type { PlaceView } from '@/lib/static-catalog';
import { OpeningInfo } from './opening-info';
import { ActivityIllustration } from './activity-illustration';
import { PlaceActions } from './place-actions';

export function PlaceDetails({ place: p }: { place: PlaceView }) {
  const cost = personCost(p.priceMax, p.priceUnit, p.durationMinutes);
  return (
      <div className="detail-grid">
        <div className="detail-art">
          {p.imageUrl ? (
            <Image
              width={600}
              height={420}
              className="detail-photo"
              src={p.imageUrl}
              alt={`Ảnh ${p.name}`}
            />
          ) : (
            <ActivityIllustration
              activitySlug={p.activities[0]?.activity.slug}
              placeName={p.name}
              label={
                p.activities[0]?.activity.name ||
                p.activities[0]?.activity.category.name ||
                'Địa điểm'
              }
              large
            />
          )}
        </div>
        <div className="detail-copy">
          <span className="pill">
            {p.activities.map((a) => a.activity.name).join(' · ')}
          </span>
          <h1>{p.name}</h1>
          <p>{p.description}</p>
          <div className="detail-meta">
            <p>
              <MapPin size={20} />
              <span>
                {p.address.includes(p.area)
                  ? p.address
                  : p.address + ', ' + p.area}
              </span>
            </p>
            <p>
              <Wallet size={20} />
              {cost === null
                ? 'Chi phí chưa cập nhật'
                : `${money(cost)} / 1 người (ước tính)`}
            </p>
            <p>
              <Clock size={20} />
              <OpeningInfo raw={p.openingHours} />
            </p>
          </div>
          <div className="button-row" style={{ justifyContent: 'flex-start' }}>
            {!p.isIllustrative && (
              <a
                className="button button-outline"
                href={
                  'https://www.google.com/maps/search/?api=1&query=' +
                  encodeURIComponent(p.name + ' ' + p.address + ' ' + p.city)
                }
                target="_blank"
                rel="noopener noreferrer"
              >
                <MapPin size={17} />
                Google Maps
              </a>
            )}
            {p.links
              .filter((l) => l.isOfficial && l.url.startsWith('https://'))
              .slice(0, 1)
              .map((l) => (
                <a
                  key={l.url}
                  className="button button-outline"
                  href={l.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink size={15} />
                  Website
                </a>
              ))}
          </div>
          <PlaceActions name={p.name} slug={p.slug} />
        </div>
      </div>
  );
}
