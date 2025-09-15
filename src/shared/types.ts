import z from "zod";
//Code Start
// Tenant types
export const TenantSchema = z.object({
  id: z.number(),
  name: z.string(),
  slug: z.string(),
  plan: z.enum(['free', 'pro']),
  created_at: z.string(),
  updated_at: z.string(),
});

export type Tenant = z.infer<typeof TenantSchema>;

// User types
export const UserSchema = z.object({
  id: z.number(),
  mocha_user_id: z.string(),
  tenant_id: z.number(),
  email: z.string(),
  role: z.enum(['admin', 'member']),
  created_at: z.string(),
  updated_at: z.string(),
});

export type User = z.infer<typeof UserSchema>;

// Note types
export const NoteSchema = z.object({
  id: z.number(),
  tenant_id: z.number(),
  user_id: z.number(),
  title: z.string(),
  content: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type Note = z.infer<typeof NoteSchema>;

// API request/response types
export const CreateNoteSchema = z.object({
  title: z.string().min(1, "Title is required"),
  content: z.string().optional(),
});

export type CreateNoteRequest = z.infer<typeof CreateNoteSchema>;

export const UpdateNoteSchema = z.object({
  title: z.string().min(1, "Title is required").optional(),
  content: z.string().optional(),
});

export type UpdateNoteRequest = z.infer<typeof UpdateNoteSchema>;

// API response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface NotesResponse {
  notes: Note[];
  count: number;
  limit?: number;
}
