/* =====================================================================
   Milex — settings. This is the only file you normally need to edit.
   The publishable key is meant to be public; NEVER put a secret /
   service_role key here.
   ===================================================================== */
window.MILEX_CONFIG = {
  RESTAURANT_NAME: "Milex",
  SUPABASE_URL: "https://rovuwlpkmscspjdtjipl.supabase.co",
  SUPABASE_KEY: "sb_publishable_slGnzuYx_rVNKPL1AoCMbw_thK-RMJ9",

  // Public address of the customer menu (used for the table QR codes)
  SITE_URL: "https://abdo-8-mamoon.github.io/Menu/",

  TABLES: 30,
  CURRENCY_AR: "ج.م",
  CURRENCY_EN: "EGP",
  DEFAULT_LANG: "ar",

  // Online payments (Paymob through Supabase Edge Functions)
  ONLINE_PAYMENTS: true,
  PAYMENT_FUNCTION: "create-kashier-payment",
  STAFF_FUNCTION: "milex-staff",

  // Kitchen: minutes before an order turns amber / red
  WARN_MINUTES: 10,
  LATE_MINUTES: 20
};
