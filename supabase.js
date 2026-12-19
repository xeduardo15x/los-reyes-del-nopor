const SUPABASE_URL = "https://wmwtgezbegoralkqfuvj.supabase.co";
const SUPABASE_KEY = "sb_publishable_cA65NiYNFiRhzvcP1eNyqg_r-Rhf5Oq";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

window.supabaseClient = supabaseClient;

console.log("Supabase cargado correctamente");
