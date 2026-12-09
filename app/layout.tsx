import type { Metadata } from "next";
import { DM_Sans, Noto_Sans_Khmer } from "next/font/google";
import "./globals.css";

import { I18nProvider } from "@/components/I18nProvider";
import SiteChrome from "@/components/SiteChrome";
import ToastProvider from "@/components/ToastProvider";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const notoKhmer = Noto_Sans_Khmer({
  variable: "--font-noto-khmer",
  subsets: ["khmer"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Children Week 2026 · Cambodia",
  description:
    "Children Week 2026 Cambodia — programme, livestreams, resources and children's voices. សប្តាហ៍កុមារ ២០២៦",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${dmSans.variable} ${notoKhmer.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-white text-cw-ink">
        <I18nProvider>
          <SiteChrome>{children}</SiteChrome>
          <ToastProvider />
        </I18nProvider>
      </body>
    </html>
  );
}
