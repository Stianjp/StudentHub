export type PackageTier = "silver" | "gold" | "gold_dinner" | "platinum";

export type CompanyStatus = "draft" | "active" | "awaiting_contract" | "completed";

export interface Package {
  id: string;
  name: string;
  tier: PackageTier;
  price: number;
  maxStaff: number;
  boothSize: string;
  tablesIncluded: number;
  highTables: number;
  includesSpeedInterview: boolean;
  includesDinner: boolean;
  debateReserved: boolean;
}

export interface Company {
  id: string;
  name: string;
  packageId: string;
  logoUrl: string | null;
  contractSignedAt: string | null;
  tablesRequested: number;
  standingTablesRequested: number;
  staffCount: number;
  status: CompanyStatus;
  slug: string;
  package?: Package;
}

export interface Debate {
  id: string;
  title: string;
  capacity: number;
  description: string;
  startTime: string;
  takenSpots?: number;
}

export interface DebateSignup {
  id: string;
  debateId: string;
  companyId: string;
  createdAt: string;
}
