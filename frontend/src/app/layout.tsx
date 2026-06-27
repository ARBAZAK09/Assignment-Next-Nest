import type { Metadata } from 'next';
import { Roboto } from 'next/font/google';
import Providers from '@/components/Providers';

const roboto = Roboto({
  weight: ['300', '400', '500', '700'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-roboto',
});

export const metadata: Metadata = {
  title: 'Dynamic Form Builder',
  description:
    'A JSON-driven, responsive dynamic form builder (Next.js + TypeScript + MUI).',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={roboto.variable}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
