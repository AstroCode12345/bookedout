import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ServiceFlow — Lead discovery MVP",
  description:
    "A focused prototype that finds public opportunities and helps local service businesses prepare outreach.",
  openGraph: {
    title: "ServiceFlow — Lead discovery MVP",
    description:
      "Configure a search, discover potential customers, and prepare outreach in one focused workflow.",
    type: "website",
    images: [
      {
        url: "/serviceflow-mvp-share.png",
        width: 1200,
        height: 630,
        alt: "ServiceFlow finds public opportunities and helps draft outreach.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ServiceFlow — Lead discovery MVP",
    description:
      "Configure a search, discover potential customers, and prepare outreach in one focused workflow.",
    images: ["/serviceflow-mvp-share.png"],
  },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={geist.variable}>{children}</body>
    </html>
  );
}
