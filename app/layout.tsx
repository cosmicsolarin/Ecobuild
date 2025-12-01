import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css"; // Your global styles

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "EcoBuild AI - Professional Suite",
  description: "AI Guidance for Eco-Friendly Construction",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
