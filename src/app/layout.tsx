import type { Metadata } from "next";
import Image from "next/image";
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
              <div className="container grid gap-6 py-10 text-sm text-muted-foreground md:grid-cols-[1.2fr_1fr]">
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <Image src="/osh-logo.svg" alt="Oslo Student Hub" width={120} height={32} />
                  </div>
                  <p className="text-muted-foreground">
                    Oslo Student Hub
                    <br />
                    Bispeluelia 8H, 1286 OSLO
                  </p>
                </div>
                <div className="grid gap-2">
                  <div>
                    <p className="text-foreground font-semibold">Kontakt</p>
                    <Link href="mailto:support@oslostudenthub.no" className="hover:text-foreground">
                      support@oslostudenthub.no
                    </Link>
                  </div>
                  <p>
                    Organisasjonsnummer: <span className="text-foreground">934 344 081</span>
                  </p>
                  <div className="flex flex-wrap gap-4">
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
              </div>
            </footer>
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
