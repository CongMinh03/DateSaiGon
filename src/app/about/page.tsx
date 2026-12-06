import { InfoPage, infoPages } from '@/components/info-page';
export const metadata = { title: infoPages.about.title };
export default function Page() {
  return <InfoPage info="about" />;
}
