import type { Metadata } from "next";
import "./globals.css";
import { BRAND } from "@/config/brand";
import { StoreProvider } from "@/context/StoreContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: {
    default: `${BRAND.name} — Discover the Right Software to Grow Your Business`,
    template: `%s | ${BRAND.name}`,
  },
  description: BRAND.description,
  keywords: [
    "software marketplace",
    "SaaS tools",
    "business software",
    "digital licenses",
    "productivity apps",
    "AI software",
    BRAND.name,
  ],
  openGraph: {
    title: `${BRAND.name} — Digital Software & SaaS Marketplace`,
    description: BRAND.description,
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-white text-[#344054]">
        <StoreProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </StoreProvider>
      </body>
    </html>
  );
}
