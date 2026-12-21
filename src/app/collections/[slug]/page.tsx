import { notFound } from 'next/navigation';

import { PlaceCard } from '@/components/place-card';
import { collections, bySlug } from '@/lib/static-data';
export function generateStaticParams() {
  return collections.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const c = collections.find((item) => item.slug === slug);
  if (!c) notFound();
  return {
    title: c.name,
    description: c.description,
    alternates: { canonical: '/collections/' + slug },
  };
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const c = collections.find((x) => x.slug === slug);
  if (!c) notFound();
  return (
    <div className="page-shell content-page">
      <div className="page-title">
        <h1>{c.name}</h1>
        <p>{c.description}</p>
      </div>
      <div className="place-grid">
        {c.placeSlugs.map((id) => {
          const p = bySlug.get(id);
          return p ? <PlaceCard key={id} place={p} /> : null;
        })}
      </div>
    </div>
  );
}
