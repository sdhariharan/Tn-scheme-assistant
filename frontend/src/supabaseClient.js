import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://rybfifuiuzwyoeznylhn.supabase.co";
const supabaseAnonKey = "sb_publishable_9yYDNDM_u08LyaOWGb6Cmw_v3BtBI7a";

const supabase = createClient(supabaseUrl, supabaseAnonKey);

export default supabase;