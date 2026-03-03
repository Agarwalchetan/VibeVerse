import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/layout/providers";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "VibeVerse",
    template: "%s | VibeVerse",
  },
  description:
    "Emotion-driven social entertainment. People don't search for content — they feel something. VibeVerse responds to emotion.",
  keywords: ["mood", "social", "vibe", "emotion", "music", "community"],
  openGraph: {
    title: "VibeVerse",
    description: "How do you feel right now?",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#050507",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable}`} suppressHydrationWarning>
      <body className="bg-dark-950 text-white antialiased min-h-screen">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
