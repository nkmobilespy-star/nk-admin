import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'NK Admin — Connected Commerce & Fleet Command',
  description: 'Administration Dashboard for NK StoreHub and NK Go',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
