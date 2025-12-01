export default function PublicMenuLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-surface px-0 py-6 text-foreground">
      {children}
    </div>
  );
}

