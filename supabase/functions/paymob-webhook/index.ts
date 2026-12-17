// Milex — Paymob transaction callback. Verifies the HMAC, checks the amount
// against every order in the payment, then marks them paid (or failed).
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (d: unknown, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const str = (v: unknown) => (v === null || v === undefined ? "" : String(v));

async function hmacSHA512(value: string, secret: string) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-512" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(value));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
const hmacString = (o: any) => [o.amount_cents, o.created_at, o.currency, o.error_occured, o.has_parent_transaction, o.id, o.integration_id,
  o.is_3d_secure, o.is_auth, o.is_capture, o.is_refunded, o.is_standalone_payment, o.is_voided, o.order?.id, o.owner, o.pending,
  o.source_data?.pan, o.source_data?.sub_type, o.source_data?.type, o.success].map(str).join("");

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const body = await req.json();
    const secret = Deno.env.get("HMAC");
    if (!secret) throw new Error("HMAC secret is missing");
    const obj = body.obj || body;
    const u = new URL(req.url);
    const received = str(body.hmac || obj.hmac || u.searchParams.get("hmac") || req.headers.get("hmac") || "").toLowerCase();
    if (!received) return json({ success: false, error: "HMAC is missing" }, 401);
    if (!safeEqual(received, (await hmacSHA512(hmacString(obj), secret)).toLowerCase())) return json({ success: false, error: "Invalid HMAC" }, 401);

    const success = obj.success === true || obj.success === "true";
    const pending = obj.pending === true || obj.pending === "true";
    const reference = str(obj.order?.merchant_order_id ?? obj.merchant_order_id ?? obj.order?.special_reference ?? obj.special_reference);
    if (!reference) return json({ success: false, error: "merchant_order_id not found" }, 400);
    if (obj.currency && String(obj.currency).toUpperCase() !== "EGP") return json({ success: false, error: "Currency mismatch" }, 400);

    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, (Deno.env.get("SUPABASE_SECRET_KEY") || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"))!);
    const { data: orders, error } = await supabase.from("orders").select("id,total,payment_status").eq("payment_reference", reference);
    if (error) throw error;
    if (!orders?.length) return json({ success: false, error: "Order not found", reference }, 404);

    const expected = Math.round(orders.reduce((a, o) => a + Number(o.total), 0) * 100);
    const amount = obj.amount_cents ?? obj.amount;
    if (amount !== undefined && Number(amount) !== expected) {
      console.error("AMOUNT MISMATCH", expected, amount);
      return json({ success: false, error: "Amount mismatch" }, 400);
    }
    const walletId = Deno.env.get("WALLET_INTEGRATION_ID");
    const method = walletId && String(obj.integration_id) === String(walletId) ? "wallet" : "card";
    const ids = orders.map((o) => o.id);

    if (success && !pending) {
      const r = await supabase.from("orders").update({ payment_status: "paid", payment_method: method, paid_at: new Date().toISOString() }).in("id", ids);
      if (r.error) throw r.error;
      return json({ success: true, payment: "paid", orders: ids });
    }
    if (!success && !pending) {
      const r = await supabase.from("orders").update({ payment_status: "failed" }).in("id", ids).neq("payment_status", "paid");
      if (r.error) throw r.error;
      return json({ success: true, payment: "failed", orders: ids });
    }
    return json({ success: true, payment: "pending", orders: ids });
  } catch (e) {
    console.error("WEBHOOK ERROR", e);
    return json({ success: false, error: e instanceof Error ? e.message : "Unknown error" }, 500);
  }
});
