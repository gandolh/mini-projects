import { z } from "zod";

export const todoSchema = z.object({
  id: z.number().int(),
  title: z.string(),
  completed: z.union([z.literal(0), z.literal(1)]),
  position: z.number().int(),
});
export type Todo = z.infer<typeof todoSchema>;

export const errorSchema = z.object({ error: z.string() });

const TITLE_REQUIRED = "title is required";

export const createTodoBody = z.object(
  { title: z.string({ error: TITLE_REQUIRED }).trim().min(1, TITLE_REQUIRED) },
  { error: TITLE_REQUIRED },
);

const IDS_REQUIRED = "ids must be a non-empty array";
const IDS_INTEGERS = "ids must be a non-empty array of integers";

export const reorderBody = z.object(
  {
    ids: z.array(z.number({ error: IDS_INTEGERS }).int(IDS_INTEGERS), { error: IDS_REQUIRED }).min(1, IDS_REQUIRED),
  },
  { error: IDS_REQUIRED },
);

export const okSchema = z.object({ ok: z.literal(true) });

export const idParams = z.object({ id: z.string() });

export const updateTodoBody = z
  .object({
    title: z.string({ error: "title must be a string" }).trim().optional(),
    completed: z
      .union([z.boolean(), z.literal(0), z.literal(1)], { error: "completed must be a boolean, 0 or 1" })
      .optional(),
  })
  .nullish();
