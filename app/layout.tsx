import { DailyPalette } from './daily';
import type { Metadata } from 'next';
import '@fontsource-variable/nunito/index.css';
import './style.css';

export const metadata: Metadata = {
  title: 'CloudPath — Your learning workspace',
  description:
    'Plan your cloud learning, build a study roadmap, and track your progress.',
};

export default function Layout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <DailyPalette>{children}</DailyPalette>
      </body>
    </html>
  );
}
