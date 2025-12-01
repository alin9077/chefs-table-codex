"use client";

type Location = Record<string, unknown> | null;

export function LocationMap({ location }: { location: Location }) {
  if (!location) {
    return null;
  }

  const city = (location?.city as string) ?? "Unknown city";
  const country = (location?.country as string) ?? "";

  return (
    <div className="rounded-3xl border border-outline/40 bg-surface-container-high px-4 py-3 text-sm text-foreground/70">
      <p className="text-foreground font-semibold">Location</p>
      <p>
        {city} {country}
      </p>
    </div>
  );
}

