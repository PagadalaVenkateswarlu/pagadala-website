"use client";

import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseConfig } from "@/lib/supabase/config";

export function createSupabaseBrowserClient() {
  const { url, key } = getSupabaseConfig();
  if (!url || !key) throw new Error("Supabase environment variables are missing.");
  return createBrowserClient(url, key);
}
