import { cache } from "react";
import type { Session, User } from "@supabase/supabase-js";

import { getSupabaseServerClient } from "@/lib/supabase/server";

export const getCurrentSession = cache(async (): Promise<Session | null> => {
  const supabase = getSupabaseServerClient();
  const { data } = await supabase.auth.getSession();

  return data.session ?? null;
});

export const getCurrentUser = cache(async (): Promise<User | null> => {
  const session = await getCurrentSession();
  return session?.user ?? null;
});

