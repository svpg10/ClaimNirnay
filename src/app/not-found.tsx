import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found · ClaimNirnay" };

export default function NotFound() {
  return (
    <main className="wrap" style={{ minHeight: "80vh", display: "grid", alignContent: "center", gap: 16, padding: "64px 20px" }}>
      <p className="label">404</p>
      <h1 style={{ fontSize: "clamp(36px, 6vw, 56px)" }}>This page isn&apos;t here.</h1>
      <p className="muted read">ClaimNirnay is a single page. Head back to check your claim.</p>
      <p><Link href="/" className="btn">Go to ClaimNirnay</Link></p>
    </main>
  );
}
