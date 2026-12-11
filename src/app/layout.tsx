import type { Metadata, Viewport } from "next";
import { Cinzel, Cormorant_Garamond, Inter, Space_Mono } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-cinzel",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-space-mono",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
const description =
  "Step into The Everdream, an immersive surreal Renaissance-inspired 3D portfolio by RIXXS.";

export const metadata: Metadata = {
  ...(siteUrl ? { metadataBase: new URL(siteUrl) } : {}),
  title: "RIXXS — Beyond the Canvas",
  description,
  keywords: ["RIXXS", "3D portfolio", "Three.js", "interactive portfolio", "The Everdream"],
  authors: [{ name: "RIXXS" }],
  openGraph: {
    title: "RIXXS — Beyond the Canvas",
    description,
    type: "website",
    siteName: "RIXXS — Beyond the Canvas",
  },
  twitter: {
    card: "summary_large_image",
    title: "RIXXS — Beyond the Canvas",
    description,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#E4D9F1",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${cinzel.variable} ${inter.variable} ${spaceMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
