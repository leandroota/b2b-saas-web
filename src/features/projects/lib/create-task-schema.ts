import { z } from "zod";
import { taskPrioritySchema, taskStatusSchema } from "./task-schema";

export const createTaskSchema = z.object({
    title: z.string().trim().min(1, "O título é obrigatório").max(100, "Use no máximo 100 caracteres"),
    description: z.string().max(500, "Use no máximo 500 caracteres").optional(),
    status: taskStatusSchema,
    priority: taskPrioritySchema,
    assigneeId: z.string().optional(),
    label: z.string().trim().max(24, "Use no máximo 24 caracteres").optional(),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
