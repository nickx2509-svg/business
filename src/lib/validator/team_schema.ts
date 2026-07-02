import { z } from "zod";
export const createTeamSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),

  departmentId: z.string().optional(),

  memberIds: z.array(z.string()).optional(),
});
export const addTeamMemberSchema = z.object({
  userId: z.string(),

  jobTitle: z.string().trim().min(2, "Job title is required").max(100),
});
