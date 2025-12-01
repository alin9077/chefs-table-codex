"use client";

export function SpecialtiesChips({ specialties }: { specialties: string[] }) {
  if (!specialties.length) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {specialties.map((specialty) => (
        <span
          key={specialty}
          className="rounded-full bg-primary/10 px-4 py-1 text-xs font-semibold text-primary"
        >
          {specialty}
        </span>
      ))}
    </div>
  );
}

