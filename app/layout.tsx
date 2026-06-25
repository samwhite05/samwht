import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://samwht.co'),
  title: 'Sam White — Process Optimiser · AI Consultant · Engineer',
  description:
    'Independent consultant helping businesses streamline operations and build AI-powered products.',
  openGraph: {
    title: 'Sam White — Process Optimiser · AI Consultant · Engineer',
    description: 'Diagnose broken workflows. Ship production software.',
    type: 'website',
    url: 'https://samwht.co',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased overflow-x-hidden">
        <div className="grain" aria-hidden />
        {children}
      </body>
    </html>
  );
}
