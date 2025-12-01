"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";

type ImageCarouselProps = {
  images: string[];
};

export function ImageCarousel({ images }: ImageCarouselProps) {
  const [index, setIndex] = useState(0);

  if (!images.length) {
    return (
      <div className="flex h-64 items-center justify-center rounded-[24px] bg-surface-container text-sm text-foreground/60">
        Add imagery to showcase this dish.
      </div>
    );
  }

  const next = () => setIndex((prev) => (prev + 1) % images.length);
  const prev = () =>
    setIndex((prev) => (prev - 1 + images.length) % images.length);

  return (
    <div className="relative overflow-hidden rounded-[24px]">
      <Image
        src={images[index]}
        alt="Dish imagery"
        width={800}
        height={600}
        className="h-64 w-full object-cover"
      />
      {images.length > 1 && (
        <>
          <CarouselButton onClick={prev} position="left" />
          <CarouselButton onClick={next} position="right" />
        </>
      )}
    </div>
  );
}

const CarouselButton = ({
  onClick,
  position,
}: {
  onClick: () => void;
  position: "left" | "right";
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`absolute top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white ${position === "left" ? "left-3" : "right-3"}`}
  >
    {position === "left" ? (
      <ChevronLeft className="h-4 w-4" />
    ) : (
      <ChevronRight className="h-4 w-4" />
    )}
  </button>
);

