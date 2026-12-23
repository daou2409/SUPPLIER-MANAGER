const SUPABASE_URL = "https://lsyoqvwbymakcfdviryz.supabase.co";

const SUPABASE_ANON_KEY = "sb_publishable_U4-J1nX0ofIRqcqVR0imvA_AHgdxQ-W";

window.supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);
