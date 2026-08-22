import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const uploadAttachmentFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: FormData) => d)
  .handler(async ({ context, data }): Promise<{ url: string }> => {
    const { supabase, userId } = context;

    // Parse the FormData from data
    const formData = data;
    const file = formData.get("file") as File;
    const ext = formData.get("ext") as string;

    if (!file) {
      throw new Error("No file provided");
    }

    const fileName = `${userId}/${Date.now()}-${Math.random().toString(36).substring(7)}.${ext || "bin"}`;

    const { data: uploadData, error } = await supabase.storage
      .from("attachments")
      .upload(fileName, file);

    if (error) {
      throw new Error(`Upload failed: ${error.message}`);
    }

    const { data: publicUrlData } = supabase.storage
      .from("attachments")
      .getPublicUrl(uploadData.path);

    return { url: publicUrlData.publicUrl };
  });
