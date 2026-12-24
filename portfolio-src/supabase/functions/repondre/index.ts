// Envoie la réponse par EmailJS. Réservé à l'administrateur ; les clés restent dans les secrets Supabase.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const answer = (status: number, message: string) => new Response(JSON.stringify({ message }), { status, headers: { ...cors, "Content-Type": "application/json" } });
const env = (k: string) => Deno.env.get(k) ?? "";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const sb = createClient(env("SUPABASE_URL"), env("SUPABASE_ANON_KEY"), { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } });
  const { data: admin } = await sb.rpc("is_admin");
  if (!admin) return answer(403, "Accès refusé");
  const { id, reply } = await req.json();
  if (typeof reply !== "string" || reply.trim().length < 2 || reply.length > 5000) return answer(400, "Réponse invalide");
  const { data: m } = await sb.from("contact_messages").select("*").eq("id", id).single();
  if (!m) return answer(404, "Message introuvable");
  const { data: c } = await sb.from("site_private").select("data").eq("id", 1).maybeSingle();
  const owner = c?.data ?? {};
  const res = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      service_id: env("EMAILJS_SERVICE_ID"), template_id: env("EMAILJS_TEMPLATE_ID"),
      user_id: env("EMAILJS_PUBLIC_KEY"), accessToken: env("EMAILJS_PRIVATE_KEY"),
      template_params: { to_name: m.name, to_email: m.email, reply_message: reply.trim(), original_message: m.message, city: owner.city ?? "", phone: owner.phone ?? "", whatsapp: String(owner.whatsapp ?? "").replace(/\D/g, ""), site_url: (env("SITE_URL") || req.headers.get("origin") || "").replace(/\/$/, "") },
    }),
  });
  if (!res.ok) return answer(502, await res.text());
  await sb.from("contact_messages").update({ status: "read" }).eq("id", id);
  return answer(200, "Envoyé");
});
