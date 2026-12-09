import type { Metadata } from "next";
import "./globals.css";
import { AppProviders } from "@/components/providers/AppProviders";
import { Navbar } from "@/components/layout/Navbar";
import { FooterWrapper } from "@/components/layout/FooterWrapper";

export const metadata: Metadata = {
  title: "Velora Store — Full-Stack Next.js E-Commerce",
  description:
    "Modern e-commerce storefront and admin platform built with Next.js App Router, MongoDB, Auth.js, and Zustand.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#FAF6F1] text-[#24150E]">
        <AppProviders>
          <Navbar />
          <main className="flex-1">{children}</main>
          <FooterWrapper />
        </AppProviders>
      </body>
    </html>
  );
}
