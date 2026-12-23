
const SUPABASE_URL = "https://lsyoqvwbymakcfdviryz.supabase.co";
const SUPABASE_KEY = "sb_publishable_U4-J1nX0ofIRqcqVR0imvA_AHgdxQ-W";

const supabaseClient = supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

console.log("Supplier Manager connecté à Supabase");
