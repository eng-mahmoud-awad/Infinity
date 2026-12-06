"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

const NAV_LINKS = [
  { href: "#hero", label: "الرئيسية" },
  { href: "#services", label: "خدماتنا" },
  { href: "#live-demo", label: "مواقع المعارض" },
  { href: "#portfolio", label: "أعمالنا" },
  { href: "#packages", label: "الباقات" },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeHref, setActiveHref] = useState("#hero");

  useEffect(() => {
    const sectionIds = ["hero", "services", "live-demo", "portfolio", "packages", "contact"];
    const handleScroll = () => {
      const scrollPos = window.scrollY + 140;
      for (let i = sectionIds.length - 1; i >= 0; i--) {
        const el = document.getElementById(sectionIds[i]);
        if (el && el.offsetTop <= scrollPos) {
          const matched = `#${sectionIds[i]}`;
          if (NAV_LINKS.some((l) => l.href === matched)) {
            setActiveHref(matched);
          }
          break;
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-[#0A0A0A] border-b border-[#242424]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Right (in RTL): Infinity Logo */}
        <a
          href="#hero"
          onClick={() => {
            setActiveHref("#hero");
            setMobileOpen(false);
          }}
          className="flex items-center gap-2.5 group"
        >
          <div className="relative w-12 h-10 overflow-hidden shrink-0">
            <Image
              src="/logo.png"
              alt="Infinity Studio"
              fill
              sizes="96px"
              loading="eager"
              className="object-contain object-[50%_42%] scale-[2.35] transition-transform duration-300 group-hover:scale-[2.45]"
            />
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-en text-lg font-bold tracking-tight text-white">
              infinity
            </span>
            <span className="font-en text-[10px] tracking-[0.2em] text-[#9A9A9A] mt-0.5">
              STUDIO
            </span>
          </div>
        </a>

        {/* Center: Editorial RTL Navigation Links */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden md:flex items-center gap-8 text-sm font-medium"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeHref === link.href;
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setActiveHref(link.href)}
                className={`py-1 transition-colors border-b-2 ${
                  isActive
                    ? "text-white border-[#00E6A5]"
                    : "text-[#9A9A9A] border-transparent hover:text-white"
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Left (in RTL): Flat Solid Emerald CTA & Mobile Drawer Toggle */}
        <div className="flex items-center gap-3">
          <a
            href="#contact"
            className="hidden sm:inline-flex items-center px-5 py-2.5 rounded-md bg-[#00E6A5] hover:bg-[#00cf94] text-[#0A0A0A] font-bold text-sm transition-colors"
          >
            احجز معاد
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "إغلاق القائمة" : "فتح القائمة"}
            className="md:hidden p-2 rounded-md border border-[#242424] bg-[#141414] text-white hover:border-[#00E6A5] transition-colors"
          >
            {mobileOpen ? (
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            ) : (
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#0A0A0A] border-b border-[#242424] px-6 py-5 space-y-4">
          {NAV_LINKS.map((link) => {
            const isActive = activeHref === link.href;
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={() => {
                  setActiveHref(link.href);
                  setMobileOpen(false);
                }}
                className={`block text-base transition-colors ${
                  isActive
                    ? "text-[#00E6A5] font-bold"
                    : "text-[#9A9A9A] hover:text-white font-medium"
                }`}
              >
                {link.label}
              </a>
            );
          })}
          <a
            href="#contact"
            onClick={() => setMobileOpen(false)}
            className="block w-full text-center py-3 rounded-md bg-[#00E6A5] hover:bg-[#00cf94] text-[#0A0A0A] font-bold text-sm transition-colors"
          >
            احجز معاد
          </a>
        </div>
      )}
    </header>
  );
}
