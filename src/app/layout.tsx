import type { Metadata } from "next";
import Link from "next/link";

import { ThemeProvider } from "@/components/theme-provider";
import { SiteHeader } from "@/components/site-header";
import { cn } from "@/lib/utils";
import "./globals.css";

export const metadata: Metadata = {
  title: "Student Hub 2026",
  description: "Administrasjonsportal for karrieredagen Student Hub 2026",
  metadataBase: new URL("https://student-hub.vercel.app"),
  openGraph: {
    title: "Student Hub 2026",
    description: "Administrer bedriftens deltagelse i karrieredagen.",
    url: "https://student-hub.vercel.app",
    siteName: "Student Hub",
    type: "website"
  },
  robots: {
    index: true,
    follow: true
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="no" suppressHydrationWarning>
      <body className={cn("bg-background text-foreground font-sans")}>
        <ThemeProvider attribute="class" defaultTheme="light">
          <div className="min-h-screen bg-background">
            <SiteHeader />
            <main className="">{children}</main>
            <footer className="border-t border-border bg-card/50">
              <div className="container flex flex-col gap-4 py-10 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
                <p>© {new Date().getFullYear()} Oslo Student Hub</p>
                <div className="flex flex-wrap gap-8">
                  <Link href="/privacy" className="hover:text-foreground">
                    Personvern
                  </Link>
                  <Link href="/company" className="hover:text-foreground">
                    Bedrift
                  </Link>
                  <Link href="/admin" className="hover:text-foreground">
                    Admin
                  </Link>
                </div>
              </div>
            </footer>
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
