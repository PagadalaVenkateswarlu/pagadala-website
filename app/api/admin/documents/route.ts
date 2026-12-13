import { randomUUID } from "node:crypto";
import { getAdminClient, jsonError } from "@/lib/admin";
import { documentMetadataSchema } from "@/lib/schemas";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const allowedTypes = new Map([
  ["application/pdf", ".pdf"],
  ["text/markdown", ".md"],
  ["text/plain", ".md"],
]);

export async function POST(request: Request) {
  const { supabase, user, isAdmin } = await getAdminClient();
  if (!user) return jsonError("Authentication required.", 401);
  if (!isAdmin) return jsonError("Admin access required.", 403);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return jsonError("Upload must use multipart form data.", 400);
  }
  const file = form.get("file");
  if (!(file instanceof File)) return jsonError("Choose a PDF or Markdown file.", 400);
  if (file.size < 1 || file.size > MAX_FILE_SIZE) return jsonError("File must be no larger than 10 MB.", 400);

  const extension = file.name.toLowerCase().slice(file.name.lastIndexOf("."));
  const expectedExtension = allowedTypes.get(file.type);
  if (!expectedExtension || extension !== expectedExtension) {
    return jsonError("Only matching PDF and Markdown files are accepted.", 400);
  }
  const fileContents = await file.arrayBuffer();
  if (file.type === "application/pdf") {
    const header = new TextDecoder().decode(fileContents.slice(0, 1024));
    if (!header.includes("%PDF-")) return jsonError("The selected file is not a valid PDF document.", 400);
  } else {
    try {
      const text = new TextDecoder("utf-8", { fatal: true }).decode(fileContents);
      if (text.includes("\0")) return jsonError("Markdown documents must be valid UTF-8 text.", 400);
    } catch {
      return jsonError("Markdown documents must be valid UTF-8 text.", 400);
    }
  }
  const title = form.get("title");
  const description = form.get("description");
  if (typeof title !== "string" || typeof description !== "string") {
    return jsonError("Document title and description are required.", 400);
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-").slice(-180);
  const storagePath = `${randomUUID()}-${safeName}`;
  const mimeType = file.type === "text/plain" ? "text/markdown" : file.type;
  const metadata = documentMetadataSchema.safeParse({
    title,
    description,
    file_name: file.name,
    storage_path: storagePath,
    mime_type: mimeType,
    size_bytes: file.size,
  });
  if (!metadata.success) return jsonError("Document metadata is invalid.", 400);

  const { error: uploadError } = await supabase.storage
    .from("documents")
    .upload(storagePath, file, { contentType: mimeType, upsert: false });
  if (uploadError) return jsonError(`Upload failed: ${uploadError.message}`, 400);

  const { data, error } = await supabase.from("documents").insert(metadata.data).select().single();
  if (error) {
    const { error: cleanupError } = await supabase.storage.from("documents").remove([storagePath]);
    if (cleanupError) {
      console.error("Document metadata failed and uploaded object cleanup failed:", cleanupError.message);
    }
    return jsonError("The file uploaded but its document record could not be saved.", 500);
  }
  return Response.json(data, { status: 201 });
}

export async function DELETE(request: Request) {
  const { supabase, user, isAdmin } = await getAdminClient();
  if (!user) return jsonError("Authentication required.", 401);
  if (!isAdmin) return jsonError("Admin access required.", 403);
  const body: unknown = await request.json().catch(() => null);
  const parsed = body && typeof body === "object" && "id" in body && typeof body.id === "string"
    ? body.id
    : null;
  if (!parsed) return jsonError("Document ID is required.", 400);
  const { data: document, error: readError } = await supabase
    .from("documents")
    .select("storage_path")
    .eq("id", parsed)
    .single();
  if (readError || !document) return jsonError("Document not found.", 404);
  const { error: removeError } = await supabase.storage.from("documents").remove([document.storage_path]);
  if (removeError) return jsonError(`Document file could not be removed: ${removeError.message}`, 400);
  const { error } = await supabase.from("documents").delete().eq("id", parsed);
  if (error) return jsonError(error.message, 400);
  return Response.json({ ok: true });
}
