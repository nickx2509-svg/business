import { z } from "zod";

export const createTeamSchema = z.object({
  name: z.string().min(3, "Team name must be at least 3 characters"),
  description: z.string().optional(),
});

export const addTeamMemberSchema = z.object({
  userId: z.string(),

  jobTitle: z.string().trim().min(2, "Job title is required").max(100),
});
