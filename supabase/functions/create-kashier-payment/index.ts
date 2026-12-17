// Milex — start a Paymob card / wallet payment for the guest's unpaid orders.
// The guest sends the secret order tokens stored on their phone; the amount
// is always calculated here from the database, never trusted from the browser.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (d: unknown, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function paymob(path: string, body: unknown) {
  const r = await fetch(`https://accept.paymob.com/api/${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const text = await r.text();
  let data: any; try { data = JSON.parse(text); } catch { data = { raw: text }; }
  if (!r.ok) throw new Error(`Paymob ${path} failed (${r.status})`);
  return data;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ success: false, error: "Method not allowed" }, 405);
  try {
    const body = await req.json();
    const method = body.payment_method || "card";
    if (!["card", "wallet"].includes(method)) return json({ success: false, error: "payment_method must be card or wallet" }, 400);

    const tokens: string[] = Array.isArray(body.tokens) ? body.tokens.filter((x: unknown) => typeof x === "string" && UUID.test(x)).slice(0, 50) : [];
    if (!tokens.length) return json({ success: false, error: "tokens are required" }, 400);

    let wallet = "";
    if (method === "wallet") {
      wallet = String(body.wallet_number || "").replace(/\D/g, "");
      if (!/^01\d{9}$/.test(wallet)) return json({ success: false, error: "Invalid Egyptian wallet number" }, 400);
    }

    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, (Deno.env.get("SUPABASE_SECRET_KEY") || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"))!);
    const apiKey = Deno.env.get("API Key"), integrationId = Deno.env.get("INTEGRATION_ID"), iframeId = Deno.env.get("IFRAME_ID");
    const walletIntegrationId = Deno.env.get("WALLET_INTEGRATION_ID");
    if (!apiKey || !integrationId || !iframeId) throw new Error("Paymob secrets are missing");
    if (method === "wallet" && !walletIntegrationId) throw new Error("WALLET_INTEGRATION_ID secret is missing");

    const since = new Date(Date.now() - 24 * 3600e3).toISOString();
    const { data: orders, error } = await supabase.from("orders").select("id,total,status,payment_status")
      .in("customer_token", tokens).gte("created_at", since).neq("status", "cancelled").neq("payment_status", "paid");
    if (error) throw error;
    if (!orders?.length) return json({ success: false, error: "Nothing to pay" }, 404);

    const amountCents = Math.round(orders.reduce((a, o) => a + Number(o.total), 0) * 100);
    if (amountCents <= 0) return json({ success: false, error: "Invalid amount" }, 400);
    const reference = `MX-${orders.map((o) => o.id).join("-").slice(0, 60)}-${Date.now()}`;

    const auth = await paymob("auth/tokens", { api_key: apiKey });
    const pOrder = await paymob("ecommerce/orders", { auth_token: auth.token, delivery_needed: false, amount_cents: amountCents, currency: "EGP", merchant_order_id: reference });
    const key = await paymob("acceptance/payment_keys", {
      auth_token: auth.token, amount_cents: amountCents, expiration: 3600, order_id: pOrder.id, currency: "EGP",
      integration_id: Number(method === "wallet" ? walletIntegrationId : integrationId),
      billing_data: { apartment: "NA", email: "guest@milex.restaurant", floor: "NA", first_name: "Milex", last_name: "Guest", street: "NA", building: "NA",
        phone_number: method === "wallet" ? wallet : "01000000000", shipping_method: "NA", postal_code: "NA", city: "Cairo", country: "EG", state: "Cairo" },
    });

    const upd = await supabase.from("orders").update({ payment_reference: reference, payment_status: "pending" }).in("id", orders.map((o) => o.id));
    if (upd.error) throw upd.error;

    if (method === "wallet") {
      const w = await paymob("acceptance/payments/pay", { source: { identifier: wallet, subtype: "WALLET" }, payment_token: key.token });
      if (!w.redirect_url) return json({ success: false, error: "Wallet redirect URL missing" }, 502);
      return json({ success: true, payment_method: "wallet", reference, paymob_order_id: pOrder.id, redirect_url: w.redirect_url });
    }
    return json({ success: true, payment_method: "card", reference, paymob_order_id: pOrder.id,
      checkout_url: `https://accept.paymob.com/api/acceptance/iframes/${encodeURIComponent(iframeId)}?payment_token=${encodeURIComponent(key.token)}` });
  } catch (e) {
    console.error("PAYMENT ERROR", e);
    return json({ success: false, error: e instanceof Error ? e.message : String(e) }, 500);
  }
});
