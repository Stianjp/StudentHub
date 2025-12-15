import { Calendar, CheckCircle2, Lock, Sparkles, Upload } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { fetchLandingStats, fetchPackages } from "@/lib/supabase/queries";

const highlights = [
  {
    title: "Sikker påmelding",
    description: "Supabase Auth med magic link, fallback-passord og RLS for full datasikkerhet.",
    icon: Lock
  },
  {
    title: "Smidig leveranse",
    description: "Ressursplanlegging, bordbestilling og kontraktsignering i én portal.",
    icon: CheckCircle2
  },
  {
    title: "Profilering",
    description: "Last opp logo og promotering som speiler pakkenivået ditt med ett klikk.",
    icon: Upload
  }
];

const agenda = [
  { time: "08:00", title: "Rigging & frokost", detail: "Registrering og briefing." },
  { time: "10:00", title: "Karrieremesse åpner", detail: "Studenter møter bedriftene." },
  { time: "13:00", title: "Debatt og talks", detail: "Temabolker i hovedsalen." },
  { time: "17:30", title: "Speed-intervjuer", detail: "Kun Gull+ pakker." },
  { time: "19:00", title: "Kveldsarrangement", detail: "Middag & mingling." }
];

export default async function LandingPage() {
  const [packages, stats] = await Promise.all([fetchPackages(), fetchLandingStats()]);

  return (
    <div className="grad pb-20">
      <section className="container flex flex-col-reverse gap-12 py-24 lg:flex-row lg:items-center">
        <div className="space-y-8">
          <Badge variant="secondary" className="w-max text-xs uppercase tracking-wider">
            Student Hub 2026 • Oslo
          </Badge>
          <div>
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
              Admin- og deltakerportal for Norges mest ambisiøse karrieredag.
            </h1>
            <p className="mt-6 text-lg text-muted-foreground">
              Gi bedriftene en ryddig opplevelse fra invitasjon til kontrakt. Student Hub samler
              pakkevalg, logistikk og debattpåmelding for både bedrifter og arrangører.
            </p>
          </div>
          <div className="flex flex-col gap-4 sm:flex-row">
            <Button asChild size="lg">
              <Link href="/company">Gå til bedrift</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/admin">Admin demo</Link>
            </Button>
          </div>
          <div className="flex flex-wrap gap-6 text-sm text-muted-foreground">
            <div>
              <p className="text-2xl font-semibold text-foreground">{stats.companyCount}</p>
              Bedrifter registrert
            </div>
            <div>
              <p className="text-2xl font-semibold text-foreground">{stats.debateCount}</p>
              Debatt-temaer klare
            </div>
            <div>
              <p className="text-2xl font-semibold text-foreground">{stats.packageCount}</p>
              Pakker publisert
            </div>
          </div>
        </div>
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[30px] border border-border bg-gradient-to-br from-primary/10 via-accent/10 to-transparent p-6 shadow-2xl sm:w-[450px]">
          <Image
            src="https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=900&q=80"
            alt="Karrieredag"
            fill
            className="rounded-[24px] object-cover opacity-90"
          />
          <div className="relative flex h-full flex-col justify-between">
            <div className="flex items-center gap-3 text-sm font-semibold text-primary-foreground">
              <Sparkles className="h-5 w-5 text-primary" />
              Live kapasitetsoversikt
            </div>
            <div className="rounded-2xl bg-background/90 p-5 shadow-lg backdrop-blur">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">Neste oppgave</p>
              <p className="mt-2 text-lg font-semibold text-foreground">Last opp logo</p>
              <p className="text-sm text-muted-foreground">PNG/SVG før 1. oktober</p>
            </div>
          </div>
        </div>
      </section>

      <section className="container grid gap-6 py-16 lg:grid-cols-3">
        {highlights.map((item) => (
          <Card key={item.title} className="bg-card/70">
            <CardHeader className="space-y-3">
              <BadgeIcon icon={item.icon} />
              <CardTitle>{item.title}</CardTitle>
              <CardDescription>{item.description}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </section>

      <section id="pakker" className="container space-y-10 py-16">
        <div className="flex flex-col gap-3 text-center">
          <Badge variant="secondary">Pakker</Badge>
          <h2 className="text-3xl font-semibold">Velg pakken som matcher ambisjonene</h2>
          <p className="text-muted-foreground">
            Definerte kvoter for ansatte og bord gjør det enkelt å planlegge logistikken.
          </p>
        </div>
        {packages.length ? (
          <div className="grid gap-6 lg:grid-cols-4">
            {packages.map((pkg) => (
              <Card key={pkg.id} className={pkg.tier === "platinum" ? "border-primary shadow-lg" : ""}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>{pkg.name}</CardTitle>
                    {pkg.tier === "platinum" && (
                      <Badge variant="default" className="bg-primary">
                        Mest populær
                      </Badge>
                    )}
                  </div>
                  <CardDescription>
                    {pkg.boothSize} | {pkg.maxStaff} personer
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-muted-foreground">
                  <p className="text-2xl font-bold text-foreground">{pkg.price.toLocaleString("no-NO")} NOK</p>
                  <ul className="space-y-2">
                    <li>• {pkg.tablesIncluded} bord + {pkg.highTables} ståbord</li>
                    {pkg.includesSpeedInterview && <li>• Speed-intervju slot</li>}
                    {pkg.includesDinner && <li>• Middagsbilletter</li>}
                    {pkg.debateReserved && <li>• Garantiplass i debatt</li>}
                  </ul>
                </CardContent>
                <CardFooter className="p-6 pt-0">
                  <Button variant="secondary" className="w-full" asChild>
                    <Link href="/company">Velg pakke</Link>
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border bg-card/70 p-8 text-center text-muted-foreground">
            Ingen pakker publisert ennå. Opprett pakker i Supabase for å vise dem her.
          </div>
        )}
      </section>

      <section id="agenda" className="container grid gap-10 py-16 lg:grid-cols-2">
        <div className="space-y-4">
          <Badge variant="secondary">Agenda</Badge>
          <h2 className="text-3xl font-semibold">Stram regi for dagen</h2>
          <p className="text-muted-foreground">
            Admin får live status på logo, kontrakt, bord og debattpåmelding. Bedrifter får tydelig
            to-do liste og kvoter rett i dashboardet sitt.
          </p>
          <div className="rounded-2xl border border-border bg-card/70 p-6 shadow-inner">
            <div className="flex items-center gap-3">
              <Calendar className="h-10 w-10 rounded-full border border-border p-2" />
              <div>
                <p className="text-sm uppercase tracking-wide text-muted-foreground">11. februar 2026</p>
                <p className="text-xl font-semibold">Oslo Kongressenter</p>
              </div>
            </div>
          </div>
        </div>
        <Card className="bg-card/70">
          <CardHeader>
            <CardTitle>Denne dagens regi</CardTitle>
            <CardDescription>Tydelige milepæler for bedrifter og studenter.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {agenda.map((item) => (
              <div key={item.time} className="flex items-start gap-4 rounded-xl border border-border/50 p-4">
                <div className="text-sm font-semibold text-primary">{item.time}</div>
                <div>
                  <p className="font-medium text-foreground">{item.title}</p>
                  <p className="text-sm text-muted-foreground">{item.detail}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <section id="debatt" className="container grid gap-10 py-16 lg:grid-cols-2">
        <div className="space-y-4">
          <Badge variant="secondary">Debatt</Badge>
          <h2 className="text-3xl font-semibold">Reserver plass på live debattene</h2>
          <p className="text-muted-foreground">
            Debattmodulen viser sanntid plasser og prioritering for Platinum. Admin kan lage nye
            temaer rett fra dashboardet.
          </p>
        </div>
        <Card className="bg-card/80">
          <CardHeader>
            <CardTitle>Eksempel på debatt</CardTitle>
            <CardDescription>Bedrifter med Platinum har automatisk plass.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold">AI i regulerte næringer</p>
                <p className="text-sm text-muted-foreground">5 / 5 plasser</p>
              </div>
              <Badge>Fullt</Badge>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold">Grønn software</p>
                <p className="text-sm text-muted-foreground">3 / 4 plasser ledig</p>
              </div>
              <Button size="sm" variant="outline">
                Hold av plass
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>

      <section id="kontakt" className="container flex flex-col items-center gap-6 text-center py-16">
        <Badge variant="secondary">Klar for Student Hub?</Badge>
        <h2 className="text-3xl font-semibold">Vi tar resten i portalen</h2>
        <p className="max-w-2xl text-muted-foreground">
          Få tilsendt magic link når kontrakten er klar. Vi støtter manuell brukeroppretting med
          midlertidig passord, og sørger for RLS slik at dataene holder seg trygge.
        </p>
        <div className="flex flex-col gap-4 sm:flex-row">
          <Button asChild size="lg">
            <Link href="/company">Logg inn</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="mailto:studenthub@oslostudenthub.no">Book demo</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}

function BadgeIcon({ icon: Icon }: { icon: React.ComponentType<{ className?: string }> }) {
  return (
    <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
      <Icon className="h-6 w-6" />
    </div>
  );
}
