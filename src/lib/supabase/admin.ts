import { createClient } from "@supabase/supabase-js";
import {
  hasSupabaseAdminEnv,
  supabaseServiceRoleKey,
  supabaseUrl,
} from "@/lib/supabase/env";

export function createAdminSupabase() {
  if (!hasSupabaseAdminEnv || !supabaseUrl || !supabaseServiceRoleKey) return null;
  return createClient(supabaseUrl, supabaseServiceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

