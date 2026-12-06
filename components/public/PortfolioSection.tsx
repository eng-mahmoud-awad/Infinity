"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Play, X, ArrowUpLeft } from "lucide-react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import type { PortfolioCategory, PortfolioItem } from "@/types/cms";
import { formatWhatsAppUrl, isOptimizableImageSrc } from "./utils";

interface PortfolioSectionProps {
  items: PortfolioItem[];
  whatsapp?: string | null;
}

type FilterKey = "all" | PortfolioCategory;

const FILTERS: Array<{ key: FilterKey; label: string }> = [
  { key: "all", label: "الكل" },
  { key: "web", label: "مواقع" },
  { key: "photo", label: "تصوير معارض" },
  { key: "reels", label: "ريلز" },
  { key: "branding", label: "هويات" },
];

const CATEGORY_FALLBACK_LABELS: Record<PortfolioCategory, string> = {
  web: "موقع معرض إلكتروني",
  photo: "تصوير معارض",
  reels: "فيديو ريلز",
  branding: "هوية بصرية ولوجو",
};

export default function PortfolioSection({
  items,
  whatsapp,
}: PortfolioSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReduced = useReducedMotion();

  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");
  const [selectedItem, setSelectedItem] = useState<PortfolioItem | null>(null);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!selectedItem) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedItem(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedItem]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 24,
    mass: 0.35,
  });

  // Staggered editorial column parallax on desktop: middle column scrolls faster
  const middleColY = useTransform(
    smoothProgress,
    [0, 1],
    prefersReduced ? [0, 0] : [28, -38]
  );
  const outerColY = useTransform(smoothProgress, [0, 1], [0, 0]);

  const filteredItems =
    activeFilter === "all"
      ? items
      : items.filter((item) => item.category === activeFilter);

  return (
    <section
      id="portfolio"
      ref={sectionRef}
      className="py-24 border-t border-[#242424]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header & Category Filter Pills */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
          <div>
            <span className="font-en text-xs tracking-widest text-[#00E6A5] uppercase">
              03 / SELECTED WORK
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mt-1">
              أعمال مختارة
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="تصنيف الأعمال"
            className="flex flex-wrap gap-2"
          >
            {FILTERS.map((filter) => {
              const isActive = activeFilter === filter.key;
              return (
                <button
                  key={filter.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(filter.key)}
                  className={`px-4 py-2 rounded-sm text-xs sm:text-sm transition-colors cursor-pointer ${
                    isActive
                      ? "bg-[#00E6A5] text-[#0A0A0A] font-bold"
                      : "bg-[#141414] border border-[#242424] text-[#9A9A9A] hover:text-white font-medium"
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Portfolio Grid with Staggered Desktop Column Parallax */}
        {filteredItems.length === 0 ? (
          <div className="rounded-md border border-[#242424] bg-[#141414] py-16 text-center text-sm text-[#9A9A9A]">
            لا توجد أعمال مضافة في هذا القسم حالياً.
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:py-4">
            {filteredItems.map((item, idx) => {
              const isMiddleDesktopCol = isDesktop && idx % 3 === 1;
              const isReelOrVideo =
                item.mediaType === "VIDEO" || item.category === "reels";
              const previewImage =
                item.thumbnailUrl ||
                (item.mediaType === "IMAGE" ? item.mediaUrl : "");
              const categoryText =
                item.categoryLabel || CATEGORY_FALLBACK_LABELS[item.category];

              return (
                <motion.article
                  key={item.id}
                  style={{
                    y: isMiddleDesktopCol ? middleColY : outerColY,
                  }}
                  onClick={() => setSelectedItem(item)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedItem(item);
                    }
                  }}
                  className="group rounded-md overflow-hidden border border-[#242424] hover:border-[#00E6A5] bg-[#141414] cursor-pointer transition-colors will-change-transform focus:outline-none focus-visible:border-[#00E6A5]"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#0A0A0A]">
                    {previewImage ? (
                      <Image
                        src={previewImage}
                        alt={item.title}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        unoptimized={!isOptimizableImageSrc(previewImage)}
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <video
                        src={item.mediaUrl}
                        muted
                        playsInline
                        preload="metadata"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    )}

                    {/* Video / Reel Play Badge */}
                    {isReelOrVideo && (
                      <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-[#0A0A0A]/90 border border-[#242424] text-white text-[11px] font-en font-bold">
                        <span className="w-5 h-5 rounded-full bg-[#00E6A5] text-[#0A0A0A] flex items-center justify-center">
                          <Play className="w-2.5 h-2.5 fill-current ml-0.5" />
                        </span>
                        <span>
                          {item.mediaType === "VIDEO" ? "VIDEO REEL" : "REEL"}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-4 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <span className="text-[11px] font-bold text-[#00E6A5] block">
                        {categoryText}
                      </span>
                      <h3 className="text-sm sm:text-base font-bold text-white mt-0.5 truncate">
                        {item.title}
                      </h3>
                    </div>
                    <span
                      aria-hidden="true"
                      className="w-8 h-8 rounded-sm border border-[#242424] bg-[#0A0A0A] text-[#9A9A9A] group-hover:border-[#00E6A5] group-hover:text-[#00E6A5] flex items-center justify-center shrink-0 transition-colors"
                    >
                      <ArrowUpLeft className="w-4 h-4" />
                    </span>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>

      {/* Case Study Lightbox Modal (Matte Editorial, Zero Glassmorphism) */}
      {selectedItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setSelectedItem(null);
            }
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85"
        >
          <div className="rounded-md bg-[#141414] border border-[#242424] max-w-2xl w-full p-5 sm:p-7 relative max-h-[92vh] overflow-y-auto shadow-2xl">
            <button
              type="button"
              onClick={() => setSelectedItem(null)}
              aria-label="إغلاق نافذة المشروع"
              className="absolute top-4 left-4 z-20 w-9 h-9 rounded-sm bg-[#0A0A0A] border border-[#242424] hover:border-[#00E6A5] hover:bg-[#00E6A5] hover:text-[#0A0A0A] text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="mb-5 mt-2 rounded-sm overflow-hidden border border-[#242424] bg-[#0A0A0A]">
              {selectedItem.mediaType === "VIDEO" ? (
                <video
                  key={selectedItem.id}
                  src={selectedItem.mediaUrl}
                  poster={selectedItem.thumbnailUrl || undefined}
                  controls
                  autoPlay
                  playsInline
                  className="w-full max-h-[60vh] object-contain bg-black"
                />
              ) : (
                <div className="relative aspect-[16/10] w-full">
                  <Image
                    src={selectedItem.mediaUrl || selectedItem.thumbnailUrl}
                    alt={selectedItem.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 672px"
                    unoptimized={
                      !isOptimizableImageSrc(
                        selectedItem.mediaUrl || selectedItem.thumbnailUrl
                      )
                    }
                    className="object-cover"
                  />
                </div>
              )}
            </div>

            <span className="text-xs font-bold text-[#00E6A5]">
              {selectedItem.categoryLabel ||
                CATEGORY_FALLBACK_LABELS[selectedItem.category]}
            </span>
            <h3
              id="case-study-modal-title"
              className="text-xl sm:text-2xl font-bold text-white mt-1"
            >
              {selectedItem.title}
            </h3>
            <p className="text-sm text-[#9A9A9A] mt-2.5 leading-relaxed">
              {selectedItem.description}
            </p>

            <div className="mt-6 pt-4 border-t border-[#242424] flex flex-wrap items-center justify-end gap-3">
              <a
                href={formatWhatsAppUrl(
                  whatsapp,
                  `أهلاً Infinity Studio، أعجبني مشروع "${selectedItem.title}" وحابب أستفسر عن تنفيذ مشروع مماثل لمعرضي.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-md border border-[#383838] hover:border-[#00E6A5] text-white text-xs sm:text-sm font-semibold transition-colors"
              >
                استفسر عبر واتساب
              </a>
              <a
                href="#contact"
                onClick={() => setSelectedItem(null)}
                className="px-6 py-2.5 rounded-md bg-[#00E6A5] hover:bg-[#00cf94] text-[#0A0A0A] font-bold text-xs sm:text-sm transition-colors"
              >
                اطلب مشروع مماثل
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
