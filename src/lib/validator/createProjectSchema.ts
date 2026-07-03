import { z } from "zod";

export const createProjectSchema = z.object({
  title: z.string().min(3).max(120),

  description: z.string().max(2000).optional(),

  priority: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]),

  startDate: z.string().optional(),

  endDate: z.string().optional(),

  tags: z.array(z.string()).optional(),

  departmentId: z.string().optional().nullable(),

  teamIds: z.array(z.string()).optional(),

  memberIds: z.array(z.string()).optional(),

  ownerId: z.string().optional(),
});
