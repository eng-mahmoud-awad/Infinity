"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import type { DemoItem } from "@/types/cms";
import { formatWhatsAppUrl, isOptimizableImageSrc } from "./utils";

interface LiveDemoSectionProps {
  demoItems: DemoItem[];
  whatsapp?: string | null;
}

export default function LiveDemoSection({
  demoItems,
  whatsapp,
}: LiveDemoSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReduced = useReducedMotion();

  const [selectedRoomIdx, setSelectedRoomIdx] = useState(0);
  const [selectedSwatchIdx, setSelectedSwatchIdx] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 24,
    mass: 0.35,
  });

  // Subtle scale + vertical parallax entrance (scale: [0.96, 1], y: [50, -30])
  const frameY = useTransform(
    smoothProgress,
    [0, 1],
    prefersReduced ? [0, 0] : [50, -30]
  );
  const frameScale = useTransform(
    smoothProgress,
    [0, 0.45],
    prefersReduced ? [1, 1] : [0.96, 1]
  );

  if (!demoItems || demoItems.length === 0) return null;

  const safeRoomIdx = selectedRoomIdx < demoItems.length ? selectedRoomIdx : 0;
  const activeItem = demoItems[safeRoomIdx];
  const swatches = activeItem.swatches || [];
  const safeSwatchIdx =
    swatches.length > 0 && selectedSwatchIdx < swatches.length
      ? selectedSwatchIdx
      : 0;
  const activeSwatch = swatches[safeSwatchIdx] || null;

  const handleRoomSelect = (idx: number) => {
    setSelectedRoomIdx(idx);
    setSelectedSwatchIdx(0);
  };

  const handleOrderClick = () => {
    const colorSuffix = activeSwatch ? ` — اللون: ${activeSwatch.name}` : "";
    const message = `أهلاً Infinity Studio، جربت ديمو الكتالوج وحابب أستفسر عن تصميم موقع مماثل لمعرضي (مثال: ${activeItem.title}${colorSuffix}).`;
    toast.success(
      `تم تجهيز رسالة واتساب لطلب: ${activeItem.title}${
        activeSwatch ? ` (${activeSwatch.name})` : ""
      }`
    );
    const waUrl = formatWhatsAppUrl(whatsapp, message);
    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

  const hasTint =
    activeSwatch &&
    activeSwatch.tintColor &&
    activeSwatch.tintColor !== "transparent";

  return (
    <section
      id="live-demo"
      ref={sectionRef}
      className="py-24 border-t border-[#242424] relative overflow-hidden"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header + Optional Coding Ninja Mascot Accent */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 max-w-4xl mx-auto mb-12">
          <div className="text-center md:text-right flex-1">
            <span className="font-en text-xs tracking-widest text-[#00E6A5] uppercase">
              02 / INTERACTIVE PREVIEW
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mt-2">
              ديمو حي لمواقع المعارض
            </h2>
            <p className="text-[#9A9A9A] text-sm sm:text-base mt-2 max-w-xl">
              جرّب بنفسك شكل كتالوج معرضك أونلاين — بدّل بين الغرف واختار ألوان القماش وشوف سرعة الاستجابة.
            </p>
          </div>

          <div className="relative w-28 h-28 sm:w-36 sm:h-36 shrink-0">
            <Image
              src="/mascots/ninja-code.png"
              alt="نينجا تطوير مواقع المعارض"
              width={160}
              height={160}
              sizes="(max-width: 640px) 112px, 144px"
              className="w-full h-full object-contain mascot-float select-none pointer-events-none"
            />
          </div>
        </div>

        {/* High-Contrast Clean White Furniture Catalog Inside Matte-Black Browser Frame */}
        <motion.div
          style={{ y: frameY, scale: frameScale }}
          className="rounded-lg border border-[#242424] bg-[#141414] overflow-hidden shadow-2xl will-change-transform"
        >
          {/* Matte Browser Top Bar */}
          <div className="px-4 py-3 bg-[#111111] border-b border-[#242424] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#3A3A3A]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#3A3A3A]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#00E6A5]" />
            </div>
            <span
              dir="ltr"
              className="font-en text-xs text-[#9A9A9A] bg-[#0A0A0A] px-3 sm:px-4 py-1 rounded border border-[#242424] truncate"
            >
              showroom-catalog.infinity.eg
            </span>
            <span className="font-en text-[11px] font-bold text-[#00E6A5] tracking-wider">
              LIVE
            </span>
          </div>

          {/* Clean Off-White Editorial Showroom UI */}
          <div className="bg-[#F8F7F4] text-[#111111] p-5 sm:p-8 lg:p-10">
            {/* Room Filter Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E2DFD8] mb-8">
              <div
                role="tablist"
                aria-label="أقسام غرف الأثاث"
                className="flex flex-wrap items-center gap-2"
              >
                {demoItems.map((room, idx) => {
                  const isActive = idx === safeRoomIdx;
                  return (
                    <button
                      key={room.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleRoomSelect(idx)}
                      className={`px-4 py-2 rounded-sm text-xs sm:text-sm transition-colors cursor-pointer ${
                        isActive
                          ? "bg-[#111111] text-white font-bold"
                          : "bg-white border border-[#D8D5CE] text-[#555555] hover:text-[#111111] font-medium"
                      }`}
                    >
                      {room.roomLabel}
                    </button>
                  );
                })}
              </div>
              <span className="font-en text-xs text-[#666666] font-medium">
                NEXT.JS CATALOG • INSTANT LOAD
              </span>
            </div>

            <div className="grid md:grid-cols-12 gap-8 items-center">
              {/* Furniture Preview Image + Fabric Tint Overlay */}
              <div className="md:col-span-7 relative rounded-sm overflow-hidden border border-[#E2DFD8] aspect-[16/10] bg-[#EAE8E2]">
                <Image
                  key={activeItem.id}
                  src={activeItem.imageUrl}
                  alt={activeItem.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 55vw"
                  unoptimized={!isOptimizableImageSrc(activeItem.imageUrl)}
                  className="object-cover transition-all duration-300"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 transition-all duration-300 mix-blend-color pointer-events-none"
                  style={{
                    backgroundColor: hasTint
                      ? activeSwatch.tintColor
                      : "transparent",
                    opacity: hasTint ? 0.45 : 0,
                  }}
                />
                {activeSwatch && (
                  <div className="absolute bottom-3 right-3 px-3 py-1 bg-white/95 border border-[#E2DFD8] text-xs font-bold text-[#111111] flex items-center gap-2 rounded-sm">
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-black/15"
                      style={{ backgroundColor: activeSwatch.hex }}
                    />
                    <span>{activeSwatch.name}</span>
                  </div>
                )}
              </div>

              {/* Furniture Details & Swatch Controls */}
              <div className="md:col-span-5 space-y-5 text-right">
                <div>
                  {activeItem.tag && (
                    <span className="text-xs font-bold text-[#008A62]">
                      {activeItem.tag}
                    </span>
                  )}
                  <h3 className="text-2xl font-bold text-[#111111] mt-1">
                    {activeItem.title}
                  </h3>
                  <p className="text-sm text-[#555555] mt-2 leading-relaxed">
                    {activeItem.description}
                  </p>
                </div>

                {/* Fabric Color Swatches */}
                {swatches.length > 0 && (
                  <div>
                    <span className="text-xs font-semibold text-[#555555] block mb-2.5">
                      جرّب ألوان القماش:
                    </span>
                    <div className="flex flex-wrap items-center gap-3">
                      {swatches.map((swatch, idx) => {
                        const isSelected = idx === safeSwatchIdx;
                        return (
                          <button
                            key={`${swatch.name}-${idx}`}
                            type="button"
                            onClick={() => setSelectedSwatchIdx(idx)}
                            title={swatch.name}
                            aria-label={`لون القماش: ${swatch.name}`}
                            aria-pressed={isSelected}
                            style={{ backgroundColor: swatch.hex }}
                            className={`w-8 h-8 rounded-full border border-black/15 transition-transform hover:scale-110 cursor-pointer ${
                              isSelected
                                ? "ring-2 ring-[#111111] ring-offset-2 ring-offset-[#F8F7F4]"
                                : ""
                            }`}
                          />
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="pt-4 border-t border-[#E2DFD8] flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="text-[11px] text-[#666666] block">
                      السعر التقريبي
                    </span>
                    <span
                      dir="ltr"
                      className="font-en text-xl font-bold text-[#111111] inline-block"
                    >
                      {activeItem.price}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleOrderClick}
                    className="px-5 py-3 rounded-md bg-[#00E6A5] hover:bg-[#00cf94] text-[#0A0A0A] font-bold text-xs sm:text-sm transition-colors cursor-pointer"
                  >
                    اطلب عبر واتساب
                  </button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
