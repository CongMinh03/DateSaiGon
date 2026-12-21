import { places } from '@/lib/static-data';
import { packCard } from '@/lib/catalog-wire';

export const dynamic = 'force-static';
export function GET() {
  return Response.json(places.map(packCard));
}
