'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { ArrowUpLeft, Eye, EyeOff, Loader2, Lock, Mail, ShieldCheck } from 'lucide-react';

const adminLoginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'البريد الإلكتروني مطلوب')
    .email('يرجى إدخال بريد إلكتروني صحيح'),
  password: z.string().min(1, 'كلمة المرور مطلوبة'),
});

type AdminLoginValues = z.infer<typeof adminLoginSchema>;

function LoginCard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AdminLoginValues>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (values: AdminLoginValues) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        toast.error(data?.error || 'بيانات الدخول غير صحيحة');
        return;
      }

      toast.success('تم تسجيل الدخول بنجاح');
      const nextUrl = searchParams.get('from') || '/admin';
      router.replace(nextUrl.startsWith('/admin') ? nextUrl : '/admin');
      router.refresh();
    } catch {
      toast.error('تعذر الاتصال بالخادم، حاول مرة أخرى');
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] flex flex-col justify-between px-4 py-8 sm:px-6">
      {/* Top Bar */}
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative w-9 h-9 rounded-md bg-[#141414] border border-[#242424] flex items-center justify-center overflow-hidden">
            <Image
              src="/logo.png"
              alt="Infinity Studio"
              width={28}
              height={28}
              className="object-contain"
            />
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-en text-base font-bold tracking-tight text-white">
              infinity
            </span>
            <span className="font-en text-[10px] tracking-[0.2em] text-[#9A9A9A]">
              ADMIN CMS
            </span>
          </div>
        </Link>

        <Link
          href="/"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#141414] border border-[#242424] hover:border-[#00E6A5] text-xs font-medium text-[#9A9A9A] hover:text-white transition-colors"
        >
          <span>العودة للموقع</span>
          <ArrowUpLeft className="w-3.5 h-3.5 text-[#00E6A5]" />
        </Link>
      </div>

      {/* Main Card */}
      <div className="w-full max-w-md mx-auto my-8">
        <div className="rounded-md bg-[#141414] border border-[#242424] p-6 sm:p-8">
          <div className="flex items-center gap-2.5 text-xs text-[#00E6A5] font-medium mb-3">
            <ShieldCheck className="w-4 h-4" />
            <span className="font-en tracking-widest uppercase">INFINITY STUDIO CMS</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            تسجيل دخول الإدارة<span className="inline-block w-2.5 h-2.5 bg-[#00E6A5] mr-1.5 align-baseline" />
          </h1>
          <p className="text-sm text-[#9A9A9A] mt-2">
            أدخل بيانات المسؤول لإدارة محتوى الموقع، الأعمال، والرسائل الواردة.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-5" noValidate>
            {/* Email */}
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold text-white mb-2"
              >
                البريد الإلكتروني
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#9A9A9A] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-email"
                  type="email"
                  dir="ltr"
                  autoComplete="email"
                  placeholder="admin@infinitystudio.eg"
                  {...register('email')}
                  className="w-full bg-[#0A0A0A] border border-[#242424] focus:border-[#00E6A5] rounded-md pr-10 pl-3.5 py-2.5 text-sm text-white placeholder:text-[#5E5E5E] outline-none transition-colors text-left font-en"
                />
              </div>
              {errors.email && (
                <p className="mt-1.5 text-xs text-red-400">{errors.email.message}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold text-white mb-2"
              >
                كلمة المرور
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#9A9A9A] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  dir="ltr"
                  autoComplete="current-password"
                  placeholder="••••••••••••"
                  {...register('password')}
                  className="w-full bg-[#0A0A0A] border border-[#242424] focus:border-[#00E6A5] rounded-md pr-10 pl-10 py-2.5 text-sm text-white placeholder:text-[#5E5E5E] outline-none transition-colors text-left font-en"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9A9A9A] hover:text-white transition-colors"
                  aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1.5 text-xs text-red-400">{errors.password.message}</p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 px-5 rounded-md bg-[#00E6A5] hover:bg-[#00cf94] disabled:opacity-60 disabled:cursor-not-allowed text-[#0A0A0A] font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>جاري التحقق...</span>
                </>
              ) : (
                <span>دخول لوحة التحكم</span>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Footer */}
      <div className="max-w-5xl w-full mx-auto text-center text-xs text-[#9A9A9A]">
        <span className="font-en">Infinity Studio</span> — نظام إدارة المحتوى المحمي
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center">
          <Loader2 className="w-6 h-6 text-[#00E6A5] animate-spin" />
        </div>
      }
    >
      <LoginCard />
    </Suspense>
  );
}
