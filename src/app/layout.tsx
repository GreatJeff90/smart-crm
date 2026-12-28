import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Smart CRM — Multi-Brand Workspace',
  description: 'Private multi-brand CRM workspace for lead capture, pipeline tracking, and follow-ups.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.className} antialiased bg-[#f6f8fa] text-[#172c32]`}>
        {children}
      </body>
    </html>
  );
}
