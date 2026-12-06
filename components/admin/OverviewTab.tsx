'use client';

import {
  ArrowLeft,
  Briefcase,
  CheckCircle2,
  Clock,
  FolderKanban,
  Inbox,
  Layers,
  Package,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import type { LeadItem } from '@/types/cms';

export type AdminTabId =
  | 'overview'
  | 'settings'
  | 'services'
  | 'demo'
  | 'portfolio'
  | 'before-after'
  | 'packages'
  | 'leads';

interface OverviewTabProps {
  portfolioCount: number;
  servicesCount: number;
  packagesCount: number;
  demoCount: number;
  leads: LeadItem[];
  onNavigate: (tab: AdminTabId) => void;
}

function formatArabicDate(iso: string) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('ar-EG', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function OverviewTab({
  portfolioCount,
  servicesCount,
  packagesCount,
  demoCount,
  leads,
  onNavigate,
}: OverviewTabProps) {
  const unreadCount = leads.filter((l) => l.status === 'NEW').length;
  const recentLeads = leads.slice(0, 5);

  const stats = [
    {
      label: 'إجمالي المشاريع',
      value: portfolioCount,
      sub: 'صور وفيديوهات ريلز',
      icon: FolderKanban,
      tab: 'portfolio' as AdminTabId,
      highlight: false,
    },
    {
      label: 'الخدمات النشطة',
      value: servicesCount,
      sub: 'معروضة في الصفحة الرئيسية',
      icon: Briefcase,
      tab: 'services' as AdminTabId,
      highlight: false,
    },
    {
      label: 'إجمالي طلبات العملاء',
      value: leads.length,
      sub: 'رسائل نموذج التواصل',
      icon: Inbox,
      tab: 'leads' as AdminTabId,
      highlight: false,
    },
    {
      label: 'رسائل غير مقروءة',
      value: unreadCount,
      sub: unreadCount > 0 ? 'بانتظار المتابعة عبر واتساب' : 'تمت متابعة جميع الطلبات',
      icon: Clock,
      tab: 'leads' as AdminTabId,
      highlight: unreadCount > 0,
    },
  ];

  const quickLinks: {
    title: string;
    desc: string;
    tab: AdminTabId;
    icon: typeof SlidersHorizontal;
    meta: string;
  }[] = [
    {
      title: 'إعدادات الموقع والهيرو',
      desc: 'تعديل العنوان الرئيسي، فيديو الخلفية، والشريط المتحرك وروابط التواصل.',
      tab: 'settings',
      icon: SlidersHorizontal,
      meta: 'Hero & Socials',
    },
    {
      title: 'معرض الأعمال والريلز',
      desc: 'رفع صور المعارض أو فيديوهات MP4/WebM مباشرة عبر Cloudinary.',
      tab: 'portfolio',
      icon: FolderKanban,
      meta: `${portfolioCount} عنصر`,
    },
    {
      title: 'ديمو كتالوج المعارض',
      desc: 'إدارة الغرف التفاعلية والأسعار وعينات ألوان القماش.',
      tab: 'demo',
      icon: Layers,
      meta: `${demoCount} غرفة`,
    },
    {
      title: 'مقارنة قبل وبعد',
      desc: 'تحديث صور المقارنة التفاعلية لإبراز جودة التصوير والإضاءة.',
      tab: 'before-after',
      icon: Sparkles,
      meta: 'Slider',
    },
    {
      title: 'إدارة الباقات',
      desc: 'تعديل الباقات ومميزاتها وتحديد الباقة الأكثر طلباً.',
      tab: 'packages',
      icon: Package,
      meta: `${packagesCount} باقات`,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#242424] pb-5">
        <div>
          <span className="font-en text-xs tracking-widest text-[#00E6A5] uppercase">
            DASHBOARD OVERVIEW
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
            نظرة عامة على المنصة
          </h2>
          <p className="text-sm text-[#9A9A9A] mt-1">
            أي تعديل تحفظه هنا ينعكس فوراً على الموقع الحي للزوار.
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <button
              key={stat.label}
              type="button"
              onClick={() => onNavigate(stat.tab)}
              className={`text-right rounded-md bg-[#141414] border p-5 transition-colors cursor-pointer group ${
                stat.highlight
                  ? 'border-[#00E6A5]'
                  : 'border-[#242424] hover:border-[#3A3A3A]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#9A9A9A]">
                  {stat.label}
                </span>
                <div
                  className={`w-9 h-9 rounded-md flex items-center justify-center border ${
                    stat.highlight
                      ? 'bg-[#00E6A5] text-[#0A0A0A] border-[#00E6A5]'
                      : 'bg-[#0A0A0A] text-[#00E6A5] border-[#242424]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-4 flex items-baseline justify-between">
                <span className="font-en text-3xl font-bold text-white">
                  {stat.value}
                </span>
                <span className="text-xs text-[#00E6A5] opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                  <span>فتح</span>
                  <ArrowLeft className="w-3 h-3" />
                </span>
              </div>
              <p className="text-xs text-[#9A9A9A] mt-2">{stat.sub}</p>
            </button>
          );
        })}
      </div>

      {/* Two Column Section: Recent Leads + Quick Links */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Recent Leads (7 cols) */}
        <div className="lg:col-span-7 rounded-md bg-[#141414] border border-[#242424] p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#242424]">
              <div>
                <h3 className="text-base font-bold text-white">أحدث رسائل العملاء</h3>
                <p className="text-xs text-[#9A9A9A] mt-0.5">
                  آخر الطلبات المسجلة من نموذج حجز المواعيد والباقات
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('leads')}
                className="px-3 py-1.5 rounded-sm bg-[#0A0A0A] border border-[#242424] hover:border-[#00E6A5] text-xs font-medium text-white flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>كل الرسائل</span>
                <ArrowLeft className="w-3.5 h-3.5 text-[#00E6A5]" />
              </button>
            </div>

            {recentLeads.length === 0 ? (
              <div className="py-12 text-center">
                <Inbox className="w-8 h-8 text-[#9A9A9A] mx-auto mb-2.5" />
                <p className="text-sm font-medium text-white">لا توجد رسائل واردة بعد</p>
                <p className="text-xs text-[#9A9A9A] mt-1">
                  ستظهر طلبات العملاء هنا فور إرسالها من الموقع.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#242424] mt-2">
                {recentLeads.map((lead) => (
                  <div
                    key={lead.id}
                    className="py-3.5 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white">
                          {lead.name}
                        </span>
                        <span className="text-xs text-[#9A9A9A]">• {lead.showroom}</span>
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-xs text-[#9A9A9A]">
                        <span className="font-en" dir="ltr">
                          {lead.phone}
                        </span>
                        {lead.packageName && (
                          <span className="text-[#00E6A5]">{lead.packageName}</span>
                        )}
                        <span>{formatArabicDate(lead.createdAt)}</span>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-sm text-[11px] font-bold ${
                        lead.status === 'NEW'
                          ? 'bg-[#00E6A5] text-[#0A0A0A]'
                          : 'bg-[#0A0A0A] border border-[#242424] text-[#9A9A9A]'
                      }`}
                    >
                      {lead.status === 'NEW' ? (
                        <>
                          <span>جديد</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-3 h-3 text-[#00E6A5]" />
                          <span>تم التواصل</span>
                        </>
                      )}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Quick Links (5 cols) */}
        <div className="lg:col-span-5 rounded-md bg-[#141414] border border-[#242424] p-5 sm:p-6">
          <div className="pb-4 border-b border-[#242424]">
            <h3 className="text-base font-bold text-white">وصول سريع للأقسام</h3>
            <p className="text-xs text-[#9A9A9A] mt-0.5">
              تحكم كامل بجميع أقسام الصفحة الرئيسية
            </p>
          </div>

          <div className="mt-3 space-y-2.5">
            {quickLinks.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.tab}
                  type="button"
                  onClick={() => onNavigate(item.tab)}
                  className="w-full text-right p-3.5 rounded-md bg-[#0A0A0A] border border-[#242424] hover:border-[#00E6A5] flex items-start justify-between gap-3 transition-colors cursor-pointer group"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-sm bg-[#141414] border border-[#242424] flex items-center justify-center text-[#00E6A5] shrink-0 mt-0.5">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white group-hover:text-[#00E6A5] transition-colors">
                        {item.title}
                      </div>
                      <p className="text-xs text-[#9A9A9A] mt-0.5 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                  <span className="font-en text-[11px] text-[#9A9A9A] shrink-0">
                    {item.meta}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
