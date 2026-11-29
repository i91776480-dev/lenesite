import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { checkPassword, loadPublic, uploadImage } from "./clinic.server";

export const getPublicData = createServerFn({ method: "GET" }).handler(() => loadPublic());

export const getBookedTimes = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ attendantId: z.guid(), date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }).parse(d))
  .handler(async ({ data }) => {
    const { data: rows } = await supabaseAdmin
      .from("appointments").select("time").eq("attendant_id", data.attendantId).eq("date", data.date);
    return (rows ?? []).map((r) => r.time);
  });

export const createAppointment = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({
      attendantId: z.guid(),
      serviceId: z.guid(),
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      time: z.string().regex(/^\d{2}:\d{2}$/),
      name: z.string().trim().min(2).max(100),
      whatsapp: z.string().trim().regex(/^[\d\s()+-]{10,20}$/),
    }).parse(d))
  .handler(async ({ data }) => {
    const { data: svc } = await supabaseAdmin.from("services").select("name,price").eq("id", data.serviceId).single();
    if (!svc) return { ok: false as const, error: "Serviço não encontrado" };
    const { error } = await supabaseAdmin.from("appointments").insert({
      attendant_id: data.attendantId, service_name: svc.name, service_price: svc.price,
      date: data.date, time: data.time, client_name: data.name, client_whatsapp: data.whatsapp,
    });
    if (error) return { ok: false as const, error: "Esse horário acabou de ser reservado. Escolha outro." };
    return { ok: true as const };
  });

const pw = z.object({ password: z.string() });

export const adminLogin = createServerFn({ method: "POST" })
  .inputValidator((d) => pw.parse(d))
  .handler(async ({ data }) => {
    try { checkPassword(data.password); return { ok: true }; } catch { return { ok: false }; }
  });

export const getAdminData = createServerFn({ method: "POST" })
  .inputValidator((d) => pw.parse(d))
  .handler(async ({ data }) => {
    checkPassword(data.password);
    const pub = await loadPublic();
    const { data: appts } = await supabaseAdmin
      .from("appointments").select("*").order("date", { ascending: false }).order("time").limit(500);
    return { ...pub, appointments: appts ?? [] };
  });

const action = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("saveService"), id: z.guid().optional(), name: z.string().trim().min(1).max(200), price: z.number().min(0), category: z.enum(["avulso", "combo"]) }),
  z.object({ kind: z.literal("deleteService"), id: z.guid() }),
  z.object({ kind: z.literal("saveAttendant"), id: z.guid().optional(), name: z.string().trim().min(1).max(100), slot_minutes: z.number().int().min(10).max(480), photo: z.object({ base64: z.string(), contentType: z.string(), ext: z.string().max(5) }).optional() }),
  z.object({ kind: z.literal("deleteAttendant"), id: z.guid() }),
  z.object({ kind: z.literal("addHour"), attendant_id: z.guid(), weekday: z.number().int().min(0).max(6), start_time: z.string().regex(/^\d{2}:\d{2}$/), end_time: z.string().regex(/^\d{2}:\d{2}$/) }),
  z.object({ kind: z.literal("deleteHour"), id: z.guid() }),
  z.object({ kind: z.literal("addPhoto"), caption: z.string().max(200).optional(), photo: z.object({ base64: z.string(), contentType: z.string(), ext: z.string().max(5) }) }),
  z.object({ kind: z.literal("deletePhoto"), id: z.guid() }),
  z.object({ kind: z.literal("deleteAppointment"), id: z.guid() }),
]);

export const adminAction = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ password: z.string(), action }).parse(d))
  .handler(async ({ data }) => {
    checkPassword(data.password);
    const a = data.action;
    const db = supabaseAdmin;
    switch (a.kind) {
      case "saveService": {
        const row = { name: a.name, price: a.price, category: a.category };
        if (a.id) await db.from("services").update(row).eq("id", a.id);
        else await db.from("services").insert({ ...row, sort: 999 });
        break;
      }
      case "deleteService": await db.from("services").delete().eq("id", a.id); break;
      case "saveAttendant": {
        const photo_url = a.photo ? await uploadImage(a.photo.base64, a.photo.contentType, a.photo.ext) : undefined;
        const row = { name: a.name, slot_minutes: a.slot_minutes, ...(photo_url ? { photo_url } : {}) };
        if (a.id) await db.from("attendants").update(row).eq("id", a.id);
        else await db.from("attendants").insert({ ...row, sort: 99 });
        break;
      }
      case "deleteAttendant": await db.from("attendants").delete().eq("id", a.id); break;
      case "addHour": {
        const { kind: _k, ...row } = a;
        await db.from("working_hours").insert(row);
        break;
      }
      case "deleteHour": await db.from("working_hours").delete().eq("id", a.id); break;
      case "addPhoto": {
        const image_url = await uploadImage(a.photo.base64, a.photo.contentType, a.photo.ext);
        await db.from("gallery").insert({ image_url, caption: a.caption ?? null, sort: 999 });
        break;
      }
      case "deletePhoto": await db.from("gallery").delete().eq("id", a.id); break;
      case "deleteAppointment": await db.from("appointments").delete().eq("id", a.id); break;
    }
    return { ok: true };
  });
export type AdminAction = z.infer<typeof action>;
