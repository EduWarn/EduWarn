import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const allowedOrigins = new Set(
  (Deno.env.get("ALLOWED_ORIGINS") ?? "https://www.eduwarnnepal.com,https://eduwarnnepal.com")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
);

function responseHeaders(origin: string | null) {
  const headers = new Headers({
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
    "Content-Type": "application/json",
  });

  if (origin && allowedOrigins.has(origin)) {
    headers.set("Access-Control-Allow-Origin", origin);
  }

  return headers;
}

function respond(body: Record<string, unknown>, status: number, headers: Headers) {
  return new Response(JSON.stringify(body), { status, headers });
}

function clean(value: unknown, maxLength: number): string {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

serve(async (req) => {
  const origin = req.headers.get("Origin");
  const headers = responseHeaders(origin);

  if (req.method === "OPTIONS") return new Response("ok", { status: 204, headers });
  if (req.method !== "POST") return respond({ error: "Method not allowed" }, 405, headers);
  if (origin && !allowedOrigins.has(origin)) return respond({ error: "Origin not allowed" }, 403, headers);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");

  if (!supabaseUrl || !anonKey) {
    console.error("Supabase URL or anonymous key is not configured for secure-contact.");
    return respond({ error: "Contact service is temporarily unavailable" }, 500, headers);
  }

  try {
    const body = await req.json();
    const fullName = clean(body?.fullName, 100);
    const email = clean(body?.email, 254).toLowerCase();
    const phone = clean(body?.phone, 30);
    const subject = clean(body?.subject, 200);
    const message = clean(body?.message, 6000);
    const whatsappOptIn = body?.whatsappOptIn === true;

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phonePattern = /^[+0-9() .-]{6,30}$/;

    if (!fullName || !subject || !message || !emailPattern.test(email) || !phonePattern.test(phone)) {
      return respond({ error: "Please check the required contact details and try again" }, 400, headers);
    }

    // The database function validates the submission and writes it under the contact table's INSERT-only RLS policy.
    // This endpoint uses only the public anonymous key, never a service-role key.
    const supabaseClient = createClient(supabaseUrl, anonKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const { data, error } = await supabaseClient.rpc("insert_contact", {
      p_full_name: fullName,
      p_email: email,
      p_phone: phone,
      p_subject: subject,
      p_message: message,
      p_whatsapp_opted_in: whatsappOptIn,
    });

    if (error) {
      console.error("Contact RPC failed:", error.message);
      const status = /too many messages/i.test(error.message) ? 429 : 400;
      return respond({ error: status === 429 ? "Too many messages. Please try again later." : "Could not submit the message. Please check the details and try again." }, status, headers);
    }

    return respond({
      success: true,
      message: "Contact form submitted successfully",
      id: typeof data === "object" && data !== null && "id" in data ? data.id : null,
    }, 200, headers);
  } catch (error) {
    console.error("secure-contact failed:", error);
    return respond({ error: "Unexpected server error" }, 500, headers);
  }
});
