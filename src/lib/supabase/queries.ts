import { createSupabaseServerClient } from "./server";
import type { Company, Debate, Package } from "./types";

type PackageRow = {
  id: string;
  name: string;
  tier: Package["tier"];
  price: number;
  max_staff: number;
  booth_size: string;
  tables_included: number;
  high_tables: number;
  includes_speed_interview: boolean;
  includes_dinner: boolean;
  debate_reserved: boolean;
};

type CompanyRow = {
  id: string;
  name: string;
  package_id: string;
  logo_url: string | null;
  contract_signed_at: string | null;
  tables_requested: number;
  standing_tables_requested: number;
  staff_count: number;
  status: string;
  slug: string;
  package?: PackageRow;
};

type DebateRow = {
  id: string;
  title: string;
  capacity: number;
  description: string;
  start_time: string;
};

export async function fetchPackages(): Promise<Package[]> {
  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase.from("packages").select("*").order("price", { ascending: true });
  if (error || !data) {
    console.error("Failed to fetch packages", error);
    return [];
  }
  return data.map(mapPackage);
}

export async function fetchLandingStats() {
  const supabase = createSupabaseServerClient();
  const [companies, debates, packages] = await Promise.all([
    supabase.from("companies").select("id", { count: "exact", head: true }),
    supabase.from("debates").select("id", { count: "exact", head: true }),
    supabase.from("packages").select("id", { count: "exact", head: true })
  ]);

  return {
    companyCount: companies.count ?? 0,
    debateCount: debates.count ?? 0,
    packageCount: packages.count ?? 0
  };
}

export async function fetchCompanyBySlug(slug: string | undefined | null) {
  if (!slug) {
    return null;
  }
  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from("companies")
    .select("*, packages(*)")
    .eq("slug", slug)
    .limit(1)
    .maybeSingle();

  if (error || !data) {
    console.error("Failed to fetch company by slug", error);
    return null;
  }

  return mapCompany(data as CompanyRow & { package?: PackageRow });
}

export async function fetchCompanies() {
  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase.from("companies").select("*, packages(*)").order("name");
  if (error || !data) {
    console.error("Failed to fetch companies list", error);
    return [];
  }
  return (data as CompanyRow[]).map(mapCompany);
}

export async function fetchDebates() {
  const supabase = createSupabaseServerClient();
  const [{ data: debates, error }, { data: signups }] = await Promise.all([
    supabase.from("debates").select("*").order("start_time"),
    supabase.from("debate_signups").select("debate_id")
  ]);

  if (error || !debates) {
    console.error("Failed to fetch debates", error);
    return [];
  }

  const signupCount = new Map<string, number>();
  signups?.forEach((row) => {
    signupCount.set(row.debate_id, (signupCount.get(row.debate_id) ?? 0) + 1);
  });

  return debates.map((row) => {
    const mapped = mapDebate(row);
    const takenSpots = signupCount.get(row.id) ?? 0;
    return { ...mapped, takenSpots };
  });
}

export async function fetchCompanyDebateSignupCount(companyId: string) {
  const supabase = createSupabaseServerClient();
  const { count } = await supabase.from("debate_signups").select("id", { count: "exact", head: true }).eq("company_id", companyId);
  return count ?? 0;
}

function mapPackage(row: PackageRow): Package {
  return {
    id: row.id,
    name: row.name,
    tier: row.tier,
    price: row.price,
    maxStaff: row.max_staff,
    boothSize: row.booth_size,
    tablesIncluded: row.tables_included,
    highTables: row.high_tables,
    includesSpeedInterview: row.includes_speed_interview,
    includesDinner: row.includes_dinner,
    debateReserved: row.debate_reserved
  };
}

function mapCompany(row: CompanyRow): Company & { package?: Package } {
  return {
    id: row.id,
    name: row.name,
    packageId: row.package_id,
    logoUrl: row.logo_url,
    contractSignedAt: row.contract_signed_at,
    tablesRequested: row.tables_requested,
    standingTablesRequested: row.standing_tables_requested,
    staffCount: row.staff_count,
    status: row.status as Company["status"],
    slug: row.slug,
    package: row.package ? mapPackage(row.package) : undefined
  };
}

function mapDebate(row: DebateRow): Debate {
  return {
    id: row.id,
    title: row.title,
    capacity: row.capacity,
    description: row.description,
    startTime: row.start_time
  };
}
