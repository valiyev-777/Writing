import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "";
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "";

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    "Supabase URL and Anon Key are required. Please add them to your .env file."
  );
}

const clientCache = new Map<string, SupabaseClient>();

export const createSupabaseClient = (
  accessToken?: string | null
): SupabaseClient => {
  const cacheKey = accessToken ? "auth" : "anon";
  const cached = clientCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const client = createClient(supabaseUrl, supabaseAnonKey, {
    global: {
      headers: accessToken
        ? {
            Authorization: `Bearer ${accessToken}`,
          }
        : undefined,
    },
    auth: {
      storageKey: `sb-${cacheKey}-token`,
      persistSession: false,
      detectSessionInUrl: false,
    },
  });

  clientCache.set(cacheKey, client);
  return client;
};
