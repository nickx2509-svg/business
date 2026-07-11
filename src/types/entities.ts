// types/entities.ts

export type Priority = "low" | "medium" | "high" | "critical";

export interface Option {
  id: string;
  label: string;
}

export interface Department {
  id: string;
  name: string;
  description: string;
  headId: string;
  budget: number;
  status: Status;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  ownerId: string;
  departmentId: string;
  teamIds: string[];
  priority: Priority;
  status: Status;
  budget: number;
  startDate: string;
  endDate: string;
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  role: string;
  jobTitle: string;
  departmentId: string;
  teamIds: string[];
  status: Status;
}

export type Status = "active" | "inactive" | "pending" | "archived";

export interface Team {
  id: string;
  name: string;
  description: string;

  // for editing / saving (IDs — used by EditTeamForm)
  managerId: string;
  departmentId: string;
  memberIds: string[];

  // for display (names/counts — used by TeamRow)
  department: string;
  manager: string;
  employees: number;
  projects: number;
  tasks: number;
  completedTasks: number;
  pendingTasks: number;
  productivity: number;
  quality: number;
  workload: number;
  utilization: number;
  focusToday: string;
  createdAt: string;
  updatedAt: string;

  status: string;
}
