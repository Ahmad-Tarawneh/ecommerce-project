// Shared Supabase connection — loaded on every page right after the CDN script tag.
// The CDN library already uses the global name `supabase`, so our client is called `supabaseC`.
const SUPABASE_URL = "https://cbvrnabpninsidmeuodx.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_InuwKZNkuzn2FoS-Mg05pg_27Y4eE81";
const supabaseC = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Lab 10 (XSS): escape any text before putting it into innerHTML.
function escapeHTML(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatAED(amount) {
  return "AED " + Number(amount).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
