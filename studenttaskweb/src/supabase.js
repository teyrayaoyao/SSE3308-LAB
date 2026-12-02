import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://ckilwjrzhznrudxlqgss.supabase.co";
const supabaseAnonKey = "sb_publishable_e8cYceXCw1tDeewKpL1I9Q_rVp42_fK";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);