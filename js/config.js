// OGAI Collection: site settings.
//
// 1) Supabase (her dashboard + live products). Leave empty to run in "demo mode":
//    the site then uses the starter products below and dashboard changes are
//    saved only in the browser you are using.
//    The "anon" key is meant to be public. The database rules only let visitors
//    READ products; only signed-in OGAI admins can change anything.
//    Never put the "service_role" key in this file.
//
// 2) Fallback contact details, used until she saves her own in the dashboard.
window.OGAI_CONFIG = {
  supabaseUrl: "",       // e.g. "https://abcdefgh.supabase.co"
  supabaseAnonKey: "",   // Project Settings -> API -> "anon public" key

  whatsapp: "",          // country code + number, digits only, e.g. "93700000000"
  instagram: "ogai_collection",
  currency: "$"
};
