import type { Metadata } from 'next';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { MusicPlayer } from '@/components/music-player';
import { VisitTracker } from '@/components/visit-tracker';
import { SessionProvider } from '@/components/session-context';
import '@fontsource/nunito/latin-800.css';
import '@fontsource/nunito/vietnamese-800.css';
import '@fontsource/nunito/latin-900.css';
import '@fontsource/nunito/vietnamese-900.css';
import '@fontsource/be-vietnam-pro/latin-400.css';
import '@fontsource/be-vietnam-pro/vietnamese-400.css';
import '@fontsource/be-vietnam-pro/latin-600.css';
import '@fontsource/be-vietnam-pro/vietnamese-600.css';
import '@fontsource/be-vietnam-pro/latin-700.css';
import '@fontsource/be-vietnam-pro/vietnamese-700.css';
import '@fontsource/be-vietnam-pro/latin-800.css';
import '@fontsource/be-vietnam-pro/vietnamese-800.css';
import './globals.css';
export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  ),
  title: {
    default: 'Hẹn Đâu Đây? — Hôm nay đi đâu?',
    template: '%s | Hẹn Đâu Đây?',
  },
  description:
    'Tìm một hoạt động mới, khám phá địa điểm và chia sẻ đánh giá chân thành. Bắt đầu một kỷ niệm tại Sài Gòn.',
  openGraph: { locale: 'vi_VN', type: 'website', siteName: 'Hẹn Đâu Đây?' },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const musicSrc = 'https://www.youtube.com/watch?v=x2NzoLMWAwQ';
  return (
    <html lang="vi">
      <body>
        <a className="skip-link" href="#main">
          Đến nội dung chính
        </a>
        <SessionProvider>
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <MusicPlayer src={musicSrc} />
          <VisitTracker />
        </SessionProvider>
      </body>
    </html>
  );
}
