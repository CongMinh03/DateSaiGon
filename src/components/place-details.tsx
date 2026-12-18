import { DetailArt } from './detail-art';
import { MapPin, Clock, Wallet, ExternalLink } from 'lucide-react';
import { priceLabel, venueSchedule } from '@/lib/venue-display';
import type { PlaceView } from '@/lib/static-catalog';
import { OpeningInfo } from './opening-info';

import { PlaceActions } from './place-actions';

export function PlaceDetails({ place: p }: { place: PlaceView }) {
  const { description, schedule } = venueSchedule(p.description);
  return (
    <div className="detail-grid">
      <div className="detail-art">
        <DetailArt
          name={p.name}
          url={p.imageUrl}
          slug={p.activities[0]?.activity.slug}
          label={p.activities[0]?.activity.name}
        />
      </div>
      <div className="detail-copy">
        <span className="pill">
          {p.activities.map((a) => a.activity.name).join(' · ')}
        </span>
        <h1>{p.name}</h1>
        <p>{description}</p>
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
            <span>
              {priceLabel(p)}
              {p.referencePrice && (
                <small className="reference-note">
                  {p.referencePrice.suggested
                    ? 'Ngân sách gợi ý cho hoạt động này, có thể gồm chi tiêu tự chọn. Địa điểm chưa xác nhận giá.'
                    : 'Ước tính từ các địa điểm cùng loại. Bạn nên hỏi giá trực tiếp trước khi đi.'}
                </small>
              )}
            </span>
          </p>
          <p>
            <Clock size={20} />
            <OpeningInfo raw={p.openingHours} schedule={schedule} />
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
