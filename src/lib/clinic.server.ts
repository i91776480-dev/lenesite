import { supabaseAdmin } from "@/integrations/supabase/client.server";

export function checkPassword(pw: string) {
  const expected = process.env["ADMIN_PASSWORD"] ?? "Lene2026";
  if (pw !== expected) throw new Error("Senha incorreta");
}

const STORAGE = "storage:";

export async function resolveImage(url: string | null): Promise<string | null> {
  if (!url || !url.startsWith(STORAGE)) return url;
  const { data } = await supabaseAdmin.storage
    .from("gallery")
    .createSignedUrl(url.slice(STORAGE.length), 60 * 60 * 24 * 7);
  return data?.signedUrl ?? null;
}

export async function uploadImage(base64: string, contentType: string, ext: string) {
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  const path = `${crypto.randomUUID()}.${ext}`;
  const { error } = await supabaseAdmin.storage
    .from("gallery")
    .upload(path, bytes, { contentType });
  if (error) throw new Error("Falha ao enviar imagem");
  return STORAGE + path;
}

export async function loadPublic() {
  const [a, s, w, g] = await Promise.all([
    supabaseAdmin.from("attendants").select("id,name,photo_url,slot_minutes").order("sort"),
    supabaseAdmin.from("services").select("id,name,price,category").order("sort"),
    supabaseAdmin.from("working_hours").select("id,attendant_id,weekday,start_time,end_time").order("weekday"),
    supabaseAdmin.from("gallery").select("id,image_url,caption").order("sort"),
  ]);
  const attendants = await Promise.all(
    (a.data ?? []).map(async (x) => ({ ...x, photo_url: await resolveImage(x.photo_url) })),
  );
  const gallery = await Promise.all(
    (g.data ?? []).map(async (x) => ({ ...x, image_url: (await resolveImage(x.image_url)) ?? "" })),
  );
  return {
    attendants,
    services: (s.data ?? []).map((x) => ({ ...x, price: Number(x.price) })),
    hours: w.data ?? [],
    gallery,
  };
}
