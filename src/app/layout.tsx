import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";

const serif = Fraunces({ subsets: ["latin"], variable: "--font-serif", axes: ["opsz", "SOFT"] });
const sans = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "ClaimNirnay · Claim rejected? Find out if it's fair",
  description:
    "Upload your rejected health-insurance claim letter. See if you can challenge it, what happened in similar Ombudsman cases, and get a ready-to-send letter.",
  openGraph: {
    title: "ClaimNirnay · Claim rejected? Find out if it's fair",
    description: "Free, private check of a rejected health-insurance claim in India: admissibility, similar past rulings and draft letters.",
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#F6F3EA", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${serif.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
