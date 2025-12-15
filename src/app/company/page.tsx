import Link from "next/link";
import { CheckCircle2, FileSignature, UploadCloud } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { fetchCompanyBySlug, fetchCompanyDebateSignupCount, fetchDebates } from "@/lib/supabase/queries";
import { createSupabaseSessionClient } from "@/lib/supabase/server";

const demoSlug = process.env.NEXT_PUBLIC_DEMO_COMPANY_SLUG;

export default async function CompanyDashboardPage() {
  if (!demoSlug) {
    return (
      <div className="container py-20 space-y-4 text-center">
        <h1 className="text-3xl font-semibold">Konfigurer demo-bedrift</h1>
        <p className="text-muted-foreground">
          Sett <code>NEXT_PUBLIC_DEMO_COMPANY_SLUG</code> i miljøvariabler for å vise innholdet på denne siden.
        </p>
      </div>
    );
  }

  const sessionClient = createSupabaseSessionClient();
  const [
    { data: authData },
    company,
    debates
  ] = await Promise.all([
    sessionClient.auth.getUser(),
    fetchCompanyBySlug(demoSlug),
    fetchDebates()
  ]);

  if (!company) {
    return (
      <div className="container py-20 space-y-4 text-center">
        <h1 className="text-3xl font-semibold">Ingen data funnet</h1>
        <p className="text-muted-foreground">
          Fant ingen bedrift med slug <code>{demoSlug}</code>. Opprett en rad i Supabase-tabellen <code>companies</code>.
        </p>
      </div>
    );
  }

  const user = authData.user;
  const signupCount = await fetchCompanyDebateSignupCount(company.id);
  const needsPasswordChange = user?.user_metadata?.must_change_password;

  const pkg = company.package;

  const tasks = [
    {
      id: "logo",
      title: "Last opp logo",
      detail: "PNG/SVG, maks 10MB og 4kpx",
      due: "Før 1. oktober",
      completed: Boolean(company.logoUrl)
    },
    {
      id: "contract",
      title: "Signer kontrakt",
      detail: "Digital signatur via Supabase",
      due: "Før 15. september",
      completed: Boolean(company.contractSignedAt)
    },
    {
      id: "tables",
      title: "Bekreft bord og ståbord",
      detail: `${pkg?.tablesIncluded ?? 0} bord inkludert`,
      due: "Før 1. november",
      completed: company.tablesRequested >= (pkg?.tablesIncluded ?? 0)
    },
    {
      id: "debate",
      title: "Debattpåmelding",
      detail: pkg?.debateReserved ? "Platinum har garantiplass" : "Først-til-mølla",
      due: "Før 1. november",
      completed: signupCount > 0
    },
    {
      id: "speed-interview",
      title: "Speed-intervju",
      detail: pkg?.includesSpeedInterview ? "Inkludert i pakken" : "2 plasser tilgjengelig",
      due: "Før 1. november",
      completed: pkg?.includesSpeedInterview ?? false
    }
  ];

  const completedTasks = tasks.filter((task) => task.completed).length;
  const progress = Math.round((completedTasks / tasks.length) * 100);

  return (
    <div className="container space-y-10 py-12">
      <section className="flex flex-col gap-4">
        <p className="text-sm text-muted-foreground uppercase tracking-wide">Bedrift</p>
        <div className="flex flex-wrap items-center gap-4">
          <div>
            <h1 className="text-3xl font-semibold">
              {company.name} —{" "}
              {pkg ? (
                <span className="text-secondary">{pkg.name}</span>
              ) : (
                <span className="text-warning">Ingen pakke</span>
              )}
            </h1>
            {pkg ? (
              <p className="text-muted-foreground">
                {pkg.boothSize} stand | {pkg.maxStaff} personer | {pkg.tablesIncluded} bord
              </p>
            ) : (
              <p className="text-muted-foreground">Tildel pakke i Supabase for å vise kvoter.</p>
            )}
          </div>
          <Badge variant="secondary" className="uppercase tracking-wider">
            Status: {company.status}
          </Badge>
        </div>
        {!user && (
          <Alert variant="default" className="bg-card/60">
            <AlertTitle>Påmelding krever innlogging</AlertTitle>
            <AlertDescription>Du kan se debatter og speed-intervju, men må logge inn for å melde deg på.</AlertDescription>
          </Alert>
        )}
        {needsPasswordChange && (
          <Alert variant="destructive">
            <AlertTitle>Bytt passord</AlertTitle>
            <AlertDescription>
              Sett et nytt passord før du melder deg på.{" "}
              <Link href="/change-password" className="underline">
                Bytt passord
              </Link>
              .
            </AlertDescription>
          </Alert>
        )}
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 bg-card/70">
          <CardHeader className="flex flex-row items-start justify-between">
            <div>
              <CardTitle>Oppgaveliste</CardTitle>
              <CardDescription>Fullfør før fristene for å sikre profilering.</CardDescription>
            </div>
            <div className="text-right text-sm text-muted-foreground">
              {completedTasks}/{tasks.length} ferdig
              <p className="text-2xl font-semibold text-primary">{progress}%</p>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {tasks.map((task) => (
              <div key={task.id} className="flex items-center gap-4 rounded-2xl border border-border/50 bg-background px-4 py-3">
                <div className="rounded-full bg-primary/10 p-2 text-primary">
                  <CheckCircle2 className={`h-5 w-5 ${task.completed ? "text-primary" : ""}`} />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-foreground">{task.title}</p>
                  <p className="text-sm text-muted-foreground">{task.detail}</p>
                </div>
                <div className="text-xs text-muted-foreground">{task.due}</div>
                {!task.completed ? (
                  <Button size="sm" variant="outline">
                    Start
                  </Button>
                ) : (
                  <Badge variant="secondary">Ferdig</Badge>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
        <Card className="bg-card/70">
          <CardHeader>
            <CardTitle>Ressurser</CardTitle>
            <CardDescription>Alltid tilgjengelig i Supabase Storage.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <ResourceLink title="Praktisk info (PDF)" subtitle="Oppdatert 01.06" />
            <ResourceLink title="Riggeguide" subtitle="Sjekkliste for standen" />
            <ResourceLink title="Speed-intervju slots" subtitle="Last ned ICS" />
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <Card className="bg-card/70">
          <CardHeader>
            <CardTitle>Last opp logo</CardTitle>
            <CardDescription>PNG/SVG, maks 10MB. Lagres i Supabase Storage.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-2xl border border-dashed border-border bg-muted/70 p-8 text-center">
              <UploadCloud className="mx-auto mb-4 h-10 w-10 text-primary" />
              <p className="font-medium">Dra og slipp filer her</p>
              <p className="text-sm text-muted-foreground">eller klikk for å velge</p>
              <Button variant="secondary" className="mt-4">
                Velg fil
              </Button>
            </div>
            <div>
              <Label htmlFor="brand-link">Lenke til brandbook</Label>
              <Input id="brand-link" placeholder="https://..." />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card/70">
          <CardHeader>
            <CardTitle>Kontrakt</CardTitle>
            <CardDescription>Digital signering via Supabase functions.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4 rounded-2xl border border-border/60 bg-background p-4">
              <FileSignature className="h-10 w-10 text-primary" />
              <div>
                <p className="font-semibold text-foreground">
                  Status: {company.contractSignedAt ? "Signert" : "Venter signatur"}
                </p>
                <p className="text-sm text-muted-foreground">
                  {company.contractSignedAt ? "Automatisk loggført i Supabase" : "Signer før 15. september"}
                </p>
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button className="w-full">Signer digitalt</Button>
          </CardFooter>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <Card className="bg-card/70">
          <CardHeader>
            <CardTitle>Bord og kvoter</CardTitle>
            <CardDescription>Oppdatert mot pakken du har valgt.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 text-sm">
            <QuotaRow label="Ordinar bord" current={company.tablesRequested} limit={pkg?.tablesIncluded ?? 0} />
            <QuotaRow label="Ståbord" current={company.standingTablesRequested} limit={pkg?.highTables ?? 0} />
            <QuotaRow label="Ansatte" current={company.staffCount} limit={pkg?.maxStaff ?? 0} />
            <QuotaRow label="Debattplasser" current={signupCount} limit={pkg?.debateReserved ? 1 : 0} />
          </CardContent>
        </Card>
        <Card className="bg-card/70">
          <CardHeader>
            <CardTitle>Debattpåmelding</CardTitle>
            <CardDescription>Synkroniseres med Supabase Realtime.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {debates.length ? (
              debates.map((debate) => {
                const available = Math.max((debate.capacity ?? 0) - (debate.takenSpots ?? 0), 0);
                const isFull = available === 0;
                const disableButton = isFull && Boolean(user);
                return (
                  <div key={debate.id} className="flex flex-col gap-2 rounded-2xl border border-border/60 bg-background p-4 md:flex-row md:items-center">
                    <div className="flex-1">
                      <p className="font-semibold text-foreground">{debate.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(debate.startTime).toLocaleTimeString("no-NO", {
                          hour: "2-digit",
                          minute: "2-digit"
                        })}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {debate.takenSpots}/{debate.capacity} plasser
                      </p>
                    </div>
                    <Button variant={available === 0 ? "outline" : "default"} size="sm" disabled={disableButton} asChild={!user}>
                      {user ? (
                        isFull ? (
                          "Venteliste"
                        ) : (
                          "Meld på"
                        )
                      ) : (
                        <Link href="/login?redirect=/company">Logg inn</Link>
                      )}
                    </Button>
                  </div>
                );
              })
            ) : (
              <div className="rounded-2xl border border-dashed border-border/60 p-4 text-sm text-muted-foreground">
                Ingen debatter publisert ennå.
              </div>
            )}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <Card className="bg-card/70">
          <CardHeader>
            <CardTitle>Speed-intervju</CardTitle>
            <CardDescription>2 plasser totalt. Gull og Platinum har inkludert plass.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between rounded-xl border border-border/60 bg-background p-4">
              <div>
                <p className="font-semibold text-foreground">Slot #1</p>
                <p className="text-xs text-muted-foreground">Først-til-mølla</p>
              </div>
              <Badge variant="secondary">{user ? "Ledig" : "Logg inn"}</Badge>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-border/60 bg-background p-4">
              <div>
                <p className="font-semibold text-foreground">Slot #2</p>
                <p className="text-xs text-muted-foreground">Først-til-mølla</p>
              </div>
              <Badge variant="secondary">{pkg?.includesSpeedInterview ? "Inkludert" : "Ledig"}</Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              Meldes på via Supabase når tabell for speed-intervju er klar. Knappene aktiveres etter innlogging.
            </p>
          </CardContent>
          <CardFooter>
            <Button className="w-full" asChild={!user}>
              {user ? "Meld opp til speed-intervju" : <Link href="/login?redirect=/company">Logg inn for å melde opp</Link>}
            </Button>
          </CardFooter>
        </Card>
        <Card className="bg-card/70">
          <CardHeader>
            <CardTitle>Plantegning</CardTitle>
            <CardDescription>Vi laster opp oppdatert plantegning i admin-biblioteket.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>Plantegning deles som fil under «Logo- og bildeopplasting» i admin. Bedriftslogoer legges på manuelt.</p>
            <p>Du får beskjed når filen er klar.</p>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

function ResourceLink({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="rounded-2xl border border-border/60 bg-background p-4">
      <p className="font-medium text-foreground">{title}</p>
      <p className="text-sm text-muted-foreground">{subtitle}</p>
    </div>
  );
}

function QuotaRow({ label, current, limit }: { label: string; current: number; limit: number }) {
  const over = limit !== 0 && current > limit;
  return (
    <div className="flex items-center justify-between rounded-xl border border-dashed border-border/60 p-3">
      <div>
        <p className="font-medium">{label}</p>
        <p className="text-xs text-muted-foreground">{limit} inkludert</p>
      </div>
      <div className={`text-lg font-semibold ${over ? "text-destructive" : ""}`}>
        {current}/{limit}
      </div>
    </div>
  );
}
