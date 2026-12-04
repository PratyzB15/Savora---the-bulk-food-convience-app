import type { Metadata } from 'next';
import '../index.css';

export const metadata: Metadata = {
  title: 'Savora — Collective Dining, Homemade Tiffins & Food Rescue',
  description:
    'Savora turns cravings into CrowdDrop group prices, rescues bakery surplus and mystery surprise bags, delivers daily homemade dal-roti tiffins, funds NGO meals, and splits group bills.',
  openGraph: {
    title: 'Savora — Collective Dining, Homemade Tiffins & Food Rescue',
    description:
      'Unlock CrowdDrop group prices, unwrap discounted Surprise Bags, subscribe to homely dabba walas, sponsor NGO bulk meals, and split bills effortlessly.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#150F0C] text-[#FAF7F2] antialiased selection:bg-[#C86832] selection:text-white">
        {children}
      </body>
    </html>
  );
}
