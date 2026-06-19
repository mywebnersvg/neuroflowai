import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Providers } from "@/components/providers";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "NeuroFlow AI — Your AI Workspace for the Future",
  description:
    "AI-powered SaaS platform for chat, file analysis, analytics, team collaboration, and more.",
  keywords: ["AI", "SaaS", "dashboard", "productivity", "NeuroFlow"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable} dark`}>
      <body className="min-h-screen bg-[#0B0F19] text-gray-100 antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
