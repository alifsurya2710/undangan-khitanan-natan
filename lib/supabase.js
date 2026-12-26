import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

const isValidSupabaseUrl =
  supabaseUrl.startsWith("https://") &&
  !supabaseUrl.includes("kode-proyek-anda") &&
  !supabaseUrl.includes("GANTI-DENGAN-PROJECT-ID-ANDA") &&
  !supabaseUrl.includes("sb_publishable_");

const isValidPublicKey =
  Boolean(supabaseAnonKey) && !supabaseAnonKey.startsWith("sb_secret_");

export const supabase =
  isValidSupabaseUrl && isValidPublicKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;
