import { InfoPage, infoPages } from '@/components/info-page';
export const metadata = { title: infoPages.privacy.title };
export default function Page() {
  return <InfoPage info="privacy" />;
}
