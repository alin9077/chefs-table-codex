"use client";

import { useEffect } from "react";

export function ViewTracker({ restaurantId }: { restaurantId: string }) {
  useEffect(() => {
    fetch("/api/analytics/view", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ restaurantId }),
    }).catch(() => {
      // Ignore analytics errors
    });
  }, [restaurantId]);

  return null;
}

