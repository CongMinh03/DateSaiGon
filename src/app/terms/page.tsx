import { InfoPage, infoPages } from '@/components/info-page';
export const metadata = { title: infoPages.terms.title };
export default function Page() {
  return <InfoPage info="terms" />;
}
