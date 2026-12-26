import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const allowedOrigins = new Set(
  (Deno.env.get("ALLOWED_ORIGINS") ?? "https://www.eduwarnnepal.com,https://eduwarnnepal.com")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean),
);

function headersFor(origin: string | null) {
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

serve(async (req) => {
  const origin = req.headers.get("Origin");
  const headers = headersFor(origin);

  if (req.method === "OPTIONS") return new Response("ok", { status: 204, headers });
  if (req.method !== "POST") return respond({ error: "Method not allowed" }, 405, headers);
  if (origin && !allowedOrigins.has(origin)) return respond({ error: "Origin not allowed" }, 403, headers);

  const authorization = req.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer ")) {
    return respond({ error: "Authentication required" }, 401, headers);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceRoleKey) {
    console.error("Supabase Edge Function secrets are not configured.");
    return respond({ error: "Service temporarily unavailable" }, 500, headers);
  }

  try {
    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const token = authorization.slice("Bearer ".length);
    const { data: userData, error: authError } = await supabaseAdmin.auth.getUser(token);
    if (authError || !userData.user) return respond({ error: "Invalid session" }, 401, headers);

    const { data: caller, error: roleError } = await supabaseAdmin
      .from("admins")
      .select("role")
      .eq("id", userData.user.id)
      .maybeSingle();

    if (roleError) {
      console.error("Admin role lookup failed:", roleError.message);
      return respond({ error: "Could not verify permissions" }, 500, headers);
    }
    if (caller?.role !== "super_admin") {
      return respond({ error: "Super administrator access required" }, 403, headers);
    }

    const body = await req.json().catch(() => null);
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email) || email.length > 254) {
      return respond({ error: "Enter a valid email address" }, 400, headers);
    }

    // Admin API does not provide a direct email filter; inspect bounded pages.
    // Only a super administrator can invoke this narrow lookup.
    const pageSize = 1000;
    const maxPages = 20;
    for (let page = 1; page <= maxPages; page += 1) {
      const { data, error } = await supabaseAdmin.auth.admin.listUsers({
        page,
        perPage: pageSize,
      });
      if (error) {
        console.error("User lookup failed:", error.message);
        return respond({ error: "Could not look up that account" }, 500, headers);
      }

      const match = data.users.find((candidate) => candidate.email?.toLowerCase() === email);
      if (match) return respond({ id: match.id }, 200, headers);
      if (data.users.length < pageSize) break;
    }

    return respond({ error: "No existing account was found for that email" }, 404, headers);
  } catch (error) {
    console.error("get-user-by-email failed:", error);
    return respond({ error: "Unexpected server error" }, 500, headers);
  }
});
