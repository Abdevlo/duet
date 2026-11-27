import type { Metadata, Viewport } from "next";
import { DynaPuff, Outfit } from "next/font/google";
import { TimeTheme } from "@/components/shell/time-theme";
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
    <html lang="en" className={`${outfit.variable} ${dynapuff.variable}`} suppressHydrationWarning>
      <head>
        {/* Sets the time-of-day theme before the first paint, so night never flashes light. */}
        <script dangerouslySetInnerHTML={{ __html: "var h=new Date().getHours();document.documentElement.dataset.part=h>=17||h<5?'night':'morning'" }} />
      </head>
      <body>
        <TimeTheme />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
