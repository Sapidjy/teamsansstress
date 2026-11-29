import { createClient } from "@supabase/supabase-js";

const BUCKET = "team-photos";
const MAX_BYTES = 3 * 1024 * 1024;

const TYPES = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" } as const;

function client() {
  return createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false },
  });
}

export function photoUrl(path: string | null | undefined) {
  return path
    ? `${process.env.SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${path}`
    : null;
}

// Verifye vrè kontni fichye a (pa sèlman ekstansyon an)
function sniff(buf: Buffer): keyof typeof TYPES | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpg";
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP") return "webp";
  return null;
}

export async function uploadPhoto(file: File): Promise<string> {
  if (file.size > MAX_BYTES) throw new Error("TOO_BIG");

  const buf = Buffer.from(await file.arrayBuffer());
  const ext = sniff(buf);
  if (!ext) throw new Error("BAD_TYPE");

  const path = `${crypto.randomUUID()}.${ext}`;
  const { error } = await client().storage.from(BUCKET).upload(path, buf, {
    contentType: TYPES[ext],
    upsert: false,
  });
  if (error) {
    console.error(error);
    throw new Error("UPLOAD_FAILED");
  }
  return path;
}

export async function removePhoto(path: string) {
  try {
    await client().storage.from(BUCKET).remove([path]);
  } catch (e) {
    console.error(e);
  }
}