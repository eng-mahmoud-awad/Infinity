"use client";

import { useRef } from "react";
import Image from "next/image";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import type { SiteSettings } from "@/types/cms";
import { isOptimizableImageSrc } from "./utils";

interface HeroSectionProps {
  settings: SiteSettings;
}

const DEFAULT_POSTER =
  "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1600&q=85";

export default function HeroSection({ settings }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 24,
    mass: 0.35,
  });

  // Distinct GPU parallax layers: background slower (y: [0, 120]), mascot faster (y: [0, -90])
  const bgParallaxY = useTransform(
    smoothScroll,
    [0, 1],
    prefersReduced ? [0, 0] : [0, 120]
  );
  const mascotParallaxY = useTransform(
    smoothScroll,
    [0, 1],
    prefersReduced ? [0, 0] : [0, -90]
  );

  // Subtle desktop mouse-tilt tracking for the Chibi Ninja mascot
  const rawMouseX = useMotionValue(0);
  const rawMouseY = useMotionValue(0);
  const springMouseX = useSpring(rawMouseX, { stiffness: 150, damping: 20 });
  const springMouseY = useSpring(rawMouseY, { stiffness: 150, damping: 20 });

  const mascotShiftX = useTransform(springMouseX, [-0.5, 0.5], [-14, 14]);
  const mascotShiftY = useTransform(springMouseY, [-0.5, 0.5], [-10, 10]);
  const mascotRotateY = useTransform(springMouseX, [-0.5, 0.5], [-7, 7]);
  const mascotRotateX = useTransform(springMouseY, [-0.5, 0.5], [6, -6]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    rawMouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    rawMouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    rawMouseX.set(0);
    rawMouseY.set(0);
  };

  const posterSrc = settings.heroPosterUrl || DEFAULT_POSTER;
  const videoUrl = settings.heroVideoUrl?.trim() || "";
  const headline = (settings.heroHeadline || "بنحول معرضك لبراند بيبيع").replace(
    /[.،]+$/,
    ""
  );

  return (
    <section
      id="hero"
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative pt-28 pb-16 lg:pt-36 lg:pb-24 overflow-hidden"
    >
      {/* Optional Full-Bleed Background Video Layer with Slower Parallax & Matte Scrim */}
      {videoUrl && (
        <motion.div
          style={{ y: bgParallaxY }}
          aria-hidden="true"
          className="absolute inset-0 -z-10 pointer-events-none will-change-transform"
        >
          <video
            src={videoUrl}
            poster={posterSrc}
            autoPlay
            muted
            loop
            playsInline
            className="w-full h-[115%] -mt-[5%] object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0A0A0A]/80 via-[#0A0A0A]/75 to-[#0A0A0A]" />
        </motion.div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Top Editorial Typography Row */}
        <div className="flex flex-col items-start text-right mb-10 lg:mb-12">
          <span className="font-en text-xs tracking-[0.22em] text-[#9A9A9A] uppercase mb-3">
            INFINITY STUDIO — FURNITURE MEDIA &amp; WEB
          </span>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold leading-[1.15] tracking-tight text-white max-w-4xl">
            {headline}
            <span
              aria-hidden="true"
              className="inline-block w-3.5 h-3.5 sm:w-4 sm:h-4 bg-[#00E6A5] mr-2.5 align-baseline"
            />
          </h1>

          {settings.heroSubtitle && (
            <p className="mt-4 text-sm sm:text-base lg:text-lg text-[#9A9A9A] max-w-2xl leading-relaxed">
              {settings.heroSubtitle}
            </p>
          )}

          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            <a
              href="#portfolio"
              className="px-7 py-3.5 rounded-md bg-[#00E6A5] hover:bg-[#00cf94] text-[#0A0A0A] font-bold text-sm sm:text-base transition-colors"
            >
              شوف شغلنا
            </a>
            <a
              href="#contact"
              className="px-7 py-3.5 rounded-md border border-[#383838] bg-[#141414] hover:border-white text-white font-semibold text-sm sm:text-base transition-colors"
            >
              تواصل معنا
            </a>
          </div>
        </div>

        {/* Bottom Parallax Composition: Showroom Frame (Right 8 cols) + Chibi Ninja (Left 4 cols) */}
        <div className="grid lg:grid-cols-12 gap-8 items-end relative">
          {/* Right (8 cols in RTL): Showroom Showcase Frame with Slower Inner Media Parallax */}
          <div className="lg:col-span-8 relative rounded-md overflow-hidden border border-[#242424] bg-[#141414] aspect-[16/10]">
            <motion.div
              style={{ y: bgParallaxY }}
              className="absolute -inset-y-12 inset-x-0 will-change-transform"
            >
              {videoUrl ? (
                <video
                  src={videoUrl}
                  poster={posterSrc}
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="w-full h-full object-cover"
                />
              ) : (
                <Image
                  src={posterSrc}
                  alt="تصوير معرض أثاث فاخر بعدسة Infinity Studio"
                  fill
                  loading="eager"
                  sizes="(max-width: 1024px) 100vw, 66vw"
                  unoptimized={!isOptimizableImageSrc(posterSrc)}
                  className="object-cover"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A]/65 via-transparent to-transparent pointer-events-none" />
            </motion.div>

            <div className="absolute bottom-3 right-3 z-10 px-3 py-1 bg-[#0A0A0A] border border-[#242424] text-[11px] text-[#9A9A9A] font-en tracking-wider flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#00E6A5]" />
              <span>
                {videoUrl ? "INFINITY SHOWREEL • 4K" : "SHOT BY INFINITY • 4K RAW"}
              </span>
            </div>
          </div>

          {/* Left (4 cols in RTL): Chibi Ninja Mascot with Faster Upward Parallax & Mouse Tilt */}
          <motion.div
            style={{
              y: mascotParallaxY,
              perspective: 900,
            }}
            className="lg:col-span-4 flex flex-col items-center justify-center relative py-2 will-change-transform"
          >
            <motion.div
              style={
                prefersReduced
                  ? undefined
                  : {
                      x: mascotShiftX,
                      y: mascotShiftY,
                      rotateX: mascotRotateX,
                      rotateY: mascotRotateY,
                    }
              }
              className="relative w-64 h-64 sm:w-72 sm:h-72 lg:w-80 lg:h-80 flex items-center justify-center will-change-transform"
            >
              <Image
                src="/mascots/ninja-hero.png"
                alt="نينجا إنفينيتي ستوديو للتصوير السينمائي"
                width={360}
                height={360}
                preload
                sizes="(max-width: 640px) 256px, (max-width: 1024px) 288px, 320px"
                className="w-full h-full object-contain mascot-float select-none pointer-events-none"
              />
            </motion.div>
            <p className="text-xs text-[#9A9A9A] mt-2 font-en tracking-[0.2em] uppercase">
              CREATIVE WITHOUT LIMITS
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
