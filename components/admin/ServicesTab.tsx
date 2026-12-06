'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import {
  ArrowDown,
  ArrowUp,
  Briefcase,
  Check,
  Edit3,
  Loader2,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type { ServiceItem } from '@/types/cms';
import CloudinaryUploader from './CloudinaryUploader';

interface ServicesTabProps {
  services: ServiceItem[];
  onChange: (items: ServiceItem[]) => void;
}

interface ServiceFormState {
  title: string;
  description: string;
  tag: string;
  badge: string;
  imageUrl: string;
}

const EMPTY_FORM: ServiceFormState = {
  title: '',
  description: '',
  tag: '',
  badge: '',
  imageUrl: '',
};

export default function ServicesTab({ services, onChange }: ServicesTabProps) {
  const [editingId, setEditingId] = useState<string | 'new' | null>(null);
  const [form, setForm] = useState<ServiceFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [reordering, setReordering] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const sorted = [...services].sort((a, b) => a.order - b.order);

  const openCreate = () => {
    const nextIdx = String(sorted.length + 1).padStart(2, '0');
    setForm({
      title: '',
      description: '',
      tag: `${nextIdx} / SERVICE`,
      badge: '',
      imageUrl: '',
    });
    setEditingId('new');
  };

  const openEdit = (item: ServiceItem) => {
    setForm({
      title: item.title,
      description: item.description,
      tag: item.tag || '',
      badge: item.badge || '',
      imageUrl: item.imageUrl,
    });
    setEditingId(item.id);
  };

  const closeForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (form.title.trim().length < 2) {
      toast.error('عنوان الخدمة مطلوب (حرفين على الأقل)');
      return;
    }
    if (form.description.trim().length < 3) {
      toast.error('وصف الخدمة مطلوب');
      return;
    }
    if (!form.imageUrl.trim()) {
      toast.error('يرجى رفع صورة المعاينة للخدمة أو إدخال رابطها');
      return;
    }

    setSaving(true);
    try {
      if (editingId === 'new') {
        const res = await fetch('/api/services', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: form.title.trim(),
            description: form.description.trim(),
            tag: form.tag.trim(),
            badge: form.badge.trim(),
            imageUrl: form.imageUrl.trim(),
            order: sorted.length,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || 'فشل إضافة الخدمة');

        onChange([...sorted, data as ServiceItem]);
        toast.success('تمت إضافة الخدمة بنجاح');
      } else if (editingId) {
        const res = await fetch(`/api/services/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: form.title.trim(),
            description: form.description.trim(),
            tag: form.tag.trim(),
            badge: form.badge.trim(),
            imageUrl: form.imageUrl.trim(),
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || 'فشل تحديث الخدمة');

        onChange(
          sorted.map((s) => (s.id === editingId ? (data as ServiceItem) : s))
        );
        toast.success('تم تحديث الخدمة بنجاح');
      }
      closeForm();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'حدث خطأ أثناء الحفظ');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/services/${id}`, { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'فشل حذف الخدمة');

      onChange(sorted.filter((s) => s.id !== id));
      setConfirmDeleteId(null);
      if (editingId === id) closeForm();
      toast.success('تم حذف الخدمة');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'حدث خطأ أثناء الحذف');
    } finally {
      setDeletingId(null);
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= sorted.length || reordering) return;

    const reordered = [...sorted];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);

    const normalized = reordered.map((item, idx) => ({
      ...item,
      order: idx,
    }));

    onChange(normalized);
    setReordering(true);

    try {
      const a = normalized[index];
      const b = normalized[targetIndex];
      await Promise.all([
        fetch(`/api/services/${a.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ order: a.order }),
        }),
        fetch(`/api/services/${b.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ order: b.order }),
        }),
      ]);
      toast.success('تم تحديث ترتيب الخدمات');
    } catch {
      toast.error('تعذر حفظ الترتيب الجديد');
    } finally {
      setReordering(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#242424] pb-5">
        <div>
          <span className="font-en text-xs tracking-widest text-[#00E6A5] uppercase">
            SERVICES MANAGER
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
            إدارة الخدمات التفاعلية
          </h2>
          <p className="text-sm text-[#9A9A9A] mt-1">
            أضف أو عدّل أو أعد ترتيب الخدمات وصور المعاينة الخاصة بكل خدمة.
          </p>
        </div>

        {editingId !== 'new' && (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-[#00E6A5] hover:bg-[#00cf94] text-[#0A0A0A] font-bold text-sm transition-colors cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة خدمة جديدة</span>
          </button>
        )}
      </div>

      {/* Create / Edit Form Card */}
      {editingId && (
        <form
          onSubmit={handleSubmit}
          className="rounded-md bg-[#141414] border border-[#00E6A5] p-5 sm:p-6 space-y-5"
        >
          <div className="flex items-center justify-between border-b border-[#242424] pb-3.5">
            <h3 className="text-base font-bold text-white">
              {editingId === 'new' ? 'إضافة خدمة جديدة' : 'تعديل بيانات الخدمة'}
            </h3>
            <button
              type="button"
              onClick={closeForm}
              className="p-1.5 rounded-sm bg-[#0A0A0A] border border-[#242424] text-[#9A9A9A] hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-white mb-1.5">
                  عنوان الخدمة
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="تصوير فوتوغرافي وفيديو"
                  className="w-full bg-[#0A0A0A] border border-[#242424] focus:border-[#00E6A5] rounded-md px-3.5 py-2.5 text-sm text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-white mb-1.5">
                  وصف الخدمة
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="إضاءة سينمائية وزوايا تبرز تفاصيل الخشب والقماش..."
                  className="w-full bg-[#0A0A0A] border border-[#242424] focus:border-[#00E6A5] rounded-md px-3.5 py-2.5 text-sm text-white outline-none resize-none"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-white mb-1.5">
                    وسم المعاينة (Tag)
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={form.tag}
                    onChange={(e) => setForm({ ...form, tag: e.target.value })}
                    placeholder="01 / PHOTO & REELS"
                    className="w-full bg-[#0A0A0A] border border-[#242424] focus:border-[#00E6A5] rounded-md px-3.5 py-2.5 text-sm text-white outline-none text-left font-en"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-white mb-1.5">
                    شارة اختيارية (مثل: مميز)
                  </label>
                  <input
                    type="text"
                    value={form.badge}
                    onChange={(e) => setForm({ ...form, badge: e.target.value })}
                    placeholder="مميز"
                    className="w-full bg-[#0A0A0A] border border-[#242424] focus:border-[#00E6A5] rounded-md px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <CloudinaryUploader
                label="صورة معاينة الخدمة"
                value={form.imageUrl}
                onChange={(url) => setForm({ ...form, imageUrl: url })}
                resourceType="image"
                folder="infinity-studio/services"
                allowClear={true}
                helperText="تظهر هذه الصورة في بطاقة المعاينة عند الوقوف على الخدمة."
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#242424]">
            <button
              type="button"
              onClick={closeForm}
              className="px-4 py-2 rounded-md bg-[#0A0A0A] border border-[#242424] text-xs font-medium text-[#9A9A9A] hover:text-white cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-md bg-[#00E6A5] hover:bg-[#00cf94] disabled:opacity-60 text-[#0A0A0A] font-bold text-xs cursor-pointer"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Check className="w-4 h-4" />
              )}
              <span>{editingId === 'new' ? 'إضافة الخدمة' : 'حفظ التعديلات'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Services List */}
      {sorted.length === 0 ? (
        <div className="rounded-md bg-[#141414] border border-[#242424] py-14 text-center">
          <Briefcase className="w-8 h-8 text-[#9A9A9A] mx-auto mb-2.5" />
          <p className="text-sm font-bold text-white">لا توجد خدمات مضافة حالياً</p>
          <p className="text-xs text-[#9A9A9A] mt-1">
            اضغط على &quot;إضافة خدمة جديدة&quot; للبدء.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {sorted.map((service, idx) => (
            <div
              key={service.id}
              className="rounded-md bg-[#141414] border border-[#242424] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start sm:items-center gap-4">
                {/* Order Controls */}
                <div className="flex flex-col items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0 || reordering}
                    onClick={() => void handleMove(idx, -1)}
                    className="p-1 rounded-sm bg-[#0A0A0A] border border-[#242424] hover:border-[#00E6A5] disabled:opacity-30 text-[#9A9A9A] hover:text-white cursor-pointer disabled:cursor-not-allowed"
                    title="تحريك لأعلى"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-en text-xs font-bold text-[#00E6A5]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    disabled={idx === sorted.length - 1 || reordering}
                    onClick={() => void handleMove(idx, 1)}
                    className="p-1 rounded-sm bg-[#0A0A0A] border border-[#242424] hover:border-[#00E6A5] disabled:opacity-30 text-[#9A9A9A] hover:text-white cursor-pointer disabled:cursor-not-allowed"
                    title="تحريك لأسفل"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Thumbnail */}
                <div className="w-20 h-16 rounded-sm overflow-hidden border border-[#242424] bg-[#0A0A0A] shrink-0">
                  {service.imageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={service.imageUrl}
                      alt={service.title}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>

                {/* Info */}
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-white">
                      {service.title}
                    </h3>
                    {service.badge && (
                      <span className="px-2 py-0.5 text-[10px] font-bold bg-[#00E6A5] text-[#0A0A0A] rounded-sm">
                        {service.badge}
                      </span>
                    )}
                    {service.tag && (
                      <span className="font-en text-[11px] text-[#00E6A5]">
                        {service.tag}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#9A9A9A] mt-1 line-clamp-2 max-w-xl">
                    {service.description}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                <button
                  type="button"
                  onClick={() => openEdit(service)}
                  className="px-3 py-1.5 rounded-sm bg-[#0A0A0A] border border-[#242424] hover:border-[#00E6A5] text-xs font-medium text-white flex items-center gap-1.5 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5 text-[#00E6A5]" />
                  <span>تعديل</span>
                </button>

                {confirmDeleteId === service.id ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={deletingId === service.id}
                      onClick={() => void handleDelete(service.id)}
                      className="px-2.5 py-1.5 rounded-sm bg-red-600 hover:bg-red-500 text-xs font-bold text-white flex items-center gap-1 cursor-pointer"
                    >
                      {deletingId === service.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <span>تأكيد الحذف</span>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-2 py-1.5 rounded-sm bg-[#0A0A0A] border border-[#242424] text-xs text-[#9A9A9A] hover:text-white cursor-pointer"
                    >
                      إلغاء
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(service.id)}
                    className="p-1.5 rounded-sm bg-[#0A0A0A] border border-[#242424] hover:border-red-500 text-[#9A9A9A] hover:text-red-400 transition-colors cursor-pointer"
                    title="حذف الخدمة"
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
