// lib/dummyData.ts

import { Department, Project, Employee, Team, Option } from "../types/entities";

export let departments: Department[] = [
  {
    id: "d1",
    name: "Engineering",
    description: "Builds and maintains core products.",
    headId: "e1",
    budget: 500000,
    status: "active",
  },
  {
    id: "d2",
    name: "Marketing",
    description: "Handles brand and growth.",
    headId: "e2",
    budget: 200000,
    status: "active",
  },
];

export let employees: Employee[] = [
  {
    id: "e1",
    name: "Aria Fontaine",
    email: "aria@company.com",
    role: "Manager",
    jobTitle: "Engineering Lead",
    departmentId: "d1",
    teamIds: ["t1"],
    status: "active",
  },
  {
    id: "e2",
    name: "Rohan Mehta",
    email: "rohan@company.com",
    role: "Manager",
    jobTitle: "Marketing Lead",
    departmentId: "d2",
    teamIds: ["t2"],
    status: "active",
  },
  {
    id: "e3",
    name: "Sofia Chen",
    email: "sofia@company.com",
    role: "Contributor",
    jobTitle: "Frontend Engineer",
    departmentId: "d1",
    teamIds: ["t1"],
    status: "active",
  },
];

export let teams: Team[] = [
  {
    id: "t1",
    name: "Platform Team",
    description: "Owns internal platform tooling.",
    managerId: "e1",
    departmentId: "d1",
    memberIds: ["e1", "e3"],
    status: "active",
  },
  {
    id: "t2",
    name: "Growth Team",
    description: "Owns acquisition campaigns.",
    managerId: "e2",
    departmentId: "d2",
    memberIds: ["e2"],
    status: "active",
  },
];

export let projects: Project[] = [
  {
    id: "p1",
    title: "Internal Dashboard Revamp",
    description: "Rebuild the internal admin dashboard.",
    ownerId: "e1",
    departmentId: "d1",
    teamIds: ["t1"],
    priority: "high",
    status: "active",
    budget: 80000,
    startDate: "2026-01-10",
    endDate: "2026-06-30",
  },
];

// ---- Options for selects ----
export const departmentOptions: Option[] = departments.map((d) => ({
  id: d.id,
  label: d.name,
}));
export const employeeOptions: Option[] = employees.map((e) => ({
  id: e.id,
  label: e.name,
}));
export const teamOptions: Option[] = teams.map((t) => ({
  id: t.id,
  label: t.name,
}));

// ---- Fake API layer (simulate latency + occasional errors) ----
const FAKE_LATENCY = 700;

function delay<T>(value: T, shouldFail = false): Promise<T> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (shouldFail) reject(new Error("Failed to save. Please try again."));
      else resolve(value);
    }, FAKE_LATENCY);
  });
}

export async function updateDepartment(
  updated: Department,
): Promise<Department> {
  departments = departments.map((d) => (d.id === updated.id ? updated : d));
  return delay(updated);
}

export async function updateProject(updated: Project): Promise<Project> {
  projects = projects.map((p) => (p.id === updated.id ? updated : p));
  return delay(updated);
}

export async function updateEmployee(updated: Employee): Promise<Employee> {
  employees = employees.map((e) => (e.id === updated.id ? updated : e));
  return delay(updated);
}

export async function updateTeam(updated: Team): Promise<Team> {
  teams = teams.map((t) => (t.id === updated.id ? updated : t));
  return delay(updated);
}
