import Link from "next/link";

import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "#agenda", label: "Agenda" },
  { href: "#pakker", label: "Pakker" },
  { href: "#debatt", label: "Debatter" },
  { href: "#kontakt", label: "Kontakt" }
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border/50 bg-background/85 backdrop-blur-xl">
      <div className="container flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-baseline font-semibold tracking-tight">
          <span className="text-xl">Student Hub</span>
          <span className="ml-2 text-xs font-normal uppercase tracking-[0.3em] text-primary">2026</span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-medium text-muted-foreground md:flex">
          {navLinks.map((link) => (
            <a key={link.href} href={link.href} className={cn("hover:text-foreground transition-colors")}>
              {link.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button asChild size="sm">
            <Link href="/company">Logg inn</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
