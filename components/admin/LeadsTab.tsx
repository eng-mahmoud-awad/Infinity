'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import {
  CheckCircle2,
  Clock,
  Inbox,
  Loader2,
  MessageCircle,
  Search,
  Trash2,
} from 'lucide-react';
import type { LeadItem, LeadStatus } from '@/types/cms';

interface LeadsTabProps {
  leads: LeadItem[];
  onChange: (items: LeadItem[]) => void;
}

function buildWhatsAppReplyUrl(lead: LeadItem): string {
  const digits = (lead.phone || '').replace(/\D/g, '');
  let normalized = digits;
  if (digits.startsWith('01') && digits.length === 11) {
    normalized = `2${digits}`;
  } else if (digits.startsWith('00')) {
    normalized = digits.slice(2);
  }

  const pkgPart = lead.packageName
    ? ` بخصوص "${lead.packageName}"`
    : '';
  const greeting = `أهلاً بك أستاذ ${lead.name} 👋، معك فريق Infinity Studio بخصوص معرض "${lead.showroom}"${pkgPart}. يسعدنا التواصل معك لتفاصيل العرض!`;

  return `https://wa.me/${normalized}?text=${encodeURIComponent(greeting)}`;
}

function formatDateTime(iso: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('ar-EG', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function LeadsTab({ leads, onChange }: LeadsTabProps) {
  const [statusFilter, setStatusFilter] = useState<'ALL' | LeadStatus>('ALL');
  const [search, setSearch] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const unreadCount = leads.filter((l) => l.status === 'NEW').length;
  const contactedCount = leads.filter((l) => l.status === 'CONTACTED').length;

  const filtered = leads.filter((lead) => {
    if (statusFilter !== 'ALL' && lead.status !== statusFilter) return false;
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      lead.name.toLowerCase().includes(q) ||
      lead.showroom.toLowerCase().includes(q) ||
      lead.phone.toLowerCase().includes(q) ||
      (lead.packageName || '').toLowerCase().includes(q)
    );
  });

  const handleStatusToggle = async (lead: LeadItem) => {
    const nextStatus: LeadStatus =
      lead.status === 'NEW' ? 'CONTACTED' : 'NEW';
    setUpdatingId(lead.id);

    try {
      const res = await fetch(`/api/leads/${lead.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'تعذر تحديث الحالة');

      onChange(
        leads.map((item) => (item.id === lead.id ? (data as LeadItem) : item))
      );
      toast.success(
        nextStatus === 'CONTACTED'
          ? 'تم تعليم الطلب كـ (تم التواصل)'
          : 'تمت إعادة الطلب إلى (جديد)'
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'حدث خطأ');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/leads/${id}`, { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'تعذر حذف الرسالة');

      onChange(leads.filter((item) => item.id !== id));
      setConfirmDeleteId(null);
      toast.success('تم حذف الرسالة');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'حدث خطأ أثناء الحذف');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#242424] pb-5">
        <div>
          <span className="font-en text-xs tracking-widest text-[#00E6A5] uppercase">
            LEADS &amp; MESSAGES INBOX
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
            صندوق رسائل وطلبات المعارض
          </h2>
          <p className="text-sm text-[#9A9A9A] mt-1">
            جميع طلبات العملاء الواردة من الموقع مع زر الرد الفوري عبر واتساب.
          </p>
        </div>
      </div>

      {/* Filters & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setStatusFilter('ALL')}
            className={`px-3.5 py-2 rounded-sm text-xs font-bold border transition-colors cursor-pointer ${
              statusFilter === 'ALL'
                ? 'bg-[#00E6A5] text-[#0A0A0A] border-[#00E6A5]'
                : 'bg-[#141414] text-[#9A9A9A] border-[#242424] hover:text-white'
            }`}
          >
            الكل ({leads.length})
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('NEW')}
            className={`px-3.5 py-2 rounded-sm text-xs font-bold border transition-colors cursor-pointer ${
              statusFilter === 'NEW'
                ? 'bg-[#00E6A5] text-[#0A0A0A] border-[#00E6A5]'
                : 'bg-[#141414] text-[#9A9A9A] border-[#242424] hover:text-white'
            }`}
          >
            غير مقروء / جديد ({unreadCount})
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter('CONTACTED')}
            className={`px-3.5 py-2 rounded-sm text-xs font-bold border transition-colors cursor-pointer ${
              statusFilter === 'CONTACTED'
                ? 'bg-[#00E6A5] text-[#0A0A0A] border-[#00E6A5]'
                : 'bg-[#141414] text-[#9A9A9A] border-[#242424] hover:text-white'
            }`}
          >
            تم التواصل ({contactedCount})
          </button>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#9A9A9A] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث بالاسم، المعرض، أو الرقم..."
            className="w-full bg-[#141414] border border-[#242424] focus:border-[#00E6A5] rounded-md pr-9 pl-3 py-2 text-xs text-white placeholder:text-[#5E5E5E] outline-none"
          />
        </div>
      </div>

      {/* Leads List / Table */}
      {filtered.length === 0 ? (
        <div className="rounded-md bg-[#141414] border border-[#242424] py-16 text-center">
          <Inbox className="w-9 h-9 text-[#9A9A9A] mx-auto mb-3" />
          <p className="text-sm font-bold text-white">
            لا توجد طلبات مطابقة للفلتر الحالي
          </p>
          <p className="text-xs text-[#9A9A9A] mt-1">
            ستظهر رسائل نموذج &quot;تواصل معنا&quot; هنا فور إرسالها.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((lead) => (
            <div
              key={lead.id}
              className={`rounded-md bg-[#141414] border p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-colors ${
                lead.status === 'NEW'
                  ? 'border-[#00E6A5]/60'
                  : 'border-[#242424]'
              }`}
            >
              {/* Client Details */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-sm text-[11px] font-bold ${
                      lead.status === 'NEW'
                        ? 'bg-[#00E6A5] text-[#0A0A0A]'
                        : 'bg-[#0A0A0A] border border-[#242424] text-[#9A9A9A]'
                    }`}
                  >
                    {lead.status === 'NEW' ? (
                      <>
                        <Clock className="w-3 h-3" />
                        <span>جديد</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3 h-3 text-[#00E6A5]" />
                        <span>تم التواصل</span>
                      </>
                    )}
                  </span>

                  <h3 className="text-base font-bold text-white">{lead.name}</h3>
                  <span className="text-xs text-[#9A9A9A]">•</span>
                  <span className="text-sm font-semibold text-[#00E6A5]">
                    {lead.showroom}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#9A9A9A]">
                  <span>
                    الواتساب:{' '}
                    <strong className="font-en text-white" dir="ltr">
                      {lead.phone}
                    </strong>
                  </span>
                  {lead.packageName && (
                    <span>
                      الباقة المطلوبة:{' '}
                      <strong className="text-white">{lead.packageName}</strong>
                    </span>
                  )}
                  <span>التاريخ: {formatDateTime(lead.createdAt)}</span>
                </div>

                {lead.message && (
                  <p className="text-xs text-[#C8C8C8] bg-[#0A0A0A] border border-[#242424] rounded-sm px-3 py-2 mt-1 max-w-2xl">
                    {lead.message}
                  </p>
                )}
              </div>

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <a
                  href={buildWhatsAppReplyUrl(lead)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#00E6A5] hover:bg-[#00cf94] text-[#0A0A0A] font-bold text-xs transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>رد عبر واتساب</span>
                </a>

                <button
                  type="button"
                  disabled={updatingId === lead.id}
                  onClick={() => void handleStatusToggle(lead)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#0A0A0A] border border-[#242424] hover:border-[#00E6A5] text-xs font-medium text-white transition-colors cursor-pointer"
                >
                  {updatingId === lead.id ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#00E6A5]" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#00E6A5]" />
                  )}
                  <span>
                    {lead.status === 'NEW' ? 'تم التواصل' : 'إعادة كجديد'}
                  </span>
                </button>

                {confirmDeleteId === lead.id ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={deletingId === lead.id}
                      onClick={() => void handleDelete(lead.id)}
                      className="px-3 py-2 rounded-md bg-red-600 hover:bg-red-500 text-xs font-bold text-white cursor-pointer"
                    >
                      {deletingId === lead.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        'تأكيد الحذف'
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-2.5 py-2 rounded-md bg-[#0A0A0A] border border-[#242424] text-xs text-[#9A9A9A] cursor-pointer"
                    >
                      إلغاء
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(lead.id)}
                    className="p-2 rounded-md bg-[#0A0A0A] border border-[#242424] hover:border-red-500 text-[#9A9A9A] hover:text-red-400 transition-colors cursor-pointer"
                    title="حذف الرسالة"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
