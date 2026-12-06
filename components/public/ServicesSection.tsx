"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import type { ServiceItem } from "@/types/cms";
import { isOptimizableImageSrc } from "./utils";

interface ServicesSectionProps {
  services: ServiceItem[];
}

export default function ServicesSection({ services }: ServicesSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReduced = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 24,
    mass: 0.35,
  });

  // Vertical counter-parallax (y: [40, -40]) on the adjacent preview card
  const previewCardY = useTransform(
    smoothProgress,
    [0, 1],
    prefersReduced ? [0, 0] : [40, -40]
  );

  if (!services || services.length === 0) return null;

  const safeIndex = activeIndex < services.length ? activeIndex : 0;
  const activeService = services[safeIndex];
  const formattedNum = (idx: number) => String(idx + 1).padStart(2, "0");

  return (
    <section id="services" ref={sectionRef} className="py-24 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-[#242424] pb-6 mb-10 gap-4">
          <div>
            <span className="font-en text-xs tracking-widest text-[#00E6A5] uppercase">
              01 / SERVICES
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mt-1">
              خدماتنا
            </h2>
          </div>
          <p className="text-sm text-[#9A9A9A] max-w-md sm:text-left">
            قف على أي خدمة لمشاهدة نموذج من شغلنا — حلول متكاملة لمعارض الأثاث تحت سقف واحد.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-10 items-center">
          {/* Right (7 cols in RTL): Hairline-Separated Interactive Rows */}
          <div className="lg:col-span-7 border-t border-[#242424]">
            {services.map((service, idx) => {
              const isActive = idx === safeIndex;
              return (
                <div
                  key={service.id}
                  role="button"
                  tabIndex={0}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onFocus={() => setActiveIndex(idx)}
                  onClick={() => setActiveIndex(idx)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActiveIndex(idx);
                    }
                  }}
                  className={`border-b border-[#242424] py-6 px-3 cursor-pointer flex items-center justify-between gap-4 transition-all duration-200 focus:outline-none focus-visible:border-[#00E6A5] ${
                    isActive
                      ? "bg-[#141414] pr-5"
                      : "bg-transparent hover:bg-[#141414] hover:pr-5"
                  }`}
                >
                  <div className="flex items-start sm:items-center gap-5">
                    <span
                      className={`font-en text-sm font-bold pt-1 sm:pt-0 transition-colors ${
                        isActive ? "text-[#00E6A5]" : "text-[#9A9A9A]"
                      }`}
                    >
                      {formattedNum(idx)}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="text-xl sm:text-2xl font-bold text-white">
                          {service.title}
                        </h3>
                        {service.badge && (
                          <span className="px-2 py-0.5 text-[10px] font-bold bg-[#00E6A5] text-[#0A0A0A] rounded-sm">
                            {service.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-xs sm:text-sm text-[#9A9A9A] mt-1.5 leading-relaxed">
                        {service.description}
                      </p>
                    </div>
                  </div>
                  <span
                    aria-hidden="true"
                    className={`text-lg shrink-0 transition-colors ${
                      isActive ? "text-[#00E6A5]" : "text-[#9A9A9A]"
                    }`}
                  >
                    ←
                  </span>
                </div>
              );
            })}
          </div>

          {/* Left (5 cols in RTL): Dynamic Service Preview Card with Counter-Parallax */}
          <motion.div
            style={{ y: previewCardY }}
            className="lg:col-span-5 will-change-transform"
          >
            <div className="relative rounded-md border border-[#242424] bg-[#141414] p-3">
              {/* Flat Solid Emerald Corner Accent Block (No blur, no glow) */}
              <div
                aria-hidden="true"
                className="absolute -bottom-2 -left-2 w-24 h-24 bg-[#00E6A5] -z-10 rounded-sm"
              />
              <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-[#0A0A0A]">
                {services.map((service, idx) => {
                  const isCurrent = idx === safeIndex;
                  return (
                    <Image
                      key={service.id}
                      src={service.imageUrl}
                      alt={service.title}
                      fill
                      sizes="(max-width: 1024px) 100vw, 42vw"
                      unoptimized={!isOptimizableImageSrc(service.imageUrl)}
                      className={`object-cover transition-opacity duration-300 ${
                        isCurrent ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
                      }`}
                    />
                  );
                })}
              </div>
              <div className="pt-3 px-1 flex items-center justify-between gap-3 text-xs">
                <span className="font-bold text-white truncate">
                  {activeService.title}
                </span>
                <span className="font-en text-[#00E6A5] shrink-0 uppercase">
                  {activeService.tag || `${formattedNum(safeIndex)} / SERVICE`}
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
