"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import { isOptimizableImageSrc } from "./utils";

interface BeforeAfterSectionProps {
  beforeImageUrl?: string | null;
  afterImageUrl?: string | null;
  beforeLabel?: string | null;
  afterLabel?: string | null;
}

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=85";

export default function BeforeAfterSection({
  beforeImageUrl,
  afterImageUrl,
  beforeLabel,
  afterLabel,
}: BeforeAfterSectionProps) {
  const [position, setPosition] = useState(50);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const afterSrc = afterImageUrl || FALLBACK_IMAGE;
  const beforeSrc = beforeImageUrl || afterSrc;
  const isSameSource = beforeSrc === afterSrc;

  const updateFromClientX = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const rawPercent = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.max(4, Math.min(96, rawPercent));
    setPosition(clamped);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setPosition((prev) => Math.max(4, prev - 4));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setPosition((prev) => Math.min(96, prev + 4));
    }
  };

  return (
    <section id="before-after" className="py-24 border-t border-[#242424]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="font-en text-xs tracking-widest text-[#00E6A5] uppercase">
              04 / TRANSFORMATION
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mt-1">
              قبل وبعد
            </h2>
          </div>
          <p className="text-sm text-[#9A9A9A]">
            اسحب الفاصل الأخضر يمين وشمال عشان تشوف فرق الإضاءة والتصوير الاحترافي.
          </p>
        </div>

        <div
          ref={containerRef}
          role="slider"
          tabIndex={0}
          aria-label="مقارنة قبل وبعد التصوير الاحترافي"
          aria-valuemin={4}
          aria-valuemax={96}
          aria-valuenow={Math.round(position)}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onKeyDown={handleKeyDown}
          className="ba-container rounded-md border border-[#242424] bg-[#141414] aspect-[16/9] cursor-ew-resize focus:outline-none focus-visible:border-[#00E6A5]"
        >
          {/* AFTER LAYER (Base full frame, visible on the left side) */}
          <div className="absolute inset-0">
            <Image
              src={afterSrc}
              alt={afterLabel || "بعد Infinity"}
              fill
              sizes="(max-width: 1024px) 100vw, 1024px"
              unoptimized={!isOptimizableImageSrc(afterSrc)}
              className="object-cover pointer-events-none select-none"
              draggable={false}
            />
          </div>
          <span className="absolute top-4 left-4 z-10 px-3 py-1 bg-[#00E6A5] text-[#0A0A0A] text-xs font-bold rounded-sm pointer-events-none">
            {afterLabel || "بعد Infinity"}
          </span>

          {/* BEFORE LAYER (Clipped from left to `position%`, visible on the right side) */}
          <div
            className="absolute inset-0 overflow-hidden"
            style={{ clipPath: `inset(0 0 0 ${position}%)` }}
          >
            <Image
              src={beforeSrc}
              alt={beforeLabel || "قبل (تصوير موبايل)"}
              fill
              sizes="(max-width: 1024px) 100vw, 1024px"
              unoptimized={!isOptimizableImageSrc(beforeSrc)}
              className="object-cover pointer-events-none select-none"
              style={
                isSameSource
                  ? {
                      filter:
                        "saturate(0.22) brightness(0.76) contrast(0.75) sepia(0.15)",
                    }
                  : undefined
              }
              draggable={false}
            />
            <span className="absolute top-4 right-4 z-10 px-3 py-1 bg-[#0A0A0A] border border-[#242424] text-white text-xs font-bold rounded-sm pointer-events-none">
              {beforeLabel || "قبل (تصوير موبايل)"}
            </span>
          </div>

          {/* Flat Emerald Divider Handle */}
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-[#00E6A5] z-20 pointer-events-none"
            style={{ left: `${position}%` }}
          >
            <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-[#00E6A5] text-[#0A0A0A] flex items-center justify-center border-2 border-[#0A0A0A] font-en font-bold text-sm">
              ↔
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
