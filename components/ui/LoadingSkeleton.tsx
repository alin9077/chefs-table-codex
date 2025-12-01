"use client";

export function LoadingSkeleton() {
  return (
    <div className="space-y-4">
      {[...Array(4)].map((_, idx) => (
        <div
          key={idx}
          className="h-10 animate-pulse rounded-full bg-surface-container-high"
        />
      ))}
    </div>
  );
}

