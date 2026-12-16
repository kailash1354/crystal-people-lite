import type { Role } from "@/services/types";

const MANAGER_ONLY = ["/overview", "/team", "/reviews"];
const EMPLOYEE_ONLY = ["/me"];

const under = (pathname: string, prefix: string) =>
  pathname === prefix || pathname.startsWith(`${prefix}/`);

/** Where each role lands after signing in. */
export function homeFor(role: Role): "/overview" | "/me" {
  return role === "manager" ? "/overview" : "/me";
}

/** Managers see the team pages; employees see only their own. Settings is shared. */
export function canAccess(role: Role, pathname: string): boolean {
  if (MANAGER_ONLY.some((p) => under(pathname, p))) return role === "manager";
  if (EMPLOYEE_ONLY.some((p) => under(pathname, p))) return role === "employee";
  return true;
}
