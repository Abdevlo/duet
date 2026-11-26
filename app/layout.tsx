import type { Metadata, Viewport } from "next";
import { DynaPuff, Outfit } from "next/font/google";
import { Providers } from "@/components/ui/providers";
import "./globals.css";

const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });
const dynapuff = DynaPuff({ subsets: ["latin"], variable: "--font-dynapuff" });

export const metadata: Metadata = {
  title: { default: "Duet", template: "%s · Duet" },
  description: "A private cycle and wellness space for two.",
  robots: { index: false, follow: false },
  appleWebApp: { capable: true, title: "Duet", statusBarStyle: "default" },
};

export const viewport: Viewport = { themeColor: "#f5f0f2", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${outfit.variable} ${dynapuff.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
