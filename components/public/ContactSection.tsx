"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import type { PackageItem, SiteSettings } from "@/types/cms";
import { formatWhatsAppUrl } from "./utils";

const contactFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "يرجى كتابة الاسم (حرفين على الأقل)")
    .max(100, "الاسم طويل جداً"),
  showroom: z
    .string()
    .trim()
    .min(2, "يرجى كتابة اسم المعرض")
    .max(120, "اسم المعرض طويل جداً"),
  phone: z
    .string()
    .trim()
    .min(8, "يرجى إدخال رقم واتساب صحيح")
    .max(20, "رقم الواتساب غير صحيح")
    .regex(/^[0-9+\s()-]+$/, "يرجى إدخال أرقام صحيحة لرقم الواتساب"),
  packageName: z.string().optional(),
});

type ContactFormValues = z.infer<typeof contactFormSchema>;

interface ContactSectionProps {
  settings: SiteSettings;
  packages: PackageItem[];
  selectedPackage: string;
  onPackageChange: (packageName: string) => void;
}

export default function ContactSection({
  settings,
  packages,
  selectedPackage,
  onPackageChange,
}: ContactSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReduced = useReducedMotion();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: "",
      showroom: "",
      phone: "",
      packageName: selectedPackage || "",
    },
  });

  useEffect(() => {
    setValue("packageName", selectedPackage || "");
  }, [selectedPackage, setValue]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 24,
    mass: 0.35,
  });

  // Gentle upward parallax reveal for the Contact mascot & card
  const mascotRevealY = useTransform(
    smoothProgress,
    [0, 1],
    prefersReduced ? [0, 0] : [45, -18]
  );

  const onSubmit = async (values: ContactFormValues) => {
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: values.name,
          showroom: values.showroom,
          phone: values.phone,
          packageName: values.packageName || "",
        }),
      });

      if (!response.ok) {
        const errBody = await response.json().catch(() => null);
        throw new Error(
          errBody?.error || "تعذر إرسال الطلب حالياً، يرجى المحاولة مرة أخرى."
        );
      }

      toast.success(
        `أهلاً يا ${values.name}! استلمنا طلب "${values.showroom}" وهنتواصل معاك قريباً.`
      );
      reset({
        name: "",
        showroom: "",
        phone: "",
        packageName: "",
      });
      onPackageChange("");
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "حدث خطأ غير متوقع، يرجى المحاولة مرة أخرى.";
      toast.error(message);
    }
  };

  const displayPhone = settings.phone || settings.whatsapp || "+20 100 000 0000";
  const igHref = settings.instagram
    ? settings.instagram.startsWith("http")
      ? settings.instagram
      : `https://instagram.com/${settings.instagram.replace(/^@/, "")}`
    : "https://instagram.com";
  const igLabel = settings.instagram
    ? settings.instagram.startsWith("http")
      ? "@infinity.studio"
      : settings.instagram.startsWith("@")
        ? settings.instagram
        : `@${settings.instagram}`
    : "@infinity.studio";

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="py-24 border-t border-[#242424] overflow-hidden"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-10 items-center">
          {/* Right (7 cols in RTL): Validated Lead Capture Form */}
          <div className="lg:col-span-7">
            <span className="font-en text-xs tracking-widest text-[#00E6A5] uppercase">
              06 / CONTACT
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mt-1 mb-2">
              تواصل معنا
            </h2>
            <p className="text-sm text-[#9A9A9A] mb-6">
              اكتب بيانات معرضك وهيتواصل معاك فريق Infinity Studio بخطة مناسبة وعرض سعر مفصل.
            </p>

            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="space-y-4"
            >
              <div>
                <label htmlFor="lead-name" className="sr-only">
                  الاسم
                </label>
                <input
                  id="lead-name"
                  type="text"
                  placeholder="الاسم"
                  autoComplete="name"
                  {...register("name")}
                  className="w-full px-4 py-3.5 rounded-md bg-[#141414] border border-[#242424] focus:border-[#00E6A5] focus:outline-none text-white placeholder:text-[#7A7A7A] text-sm transition-colors"
                />
                {errors.name && (
                  <p className="mt-1 text-xs text-red-400">
                    {errors.name.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="lead-showroom" className="sr-only">
                  اسم المعرض
                </label>
                <input
                  id="lead-showroom"
                  type="text"
                  placeholder="اسم المعرض"
                  {...register("showroom")}
                  className="w-full px-4 py-3.5 rounded-md bg-[#141414] border border-[#242424] focus:border-[#00E6A5] focus:outline-none text-white placeholder:text-[#7A7A7A] text-sm transition-colors"
                />
                {errors.showroom && (
                  <p className="mt-1 text-xs text-red-400">
                    {errors.showroom.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="lead-phone" className="sr-only">
                  رقم الواتساب
                </label>
                <input
                  id="lead-phone"
                  type="tel"
                  dir="ltr"
                  placeholder="رقم الواتساب (01xxxxxxxxx)"
                  autoComplete="tel"
                  {...register("phone")}
                  className="w-full px-4 py-3.5 rounded-md bg-[#141414] border border-[#242424] focus:border-[#00E6A5] focus:outline-none text-white placeholder:text-[#7A7A7A] text-sm font-en text-right transition-colors"
                />
                {errors.phone && (
                  <p className="mt-1 text-xs text-red-400">
                    {errors.phone.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="lead-package" className="sr-only">
                  الباقة المطلوبة (اختياري)
                </label>
                <select
                  id="lead-package"
                  {...register("packageName", {
                    onChange: (e) => onPackageChange(e.target.value),
                  })}
                  className="w-full px-4 py-3.5 rounded-md bg-[#141414] border border-[#242424] focus:border-[#00E6A5] focus:outline-none text-white text-sm transition-colors"
                >
                  <option value="" className="bg-[#141414] text-[#9A9A9A]">
                    اختار الباقة (اختياري)
                  </option>
                  {packages.map((pkg) => (
                    <option
                      key={pkg.id}
                      value={pkg.name}
                      className="bg-[#141414] text-white"
                    >
                      {pkg.name}
                    </option>
                  ))}
                  <option
                    value="استشارة مخصصة للمعرض"
                    className="bg-[#141414] text-white"
                  >
                    استشارة مخصصة للمعرض
                  </option>
                </select>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 rounded-md bg-[#00E6A5] hover:bg-[#00cf94] disabled:opacity-60 text-[#0A0A0A] font-bold text-base transition-colors cursor-pointer"
              >
                {isSubmitting ? "جاري الإرسال..." : "ابعتلنا دلوقتي"}
              </button>
            </form>
          </div>

          {/* Left (5 cols in RTL): Direct Contact Matte Card + Pointing Chibi Ninja Mascot */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="rounded-md bg-[#141414] border border-[#242424] p-6 sm:p-7 space-y-5">
              <div className="space-y-3 text-sm">
                <h3 className="text-lg font-bold text-white mb-2">
                  التواصل المباشر
                </h3>

                <a
                  href={formatWhatsAppUrl(
                    settings.whatsapp || settings.phone,
                    "أهلاً Infinity Studio، حابب أحجز موعد لمناقشة تصوير وموقع معرضي."
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3.5 rounded-md bg-[#0A0A0A] border border-[#242424] hover:border-[#00E6A5] transition-colors"
                >
                  <span className="text-[#9A9A9A] font-en">WhatsApp</span>
                  <span className="font-en text-[#00E6A5] font-bold" dir="ltr">
                    {displayPhone}
                  </span>
                </a>

                <a
                  href={igHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3.5 rounded-md bg-[#0A0A0A] border border-[#242424] hover:border-[#00E6A5] transition-colors"
                >
                  <span className="text-[#9A9A9A] font-en">Instagram</span>
                  <span className="font-en text-white" dir="ltr">
                    {igLabel}
                  </span>
                </a>
              </div>

              {/* Pointing Chibi Ninja Mascot with Gentle Upward Parallax Reveal */}
              <motion.div
                style={{ y: mascotRevealY }}
                className="flex items-center gap-4 pt-4 border-t border-[#242424] will-change-transform"
              >
                <div className="relative w-24 h-24 sm:w-28 sm:h-28 shrink-0">
                  <Image
                    src="/mascots/ninja-contact.png"
                    alt="نينجا إنفينيتي ستوديو يرحب بتواصلك"
                    width={180}
                    height={180}
                    sizes="(max-width: 640px) 96px, 112px"
                    className="w-full h-full object-contain mascot-float select-none pointer-events-none"
                  />
                </div>
                <p className="text-xs sm:text-sm text-[#9A9A9A] leading-relaxed">
                  فريق <strong className="text-white font-en">Infinity</strong>{" "}
                  جاهز يزور معرضك ويعملك خطة تصوير وموقع كامل في أسرع وقت.
                </p>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
