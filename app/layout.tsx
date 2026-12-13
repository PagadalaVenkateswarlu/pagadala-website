import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pagadala's — Venkat Pagadala",
  description:
    "Projects, architecture notes, and technical documents by Venkat Pagadala.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
