const ADMIN_DOMAIN = "oslostudenthub.no";
const ADMIN_ALLOWLIST = ["stian@oslostudenthub.no", "amruta@oslostudenthub.no", "support@oslostudenthub.no"].map((email) => email.toLowerCase());

export function isAdminEmail(email?: string | null) {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  const hasDomain = normalized.endsWith(`@${ADMIN_DOMAIN}`);
  if (!hasDomain) return false;
  return ADMIN_ALLOWLIST.includes(normalized);
}

export function getAdminAllowlist() {
  return ADMIN_ALLOWLIST;
}

export function getAdminDomain() {
  return ADMIN_DOMAIN;
}
