import type { Metadata } from "next";
import { cookies } from "next/headers";
import { ThemeProvider } from "@/components/theme-provider";
import { ScrollProgress } from "@/components/scroll-progress";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pagadala's — Venkat Pagadala",
  description:
    "Projects, architecture notes, and technical documents by Venkat Pagadala.",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const cookieStore = await cookies();
  const theme = cookieStore.get("pagadala-theme")?.value === "light" ? "light" : "dark";

  return (
    <html lang="en" data-theme={theme}>
      <body className="font-sans antialiased">
        <ThemeProvider initialTheme={theme}>
          <ScrollProgress />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
