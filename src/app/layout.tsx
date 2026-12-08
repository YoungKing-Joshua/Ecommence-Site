import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { CartProvider } from "@/components/CartProvider";
import { siteUrl } from "@/lib/email";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: "TradeSwift | Online store in Ghana", template: "%s | TradeSwift" },
  description: "Shop fashion, electronics, home, beauty and more with clear GHS prices and delivery across Ghana. Demo store.",
  openGraph: { siteName: "TradeSwift", type: "website", locale: "en_GH" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans antialiased">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
