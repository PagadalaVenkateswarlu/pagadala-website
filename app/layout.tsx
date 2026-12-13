import type { Metadata } from "next";
import { cookies } from "next/headers";
import { ThemeProvider, ThemeToggle } from "@/components/theme-provider";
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
          <div className="fixed right-4 top-4 z-[60]">
            <ThemeToggle />
          </div>
          <ScrollProgress />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
