"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export function SignupBanner() {
  const [isAuthenticated, setIsAuthenticated] = useState(true); // Default to true to avoid flash
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const supabase = getSupabaseBrowserClient();
      const { data: { session } } = await supabase.auth.getSession();
      setIsAuthenticated(!!session);
      setLoading(false);
    };
    checkAuth();
  }, []);

  if (loading || isAuthenticated) {
    return null;
  }

  return (
    <div className="rounded-2xl border border-primary/20 bg-primary/5 p-6 text-center">
      <h3 className="mb-2 font-display text-lg text-foreground">
        Don&apos;t lose your menu
      </h3>
      <p className="mb-4 text-sm text-foreground/70">
        You&apos;ve started a great menu. Create a free account to save your work, 
        generate more AI imagery, and publish your site.
      </p>
      <Link
        href="/login"
        className="inline-flex items-center justify-center rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-elevation-1 transition hover:shadow-elevation-2"
      >
        Sign up to save
      </Link>
    </div>
  );
}

