// lib/schemas/video.ts
import * as z from "zod";

export const videoJobSchema = z.object({
  prompt: z.string().min(10, "Give a descriptive motion prompt."),
  durationSec: z.coerce.number().min(3).max(12).default(8),
  withAudio: z.boolean().default(false),
  images: z
    .custom<FileList>()
    .refine((fl) => fl && fl.length > 0, "Upload at least one image")
    .refine((fl) => fl && fl.length <= 30, "Max 30 images"),
});

export type VideoJobInput = z.infer<typeof videoJobSchema>;
