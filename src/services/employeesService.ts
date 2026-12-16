/**
 * Employees data access — MOCK implementation.
 *
 * To connect Supabase, keep the `EmployeesService` interface and replace the
 * bodies below with queries against the `employees` table, e.g.
 *   const { data } = await supabase.from("employees").select("*").eq("role", "employee");
 * Nothing outside `src/services/` needs to change.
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
  return data.map((r: any) => ({ id: r.id, name: r.name, email: r.email, title: r.title, department: r.department, role: r.role, managerId: r.manager_id, joinedOn: r.joined_on }));
}
export const employeesService: EmployeesService = {
  async listTeam() {
    const db = await fromDb().catch(() => null);
    if (db) return db.filter((e) => e.role === "employee");
    await wait();
    return SEED_EMPLOYEES.filter((e) => e.role === "employee");
  },
  async getById(id) {
    await wait();
    return SEED_EMPLOYEES.find((e) => e.id === id) ?? null;
  },
  async findByEmail(email) {
    await wait();
    const needle = email.trim().toLowerCase();
    return SEED_EMPLOYEES.find((e) => e.email === needle) ?? null;
  },
  async listDemoAccounts() {
    await wait(0);
    return DEMO_ACCOUNT_EMAILS.flatMap((email) => {
      const match = SEED_EMPLOYEES.find((e) => e.email === email);
      return match ? [match] : [];
    });
  },
};
