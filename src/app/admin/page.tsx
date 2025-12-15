import { PlusCircle } from "lucide-react";

import { CompaniesTable } from "@/components/admin/companies-table";
import { CreateCompanyForm } from "@/components/admin/create-company-form";
import { FloorPlan } from "@/components/floor-plan";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { fetchCompanies, fetchDebates, fetchPackages } from "@/lib/supabase/queries";

export default async function AdminPage() {
  const [companies, debates, packages] = await Promise.all([fetchCompanies(), fetchDebates(), fetchPackages()]);

  return (
    <div className="container space-y-10 py-12">
      <section className="flex flex-col gap-2">
        <p className="text-sm uppercase tracking-wide text-muted-foreground">Admin</p>
        <h1 className="text-3xl font-semibold">Oversikt over alle bedrifter</h1>
        <p className="text-muted-foreground">
          Supabase RLS sikrer at kun brukere på @oslostudenthub.no kan nå denne oversikten.
        </p>
      </section>

      <section className="grid gap-6 md:grid-cols-4">
        <StatCard title="Bedrifter" value={companies.length.toString()} badge="+5 siden sist" />
        <StatCard title="Logo klar" value={`${companies.filter((c) => c.logoUrl).length}`} badge="Storage" />
        <StatCard title="Kontrakt signert" value={`${companies.filter((c) => c.contractSignedAt).length}`} badge="E-sign" />
        <StatCard title="Debatt temaer" value={`${debates.length}`} badge="Realtime" />
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 bg-card/80">
          <CardHeader>
            <CardTitle>Bedrifter</CardTitle>
            <CardDescription>Rask status på logo og kontrakt.</CardDescription>
          </CardHeader>
          <CardContent>
            <CompaniesTable data={companies} />
          </CardContent>
        </Card>
        <Card className="bg-card/80">
          <CardHeader>
            <CardTitle>Legg til bedrift</CardTitle>
            <CardDescription>Oppretter rad i Supabase og gjør den synlig i dashboardet.</CardDescription>
          </CardHeader>
          <CardContent>
            <CreateCompanyForm packages={packages} />
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <Card className="bg-card/80">
          <CardHeader>
            <CardTitle>Opprett debatt</CardTitle>
            <CardDescription>Direkte skriver til Supabase tables + realtime feed.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="debate-title">Tittel</Label>
              <Input id="debate-title" placeholder="AI i regulerte næringer" />
            </div>
            <div>
              <Label htmlFor="debate-desc">Beskrivelse</Label>
              <Textarea id="debate-desc" placeholder="Hva ønsker vi å diskutere?" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="capacity">Kapasitet</Label>
                <Input id="capacity" type="number" min={1} defaultValue={4} />
              </div>
              <div>
                <Label htmlFor="start-time">Start</Label>
                <Input id="start-time" type="datetime-local" />
              </div>
            </div>
            <Button className="w-full">
              <PlusCircle className="mr-2 h-4 w-4" />
              Opprett
            </Button>
          </CardContent>
        </Card>
        <Card className="bg-card/80">
          <CardHeader>
            <CardTitle>Debattstatus</CardTitle>
            <CardDescription>Viser kapasitet og reserverte plasser.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {debates.map((debate) => (
              <div key={debate.id} className="rounded-2xl border border-border/60 bg-background p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-foreground">{debate.title}</p>
                    <p className="text-sm text-muted-foreground">{new Date(debate.startTime).toLocaleString("no-NO")}</p>
                  </div>
                  <Badge variant="secondary">{debate.capacity} plasser</Badge>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{debate.description}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <FloorPlan stands={[]} />
        <Card className="bg-card/80">
          <CardHeader>
            <CardTitle>Plan for standkart</CardTitle>
            <CardDescription>Importer SVG-ID-er og koble til Supabase når klart.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>Per nå vises en tom state. Når plantegningen er klar:</p>
            <ul className="list-disc space-y-1 pl-5">
              <li>Parse SVG og lagre stand-ID-er i Supabase.</li>
              <li>Koble `FloorPlan`-komponenten mot den tabellen.</li>
              <li>Vis koblet bedrift ved klikk.</li>
            </ul>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

function StatCard({ title, value, badge }: { title: string; value: string; badge: string }) {
  return (
    <Card className="bg-card/70">
      <CardHeader className="space-y-2">
        <Badge variant="secondary">{badge}</Badge>
        <CardDescription>{title}</CardDescription>
      </CardHeader>
      <CardContent className="pt-0">
        <p className="text-3xl font-semibold text-foreground">{value}</p>
      </CardContent>
    </Card>
  );
}
