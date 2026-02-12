import { z } from "zod";
export const createTaskSchema = z.object({
  title: z.string().min(2).max(200),
  description: z.string().max(2000).optional(),
  assignedToUserId: z.string().optional(),
  deadline: z.string().datetime().optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).optional(),
  proofRequired: z.boolean().optional(),
  projectId: z.string().optional(),
  expectedMinutes: z.number().optional(),
});
