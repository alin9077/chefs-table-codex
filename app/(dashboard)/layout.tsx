import type { ReactNode } from "react";

import { AuthProvider } from "@/components/auth/AuthProvider";
import { getCurrentSession } from "@/lib/auth";

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await getCurrentSession();

  return <AuthProvider initialSession={session}>{children}</AuthProvider>;
}

