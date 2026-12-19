// Milex — staff accounts (create / delete). Only a signed-in manager can call it.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (d: unknown, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ success: false, error: "Method not allowed" }, 405);
  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const service = Deno.env.get("SUPABASE_SECRET_KEY") || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const admin = createClient(url, service, { auth: { persistSession: false } });

    // who is calling?
    const jwt = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    const { data: caller } = await admin.auth.getUser(jwt);
    if (!caller?.user) return json({ success: false, error: "Not signed in" }, 401);
    const { data: me } = await admin.from("staff").select("role").eq("user_id", caller.user.id).maybeSingle();
    if (me?.role !== "manager") return json({ success: false, error: "Managers only" }, 403);

    const body = await req.json();

    if (body.action === "create") {
      const email = String(body.email || "").trim().toLowerCase();
      const password = String(body.password || "");
      const name = String(body.name || "").trim().slice(0, 80);
      const role = String(body.role || "");
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ success: false, error: "Invalid email" }, 400);
      if (password.length < 6) return json({ success: false, error: "Password must be at least 6 characters" }, 400);
      if (!["manager", "cashier", "kitchen"].includes(role)) return json({ success: false, error: "Invalid role" }, 400);

      const created = await admin.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { name } });
      if (created.error) return json({ success: false, error: created.error.message }, 400);
      const ins = await admin.from("staff").insert({ user_id: created.data.user.id, email, name, role });
      if (ins.error) {
        await admin.auth.admin.deleteUser(created.data.user.id);
        return json({ success: false, error: ins.error.message }, 400);
      }
      return json({ success: true, user_id: created.data.user.id });
    }

    if (body.action === "reset_password") {
      const id = String(body.user_id || "");
      const password = String(body.password || "");
      if (!id) return json({ success: false, error: "Invalid user" }, 400);
      if (password.length < 6) return json({ success: false, error: "Password must be at least 6 characters" }, 400);
      const { data: target } = await admin.from("staff").select("user_id").eq("user_id", id).maybeSingle();
      if (!target) return json({ success: false, error: "Not a staff account" }, 404);
      const up = await admin.auth.admin.updateUserById(id, { password });
      if (up.error) return json({ success: false, error: up.error.message }, 400);
      return json({ success: true });
    }

    if (body.action === "delete") {
      const id = String(body.user_id || "");
      if (!id || id === caller.user.id) return json({ success: false, error: "Invalid user" }, 400);
      await admin.from("staff").delete().eq("user_id", id);
      const del = await admin.auth.admin.deleteUser(id);
      if (del.error) return json({ success: false, error: del.error.message }, 400);
      return json({ success: true });
    }

    return json({ success: false, error: "Unknown action" }, 400);
  } catch (e) {
    return json({ success: false, error: e instanceof Error ? e.message : String(e) }, 500);
  }
});
