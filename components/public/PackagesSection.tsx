"use client";

import type { PackageItem } from "@/types/cms";
import { formatWhatsAppUrl } from "./utils";

interface PackagesSectionProps {
  packages: PackageItem[];
  whatsapp?: string | null;
  onSelectPackage: (packageName: string) => void;
}

export default function PackagesSection({
  packages,
  whatsapp,
  onSelectPackage,
}: PackagesSectionProps) {
  if (!packages || packages.length === 0) return null;

  return (
    <section id="packages" className="py-24 border-t border-[#242424]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="font-en text-xs tracking-widest text-[#00E6A5] uppercase">
            05 / PACKAGES
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mt-2">
            الباقات
          </h2>
          <p className="text-sm sm:text-base text-[#9A9A9A] mt-2">
            اختار اللي يناسب حجم معرضك، وهنبعتلك عرض سعر مفصّل على واتساب.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 items-stretch">
          {packages.map((pkg, idx) => {
            const isFeatured = pkg.isFeatured;
            const badgeLabel = pkg.badgeText || "الأكثر طلباً";
            const defaultTier = `${String(idx + 1).padStart(2, "0")} / PACKAGE`;

            return (
              <div
                key={pkg.id}
                className={`rounded-md bg-[#141414] p-7 sm:p-8 flex flex-col justify-between relative border ${
                  isFeatured ? "border-[#00E6A5]" : "border-[#242424]"
                }`}
              >
                {isFeatured && (
                  <div className="absolute top-0 left-6 px-3 py-1 bg-[#00E6A5] text-[#0A0A0A] text-xs font-bold rounded-b-sm">
                    {badgeLabel}
                  </div>
                )}

                <div>
                  <span
                    className={`font-en text-xs uppercase tracking-wider ${
                      isFeatured ? "text-[#00E6A5]" : "text-[#9A9A9A]"
                    }`}
                  >
                    {pkg.tierLabel || defaultTier}
                  </span>
                  <h3
                    className={`${
                      isFeatured ? "text-2xl" : "text-xl"
                    } font-bold text-white mt-1.5`}
                  >
                    {pkg.name}
                  </h3>

                  <ul
                    className={`mt-6 space-y-3.5 text-sm ${
                      isFeatured ? "text-white" : "text-[#C8C8C8]"
                    }`}
                  >
                    {(pkg.features || []).map((feature, fIdx) => (
                      <li
                        key={`${pkg.id}-feat-${fIdx}`}
                        className="flex items-start gap-2.5 leading-relaxed"
                      >
                        <span
                          aria-hidden="true"
                          className="text-[#00E6A5] font-bold shrink-0"
                        >
                          —
                        </span>
                        <span
                          className={
                            isFeatured && fIdx === 0 ? "font-bold" : undefined
                          }
                        >
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 space-y-2.5">
                  <button
                    type="button"
                    onClick={() => onSelectPackage(pkg.name)}
                    className={`w-full py-3.5 rounded-md font-bold text-sm transition-colors cursor-pointer ${
                      isFeatured
                        ? "bg-[#00E6A5] hover:bg-[#00cf94] text-[#0A0A0A]"
                        : "border border-[#383838] hover:border-[#00E6A5] hover:text-[#00E6A5] text-white"
                    }`}
                  >
                    اطلب عرض سعر
                  </button>
                  <a
                    href={formatWhatsAppUrl(
                      whatsapp,
                      `أهلاً Infinity Studio، حابب أطلب عرض سعر تفصيلي لـ "${pkg.name}".`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-center text-xs text-[#9A9A9A] hover:text-[#00E6A5] transition-colors py-1"
                  >
                    أو اطلب مباشرة عبر واتساب ↗
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
