import { CompaniesTable } from "@/components/admin/companies-table";
import { CreateCompanyForm } from "@/components/admin/create-company-form";
import { CreateDebateForm } from "@/components/admin/create-debate-form";
import { ProvisionUserForm } from "@/components/admin/provision-user-form";
import { StorageUploadForm } from "@/components/admin/storage-upload-form";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
            <CardDescription>Synes på bedriftssiden. Krever innlogging for påmelding.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <CreateDebateForm />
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
                  <Badge variant="secondary">
                    {debate.takenSpots ?? 0}/{debate.capacity} plasser
                  </Badge>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{debate.description}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <Card className="bg-card/80">
          <CardHeader>
            <CardTitle>Logo- og bildeopplasting</CardTitle>
            <CardDescription>Lagrer i Supabase Storage-bucketen «assets» i egne mapper.</CardDescription>
          </CardHeader>
          <CardContent>
            <StorageUploadForm />
          </CardContent>
        </Card>
        <Card className="bg-card/80">
          <CardHeader>
            <CardTitle>Tilgang til bedrifter</CardTitle>
            <CardDescription>Opprett brukere som må bytte passord ved første innlogging.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <ProvisionUserForm />
            <p className="text-xs text-muted-foreground">
              Bygg brukerlisten på e-postene du registrerer her. Kun @oslostudenthub.no har admin-tilgang.
            </p>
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
