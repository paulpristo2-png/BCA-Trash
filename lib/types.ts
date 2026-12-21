export type Subject = { id: string; name: string; position: number; };
export type Resource = {
  id: string; subject_id: string; category: string; title: string; description: string | null;
  file_path: string; file_name: string; mime_type: string; size_bytes: number; created_at: string;
};
