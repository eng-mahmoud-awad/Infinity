'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { Globe, Loader2, Phone, Save, Sparkles, Video } from 'lucide-react';
import type { SiteSettings } from '@/types/cms';
import CloudinaryUploader from './CloudinaryUploader';

interface SettingsTabProps {
  settings: SiteSettings;
  onUpdated: (updated: SiteSettings) => void;
}

export default function SettingsTab({ settings, onUpdated }: SettingsTabProps) {
  const [heroHeadline, setHeroHeadline] = useState(settings.heroHeadline || '');
  const [heroSubtitle, setHeroSubtitle] = useState(settings.heroSubtitle || '');
  const [marqueeText, setMarqueeText] = useState(settings.marqueeText || '');
  const [heroVideoUrl, setHeroVideoUrl] = useState(settings.heroVideoUrl || '');
  const [heroPosterUrl, setHeroPosterUrl] = useState(settings.heroPosterUrl || '');
  const [whatsapp, setWhatsapp] = useState(settings.whatsapp || '');
  const [phone, setPhone] = useState(settings.phone || '');
  const [instagram, setInstagram] = useState(settings.instagram || '');
  const [facebook, setFacebook] = useState(settings.facebook || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    if (heroHeadline.trim().length < 2) {
      toast.error('يرجى إدخال العنوان الرئيسي للهيرو');
      return;
    }
    if (marqueeText.trim().length < 2) {
      toast.error('يرجى إدخال نص الشريط المتحرك');
      return;
    }
    if (!heroPosterUrl.trim()) {
      toast.error('يرجى رفع أو إدخال رابط الصورة البديلة (Poster) للهيرو');
      return;
    }
    if (whatsapp.trim().length < 5) {
      toast.error('يرجى إدخال رقم واتساب صحيح');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          heroHeadline: heroHeadline.trim(),
          heroSubtitle: heroSubtitle.trim(),
          marqueeText: marqueeText.trim(),
          heroVideoUrl: heroVideoUrl.trim(),
          heroPosterUrl: heroPosterUrl.trim(),
          whatsapp: whatsapp.trim(),
          phone: phone.trim(),
          instagram: instagram.trim(),
          facebook: facebook.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'فشل حفظ الإعدادات');
      }

      onUpdated(data as SiteSettings);
      toast.success('تم حفظ إعدادات الموقع والهيرو بنجاح');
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
            SITE SETTINGS &amp; HERO
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
            إعدادات الهيرو والتواصل
          </h2>
          <p className="text-sm text-[#9A9A9A] mt-1">
            تحكم في واجهة الموقع الأولى، فيديو الخلفية، الشريط الإخباري، وبيانات التواصل.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-md bg-[#00E6A5] hover:bg-[#00cf94] disabled:opacity-60 text-[#0A0A0A] font-bold text-sm transition-colors cursor-pointer shrink-0"
        >
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>جاري الحفظ...</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>حفظ التغييرات</span>
            </>
          )}
        </button>
      </div>

      {/* Section 1: Hero Typography & Marquee */}
      <div className="rounded-md bg-[#141414] border border-[#242424] p-5 sm:p-6 space-y-5">
        <div className="flex items-center gap-2 border-b border-[#242424] pb-3.5">
          <Sparkles className="w-4 h-4 text-[#00E6A5]" />
          <h3 className="text-base font-bold text-white">نصوص القسم الرئيسي (Hero &amp; Marquee)</h3>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-semibold text-white mb-2">
              العنوان الرئيسي (Hero Headline)
            </label>
            <input
              type="text"
              value={heroHeadline}
              onChange={(e) => setHeroHeadline(e.target.value)}
              placeholder="بنحول معرضك لبراند بيبيع"
              className="w-full bg-[#0A0A0A] border border-[#242424] focus:border-[#00E6A5] rounded-md px-3.5 py-2.5 text-sm text-white placeholder:text-[#5E5E5E] outline-none transition-colors"
            />
            <p className="text-[11px] text-[#9A9A9A] mt-1">
              يظهر بخط عريض في أعلى الصفحة مع النقطة الخضراء المربعة.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-white mb-2">
              العنوان الفرعي / الوصف المختصر
            </label>
            <input
              type="text"
              value={heroSubtitle}
              onChange={(e) => setHeroSubtitle(e.target.value)}
              placeholder="INFINITY STUDIO — FURNITURE MEDIA & WEB"
              className="w-full bg-[#0A0A0A] border border-[#242424] focus:border-[#00E6A5] rounded-md px-3.5 py-2.5 text-sm text-white placeholder:text-[#5E5E5E] outline-none transition-colors"
            />
            <p className="text-[11px] text-[#9A9A9A] mt-1">
              وصف تعريفي يظهر في واجهة الهيرو.
            </p>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-white mb-2">
            نص الشريط المتحرك (Marquee Strip)
          </label>
          <input
            type="text"
            value={marqueeText}
            onChange={(e) => setMarqueeText(e.target.value)}
            placeholder="تصوير معارض • هويات بصرية • مواقع إلكترونية • فيديو ريلز • INFINITY STUDIO"
            className="w-full bg-[#0A0A0A] border border-[#242424] focus:border-[#00E6A5] rounded-md px-3.5 py-2.5 text-sm text-white placeholder:text-[#5E5E5E] outline-none transition-colors"
          />
          <p className="text-[11px] text-[#9A9A9A] mt-1">
            افصل بين العبارات بعلامة (•) لعرضها بشكل متناسق في الشريط الأفقي المتحرك.
          </p>
        </div>
      </div>

      {/* Section 2: Hero Background Video & Poster */}
      <div className="rounded-md bg-[#141414] border border-[#242424] p-5 sm:p-6 space-y-5">
        <div className="flex items-center gap-2 border-b border-[#242424] pb-3.5">
          <Video className="w-4 h-4 text-[#00E6A5]" />
          <h3 className="text-base font-bold text-white">
            وسائط الهيرو (فيديو الخلفية والصورة البديلة)
          </h3>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <CloudinaryUploader
            label="فيديو خلفية الهيرو (اختياري — MP4 / WebM)"
            value={heroVideoUrl}
            onChange={setHeroVideoUrl}
            resourceType="video"
            folder="infinity-studio/hero"
            allowClear={true}
            helperText="يعمل تلقائياً بدون صوت (Autoplay Muted Loop). اتركه فارغاً للاكتفاء بالصورة الثابتة."
          />

          <CloudinaryUploader
            label="صورة الهيرو الأساسية / الغلاف البديل (Poster)"
            value={heroPosterUrl}
            onChange={setHeroPosterUrl}
            resourceType="image"
            folder="infinity-studio/hero"
            allowClear={false}
            helperText="تظهر أثناء تحميل الفيديو أو كصورة رئيسية عند عدم وجود فيديو."
          />
        </div>
      </div>

      {/* Section 3: Contact & Social Links */}
      <div className="rounded-md bg-[#141414] border border-[#242424] p-5 sm:p-6 space-y-5">
        <div className="flex items-center gap-2 border-b border-[#242424] pb-3.5">
          <Globe className="w-4 h-4 text-[#00E6A5]" />
          <h3 className="text-base font-bold text-white">أرقام التواصل والسوشيال ميديا</h3>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-semibold text-white mb-2">
              رقم واتساب لاستقبال الطلبات (بالكود الدولي بدون +)
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-[#9A9A9A] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                dir="ltr"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="201000000000"
                className="w-full bg-[#0A0A0A] border border-[#242424] focus:border-[#00E6A5] rounded-md pr-10 pl-3.5 py-2.5 text-sm text-white placeholder:text-[#5E5E5E] outline-none transition-colors text-left font-en"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-white mb-2">
              رقم الهاتف للعرض والاتصال المباشر
            </label>
            <input
              type="text"
              dir="ltr"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+20 100 000 0000"
              className="w-full bg-[#0A0A0A] border border-[#242424] focus:border-[#00E6A5] rounded-md px-3.5 py-2.5 text-sm text-white placeholder:text-[#5E5E5E] outline-none transition-colors text-left font-en"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white mb-2">
              رابط صفحة إنستجرام (Instagram)
            </label>
            <input
              type="url"
              dir="ltr"
              value={instagram}
              onChange={(e) => setInstagram(e.target.value)}
              placeholder="https://instagram.com/infinitystudio"
              className="w-full bg-[#0A0A0A] border border-[#242424] focus:border-[#00E6A5] rounded-md px-3.5 py-2.5 text-sm text-white placeholder:text-[#5E5E5E] outline-none transition-colors text-left font-en"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white mb-2">
              رابط صفحة فيسبوك (Facebook)
            </label>
            <input
              type="url"
              dir="ltr"
              value={facebook}
              onChange={(e) => setFacebook(e.target.value)}
              placeholder="https://facebook.com/infinitystudio"
              className="w-full bg-[#0A0A0A] border border-[#242424] focus:border-[#00E6A5] rounded-md px-3.5 py-2.5 text-sm text-white placeholder:text-[#5E5E5E] outline-none transition-colors text-left font-en"
            />
          </div>
        </div>
      </div>
    </form>
  );
}
