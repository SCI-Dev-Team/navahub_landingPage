import type { Metadata } from "next";
import { DM_Sans, Noto_Sans_Khmer } from "next/font/google";
import "./globals.css";

import { I18nProvider } from "@/components/I18nProvider";
import SiteChrome from "@/components/SiteChrome";
import ToastProvider from "@/components/ToastProvider";
import { readPageCopy } from "@/lib/pageContentServer";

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

// Title and description come from Admin → Page content → Site-wide (English).
export async function generateMetadata(): Promise<Metadata> {
  const site = await readPageCopy("site");
  const text = (key: string) => {
    const value = site?.en[key];
    return typeof value === "string" && value.trim() ? value : undefined;
  };
  return { title: text("metaTitle") ?? text("footerTitle"), description: text("metaDescription") };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${dmSans.variable} ${notoKhmer.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-white text-cw-ink">
        <I18nProvider>
          <SiteChrome site={await readPageCopy("site")}>{children}</SiteChrome>
          <ToastProvider />
        </I18nProvider>
      </body>
    </html>
  );
}
