import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Mimic — guess the prompt behind the image',
  description:
    'A daily game that trains your prompting skills. See an AI-generated image. Write the prompt that made it. Closest wins.',
  openGraph: {
    title: 'Mimic',
    description: 'Guess the prompt behind the image.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Mimic',
    description: 'Guess the prompt behind the image.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-paper text-ink font-sans">
        {children}
      </body>
    </html>
  );
}
