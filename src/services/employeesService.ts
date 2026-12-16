/**
 * Employees data access. Supabase is the source of truth when configured
 * and reachable; seed data is the offline/demo fallback. Every method
 * reads from the same source so ids never mismatch between screens.
 */
import { wait } from "./config";
import { supabase } from "./supabaseClient";
import { DEMO_ACCOUNT_EMAILS, SEED_EMPLOYEES } from "./seed/people";
import type { Employee } from "./types";

export interface EmployeesService {
  /** The manager's direct reports (everyone with the employee role). */
  listTeam(): Promise<Employee[]>;
  /** Anyone by id — manager or employee. `null` when not found. */
  getById(id: string): Promise<Employee | null>;
  /** Used by the demo sign-in. Case-insensitive. */
  findByEmail(email: string): Promise<Employee | null>;
  /** The accounts shown as one-click demo sign-ins. */
  listDemoAccounts(): Promise<Employee[]>;
}

async function fromDb(): Promise<Employee[] | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.from("employees").select("*");
  if (error || !data?.length) return null;
  return data.map((r) => ({
    id: r.id as string,
    name: r.name as string,
    email: r.email as string,
    title: r.title as string,
    department: r.department as Employee["department"],
    role: r.role as Employee["role"],
    managerId: (r.manager_id as string | null) ?? null,
    joinedOn: r.joined_on as string,
  }));
}
async function loadAll(): Promise<Employee[]> {
  const db = await fromDb().catch(() => null);
  if (db) return db;
  await wait();
  return SEED_EMPLOYEES;
}

export const employeesService: EmployeesService = {
  async listTeam() {
    return (await loadAll()).filter((e) => e.role === "employee");
  },
  async getById(id) {
    return (await loadAll()).find((e) => e.id === id) ?? null;
  },
  async findByEmail(email) {
    const needle = email.trim().toLowerCase();
    return (await loadAll()).find((e) => e.email.toLowerCase() === needle) ?? null;
  },
  async listDemoAccounts() {
    const all = await loadAll();
    return DEMO_ACCOUNT_EMAILS.flatMap((email) => {
      const match = all.find((e) => e.email === email);
      return match ? [match] : [];
    });
  },
};
