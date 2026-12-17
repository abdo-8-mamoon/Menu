// Milex — where Paymob sends the guest after paying: back to the menu.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const SITE_URL = "https://abdo-8-mamoon.github.io/Menu/";

Deno.serve((req) => {
  const incoming = new URL(req.url);
  const out = new URL(SITE_URL);
  // keep only what the menu page needs
  for (const k of ["success", "pending", "merchant_order_id"]) {
    const v = incoming.searchParams.get(k);
    if (v !== null) out.searchParams.set(k, v);
  }
  out.searchParams.set("payment", "return");
  return Response.redirect(out.toString(), 302);
});
