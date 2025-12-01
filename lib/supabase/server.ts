import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import { getClientEnv, getServerEnv } from "@/lib/env";
import type { Database } from "@/types/database";

type CookieStore = Pick<ReturnType<typeof cookies>, "getAll"> & {
  set?: (value: {
    name: string;
    value: string;
    [key: string]: unknown;
  }) => void;
};

export const getSupabaseServerClient = () => {
  const { NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY } =
    getClientEnv();
  const cookieStore = cookies();

  return createServerClient<Database>(
    NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: buildReadonlyCookieAdapter(cookieStore),
    }
  );
};

export const getSupabaseRouteHandlerClient = (cookieStore: CookieStore) => {
  const { NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY } =
    getClientEnv();

  return createServerClient<Database>(
    NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: buildMutableCookieAdapter(cookieStore),
    }
  );
};

export const getSupabaseServiceRoleClient = () => {
  const { NEXT_PUBLIC_SUPABASE_URL } = getClientEnv();
  const serverEnv = getServerEnv();

  return createClient<Database>(
    NEXT_PUBLIC_SUPABASE_URL,
    serverEnv.SUPABASE_SERVICE_ROLE_KEY,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    }
  );
};

const buildReadonlyCookieAdapter = (cookieStore: CookieStore) => ({
  getAll() {
    return cookieStore.getAll().map(({ name, value }) => ({ name, value }));
  },
  setAll() {
    // Next.js server components cannot set cookies. Route handlers and
    // middleware should use getSupabaseRouteHandlerClient instead.
  },
});

const buildMutableCookieAdapter = (cookieStore: CookieStore) => ({
  getAll() {
    return cookieStore.getAll().map(({ name, value }) => ({ name, value }));
  },
  setAll(
    cookiesToSet: {
      name: string;
      value: string;
      options?: Record<string, unknown>;
    }[]
  ) {
    cookiesToSet.forEach(({ name, value, options }) => {
      cookieStore.set?.({
        name,
        value,
        ...options,
      });
    });
  },
});

