import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

import { I18nProvider } from "@/components/I18nProvider";
import SiteChrome from "@/components/SiteChrome";
import ToastProvider from "@/components/ToastProvider";

const lato = localFont({
  variable: "--font-lato",
  src: [
    { path: "../public/font/Lato/Lato-Light.ttf", weight: "300", style: "normal" },
    { path: "../public/font/Lato/Lato-LightItalic.ttf", weight: "300", style: "italic" },
    { path: "../public/font/Lato/Lato-Regular.ttf", weight: "400", style: "normal" },
    { path: "../public/font/Lato/Lato-Italic.ttf", weight: "400", style: "italic" },
    { path: "../public/font/Lato/Lato-Bold.ttf", weight: "700", style: "normal" },
    { path: "../public/font/Lato/Lato-BoldItalic.ttf", weight: "700", style: "italic" },
    { path: "../public/font/Lato/Lato-Black.ttf", weight: "900", style: "normal" },
    { path: "../public/font/Lato/Lato-BlackItalic.ttf", weight: "900", style: "italic" },
  ],
  display: "swap",
});

const oswald = localFont({
  variable: "--font-oswald",
  src: [
    { path: "../public/font/Oswald/static/Oswald-Light.ttf", weight: "300", style: "normal" },
    { path: "../public/font/Oswald/static/Oswald-Regular.ttf", weight: "400", style: "normal" },
    { path: "../public/font/Oswald/static/Oswald-Medium.ttf", weight: "500", style: "normal" },
    { path: "../public/font/Oswald/static/Oswald-SemiBold.ttf", weight: "600", style: "normal" },
    { path: "../public/font/Oswald/static/Oswald-Bold.ttf", weight: "700", style: "normal" },
  ],
  display: "swap",
});

const kantumruyPro = localFont({
  variable: "--font-kantumruy-pro",
  src: [
    { path: "../public/font/Kantumruy_Pro/KantumruyPro-VariableFont_wght.ttf", style: "normal" },
    { path: "../public/font/Kantumruy_Pro/KantumruyPro-Italic-VariableFont_wght.ttf", style: "italic" },
  ],
  display: "swap",
});

const googleSans = localFont({
  variable: "--font-google-sans",
  src: [
    { path: "../public/font/Google_Sans/GoogleSans-VariableFont_GRAD,opsz,wght.ttf", style: "normal" },
    { path: "../public/font/Google_Sans/GoogleSans-Italic-VariableFont_GRAD,opsz,wght.ttf", style: "italic" },
  ],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Children Week Cambodia | Save the Children",
  description:
    "Children Week Cambodia connects children, young people, communities, and partners to co-create practical digital solutions for children across Cambodia.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${lato.variable} ${oswald.variable} ${googleSans.variable} ${kantumruyPro.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-white text-gray-900">
        <I18nProvider>
          <SiteChrome>{children}</SiteChrome>
          <ToastProvider />
        </I18nProvider>
      </body>
    </html>
  );
}
