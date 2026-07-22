import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ServiceFlow",
  description:
    "AI-assisted lead response, scheduling, marketing, and growth for local service businesses.",
  openGraph: {
    title: "ServiceFlow — Local service command center",
    description:
      "An interactive prototype for lead response, scheduling, marketing, and local-service growth.",
    images: ["/serviceflow-share.png"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ServiceFlow — Local service command center",
    description:
      "An interactive prototype for lead response, scheduling, marketing, and local-service growth.",
    images: ["/serviceflow-share.png"],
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
