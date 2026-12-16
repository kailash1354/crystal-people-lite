import type { Department, Employee } from "../types";

const uuid = (n: number) => `10000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

export const MANAGER_ID = uuid(100);

type Row = [name: string, title: string, department: Department, joinedOn: string];

const TEAM: Row[] = [
  ["Arjun Mehta", "Senior Software Engineer", "Engineering", "2022-03-14"],
  ["Kavya Reddy", "Frontend Engineer", "Engineering", "2023-08-01"],
  ["Rohan Deshmukh", "Backend Engineer", "Engineering", "2021-11-08"],
  ["Sneha Iyer", "QA Engineer", "Engineering", "2026-05-18"],
  ["Vikram Rathore", "DevOps Engineer", "Engineering", "2022-09-05"],
  ["Farhan Qureshi", "Software Engineer", "Engineering", "2026-06-15"],
  ["Meera Pillai", "Product Designer", "Design", "2021-06-21"],
  ["Aditya Banerjee", "UX Researcher", "Design", "2023-02-13"],
  ["Tanvi Kulkarni", "Visual Designer", "Design", "2025-10-06"],
  ["Karan Malhotra", "Account Executive", "Sales", "2022-01-17"],
  ["Pooja Agarwal", "Sales Development Representative", "Sales", "2026-06-01"],
  ["Imran Sheikh", "Account Manager", "Sales", "2021-04-12"],
  ["Nandini Rao", "Sales Operations Analyst", "Sales", "2023-11-20"],
  ["Siddharth Joshi", "Account Executive", "Sales", "2025-03-03"],
  ["Lakshmi Venkataraman", "Operations Lead", "Operations", "2020-07-27"],
  ["Harpreet Kaur", "Office and Facilities Coordinator", "Operations", "2022-12-05"],
  ["Manoj Tiwari", "Finance Operations Associate", "Operations", "2024-04-22"],
  ["Divya Menon", "Customer Support Lead", "Operations", "2021-09-13"],
  ["Ritika Chopra", "Talent Partner", "HR", "2023-05-29"],
  ["Joseph Thomas", "HR Generalist", "HR", "2024-08-19"],
];

const emailOf = (name: string) => `${name.toLowerCase().replace(/\s+/g, ".")}@crystalpeople.in`;

export const SEED_MANAGER: Employee = {
  id: MANAGER_ID,
  name: "Ananya Krishnan",
  email: "ananya.krishnan@crystalpeople.in",
  title: "Head of People and Operations",
  department: "HR",
  role: "manager",
  managerId: null,
  joinedOn: "2019-02-04",
};

export const SEED_TEAM: Employee[] = TEAM.map(([name, title, department, joinedOn], i) => ({
  id: uuid(i + 1),
  name,
  email: emailOf(name),
  title,
  department,
  role: "employee",
  managerId: MANAGER_ID,
  joinedOn,
}));

export const SEED_EMPLOYEES: Employee[] = [SEED_MANAGER, ...SEED_TEAM];

/** Accounts offered as one-click sign-ins on the login screen. */
export const DEMO_ACCOUNT_EMAILS = [
  SEED_MANAGER.email,
  emailOf("Arjun Mehta"),
  emailOf("Pooja Agarwal"),
  emailOf("Rohan Deshmukh"),
];
