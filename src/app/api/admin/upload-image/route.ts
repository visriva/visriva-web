import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/require-admin";
import { createAdminClient } from "@/lib/supabase-admin";

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const MAX_VIDEO_BYTES = 48 * 1024 * 1024;
const IMAGE_EXT = new Set(["jpg", "jpeg", "png", "webp", "gif", "heic", "heif", "avif", "svg"]);
const VIDEO_EXT = new Set(["mp4", "webm", "mov"]);

export async function POST(request: Request) {
  const gate = await requireAdmin();
  if (gate.response) return gate.response;

  const form = await request.formData().catch(() => null);
  const file = form?.get("image");
  const slot = String(form?.get("slot") ?? "asset").replace(/[^a-z0-9_-]/gi, "").slice(0, 48);

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Choose an image file." }, { status: 400 });
  }

  const kind = String(form?.get("kind") ?? "").toLowerCase();
  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const isVideo = VIDEO_EXT.has(ext) || kind === "video";
  if (isVideo) {
    if (!VIDEO_EXT.has(ext)) {
      return NextResponse.json({ error: "Video must be MP4, WebM, or MOV." }, { status: 400 });
    }
    if (file.size > MAX_VIDEO_BYTES) {
      return NextResponse.json({ error: "Video must be under 48 MB." }, { status: 400 });
    }
  } else {
    if (!IMAGE_EXT.has(ext)) {
      return NextResponse.json({ error: "Unsupported image format." }, { status: 400 });
    }
    if (file.size > MAX_IMAGE_BYTES) {
      return NextResponse.json({ error: "Image must be under 8 MB." }, { status: 400 });
    }
  }

  const supabase = createAdminClient();
  if (!supabase) return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });

  const folder = isVideo ? "videos" : "cms";
  const path = `${folder}/${slot}/${Date.now()}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  const videoTypes: Record<string, string> = { mp4: "video/mp4", webm: "video/webm", mov: "video/quicktime" };

  const { error: uploadError } = await supabase.storage.from("qr-screenshots").upload(path, buffer, {
    contentType: file.type || (isVideo ? videoTypes[ext] ?? "video/mp4" : `image/${ext}`),
    upsert: true,
  });
  if (uploadError) return NextResponse.json({ error: uploadError.message }, { status: 400 });

  const { data: publicUrl } = supabase.storage.from("qr-screenshots").getPublicUrl(path);
  return NextResponse.json({ url: publicUrl.publicUrl, path });
}