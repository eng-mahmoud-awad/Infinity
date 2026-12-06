'use client';

import { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { ArrowLeftRight, Loader2, Save, Sparkles } from 'lucide-react';
import type { SiteSettings } from '@/types/cms';
import CloudinaryUploader from './CloudinaryUploader';

interface BeforeAfterTabProps {
  settings: SiteSettings;
  onUpdated: (updated: SiteSettings) => void;
}

export default function BeforeAfterTab({
  settings,
  onUpdated,
}: BeforeAfterTabProps) {
  const [beforeImageUrl, setBeforeImageUrl] = useState(
    settings.beforeImageUrl || ''
  );
  const [afterImageUrl, setAfterImageUrl] = useState(
    settings.afterImageUrl || ''
  );
  const [beforeLabel, setBeforeLabel] = useState(
    settings.beforeLabel || 'قبل (تصوير موبايل)'
  );
  const [afterLabel, setAfterLabel] = useState(
    settings.afterLabel || 'بعد Infinity'
  );
  const [sliderPercent, setSliderPercent] = useState(50);
  const [saving, setSaving] = useState(false);

  const previewRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const updateSliderFromClientX = (clientX: number) => {
    const el = previewRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const raw = ((clientX - rect.left) / rect.width) * 100;
    setSliderPercent(Math.max(5, Math.min(95, raw)));
  };

  const handleSwap = () => {
    const prevBefore = beforeImageUrl;
    setBeforeImageUrl(afterImageUrl);
    setAfterImageUrl(prevBefore);
    toast.success('تم تبديل صورتي قبل وبعد — اضغط حفظ لاعتماد التغيير');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!beforeImageUrl.trim() || !afterImageUrl.trim()) {
      toast.error('يرجى تحديد صورتي المقارنة (قبل وبعد)');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          beforeImageUrl: beforeImageUrl.trim(),
          afterImageUrl: afterImageUrl.trim(),
          beforeLabel: beforeLabel.trim() || 'قبل (تصوير موبايل)',
          afterLabel: afterLabel.trim() || 'بعد Infinity',
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'فشل حفظ صور المقارنة');

      onUpdated(data as SiteSettings);
      toast.success('تم تحديث قسم (قبل وبعد) بنجاح');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'حدث خطأ أثناء الحفظ');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#242424] pb-5">
        <div>
          <span className="font-en text-xs tracking-widest text-[#00E6A5] uppercase">
            BEFORE &amp; AFTER MANAGER
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
            مقارنة قبل وبعد التصوير
          </h2>
          <p className="text-sm text-[#9A9A9A] mt-1">
            ارفع صورة قبل الإضاءة/المعالجة وصورة النتيجة النهائية لإظهار الفرق للعملاء.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleSwap}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md bg-[#141414] border border-[#242424] hover:border-[#00E6A5] text-xs font-medium text-white transition-colors cursor-pointer"
          >
            <ArrowLeftRight className="w-3.5 h-3.5 text-[#00E6A5]" />
            <span>تبديل الصورتين</span>
          </button>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-md bg-[#00E6A5] hover:bg-[#00cf94] disabled:opacity-60 text-[#0A0A0A] font-bold text-sm transition-colors cursor-pointer"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>جاري الحفظ...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>حفظ المقارنة</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Uploaders + Labels */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="rounded-md bg-[#141414] border border-[#242424] p-5 space-y-4">
          <CloudinaryUploader
            label="صورة (قبل) — التصوير العادي"
            value={beforeImageUrl}
            onChange={setBeforeImageUrl}
            resourceType="image"
            folder="infinity-studio/before-after"
            allowClear={false}
          />
          <div>
            <label className="block text-xs font-semibold text-white mb-1.5">
              تسمية شارة (قبل)
            </label>
            <input
              type="text"
              value={beforeLabel}
              onChange={(e) => setBeforeLabel(e.target.value)}
              placeholder="قبل (تصوير موبايل)"
              className="w-full bg-[#0A0A0A] border border-[#242424] focus:border-[#00E6A5] rounded-md px-3.5 py-2 text-sm text-white outline-none"
            />
          </div>
        </div>

        <div className="rounded-md bg-[#141414] border border-[#242424] p-5 space-y-4">
          <CloudinaryUploader
            label="صورة (بعد) — نتيجة Infinity الاحترافية"
            value={afterImageUrl}
            onChange={setAfterImageUrl}
            resourceType="image"
            folder="infinity-studio/before-after"
            allowClear={false}
          />
          <div>
            <label className="block text-xs font-semibold text-white mb-1.5">
              تسمية شارة (بعد)
            </label>
            <input
              type="text"
              value={afterLabel}
              onChange={(e) => setAfterLabel(e.target.value)}
              placeholder="بعد Infinity"
              className="w-full bg-[#0A0A0A] border border-[#242424] focus:border-[#00E6A5] rounded-md px-3.5 py-2 text-sm text-white outline-none"
            />
          </div>
        </div>
      </div>

      {/* Live Interactive Preview */}
      {beforeImageUrl && afterImageUrl && (
        <div className="rounded-md bg-[#141414] border border-[#242424] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#00E6A5]" />
              <h3 className="text-sm font-bold text-white">
                معاينة حية للسلايدر التفاعلي
              </h3>
            </div>
            <span className="text-xs text-[#9A9A9A]">
              اسحب الفاصل الأخضر للتجربة
            </span>
          </div>

          <div
            ref={previewRef}
            onMouseDown={(e) => {
              draggingRef.current = true;
              updateSliderFromClientX(e.clientX);
            }}
            onMouseMove={(e) => {
              if (draggingRef.current) updateSliderFromClientX(e.clientX);
            }}
            onMouseUp={() => {
              draggingRef.current = false;
            }}
            onMouseLeave={() => {
              draggingRef.current = false;
            }}
            onTouchStart={(e) => {
              draggingRef.current = true;
              updateSliderFromClientX(e.touches[0].clientX);
            }}
            onTouchMove={(e) => {
              if (draggingRef.current) updateSliderFromClientX(e.touches[0].clientX);
            }}
            onTouchEnd={() => {
              draggingRef.current = false;
            }}
            className="relative aspect-[16/9] max-h-[420px] w-full rounded-md overflow-hidden border border-[#242424] bg-[#0A0A0A] select-none cursor-ew-resize"
          >
            {/* After Layer */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={afterImageUrl}
              alt={afterLabel}
              className="w-full h-full object-cover pointer-events-none"
            />
            <span className="absolute top-3 left-3 z-10 px-3 py-1 bg-[#00E6A5] text-[#0A0A0A] text-xs font-bold rounded-sm">
              {afterLabel || 'بعد Infinity'}
            </span>

            {/* Before Clipped Layer */}
            <div
              className="absolute inset-0 overflow-hidden pointer-events-none"
              style={{ clipPath: `inset(0 0 0 ${sliderPercent}%)` }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={beforeImageUrl}
                alt={beforeLabel}
                className="w-full h-full object-cover"
              />
              <span className="absolute top-3 right-3 z-10 px-3 py-1 bg-[#0A0A0A]/90 border border-[#242424] text-white text-xs font-bold rounded-sm">
                {beforeLabel || 'قبل'}
              </span>
            </div>

            {/* Handle */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-[#00E6A5] z-20 pointer-events-none"
              style={{ left: `${sliderPercent}%` }}
            >
              <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-9 h-9 rounded-full bg-[#00E6A5] text-[#0A0A0A] border-2 border-[#0A0A0A] flex items-center justify-center font-bold text-xs">
                ↔
              </div>
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
