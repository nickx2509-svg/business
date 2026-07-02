import { z } from "zod";
export const createTaskSchema = z.object({
  title: z.string().min(2).max(200),
  description: z.string().max(2000).optional(),
  assignedToUserId: z.string().optional(),
  assignedToTeamId: z.string().optional().nullable(),
  deadline: z.string().optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).optional(),
  proofRequired: z.boolean().optional(),
  projectId: z.string().optional().nullable(), // <-- FIX
  expectedMinutes: z.number().optional(),
  taskType: z.enum(["PERSONAL", "TEAM", "PROJECT"]),
});
