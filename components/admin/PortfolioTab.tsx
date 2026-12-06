'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import {
  Check,
  Edit3,
  Film,
  FolderKanban,
  Image as ImageIcon,
  Loader2,
  Play,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type {
  PortfolioCategory,
  PortfolioItem,
  PortfolioMediaType,
} from '@/types/cms';
import CloudinaryUploader from './CloudinaryUploader';

interface PortfolioTabProps {
  portfolio: PortfolioItem[];
  onChange: (items: PortfolioItem[]) => void;
}

const CATEGORIES: {
  key: PortfolioCategory;
  label: string;
  defaultLabel: string;
}[] = [
  { key: 'web', label: 'مواقع', defaultLabel: 'موقع معرض إلكتروني' },
  { key: 'photo', label: 'تصوير معارض', defaultLabel: 'تصوير معارض' },
  { key: 'reels', label: 'ريلز', defaultLabel: 'فيديو ريلز' },
  { key: 'branding', label: 'هويات', defaultLabel: 'هوية بصرية ولوجو' },
];

interface PortfolioFormState {
  title: string;
  category: PortfolioCategory;
  categoryLabel: string;
  description: string;
  mediaType: PortfolioMediaType;
  mediaUrl: string;
  thumbnailUrl: string;
  featured: boolean;
}

const DEFAULT_FORM: PortfolioFormState = {
  title: '',
  category: 'photo',
  categoryLabel: 'تصوير معارض',
  description: '',
  mediaType: 'IMAGE',
  mediaUrl: '',
  thumbnailUrl: '',
  featured: false,
};

export default function PortfolioTab({
  portfolio,
  onChange,
}: PortfolioTabProps) {
  const [filter, setFilter] = useState<'all' | PortfolioCategory>('all');
  const [editingId, setEditingId] = useState<string | 'new' | null>(null);
  const [form, setForm] = useState<PortfolioFormState>(DEFAULT_FORM);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const sorted = [...portfolio].sort((a, b) => a.order - b.order);
  const filtered =
    filter === 'all' ? sorted : sorted.filter((p) => p.category === filter);

  const openCreate = () => {
    setForm({ ...DEFAULT_FORM });
    setEditingId('new');
  };

  const openEdit = (item: PortfolioItem) => {
    setForm({
      title: item.title,
      category: item.category,
      categoryLabel: item.categoryLabel || '',
      description: item.description,
      mediaType: item.mediaType,
      mediaUrl: item.mediaUrl,
      thumbnailUrl: item.thumbnailUrl || '',
      featured: Boolean(item.featured),
    });
    setEditingId(item.id);
  };

  const closeForm = () => setEditingId(null);

  const handleCategoryChange = (cat: PortfolioCategory) => {
    const meta = CATEGORIES.find((c) => c.key === cat);
    setForm((prev) => ({
      ...prev,
      category: cat,
      categoryLabel: meta ? meta.defaultLabel : prev.categoryLabel,
      mediaType: cat === 'reels' ? 'VIDEO' : prev.mediaType,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (form.title.trim().length < 2) {
      toast.error('عنوان المشروع مطلوب');
      return;
    }
    if (form.description.trim().length < 3) {
      toast.error('وصف المشروع مطلوب');
      return;
    }
    if (!form.mediaUrl.trim()) {
      toast.error(
        form.mediaType === 'VIDEO'
          ? 'يرجى رفع فيديو المشروع (MP4/WebM) أو إدخال رابطه'
          : 'يرجى رفع صورة المشروع أو إدخال رابطها'
      );
      return;
    }

    setSaving(true);
    try {
      const defaultCatLabel =
        CATEGORIES.find((c) => c.key === form.category)?.defaultLabel || '';

      const payload = {
        title: form.title.trim(),
        category: form.category,
        categoryLabel: form.categoryLabel.trim() || defaultCatLabel,
        description: form.description.trim(),
        mediaType: form.mediaType,
        mediaUrl: form.mediaUrl.trim(),
        thumbnailUrl: form.thumbnailUrl.trim(),
        featured: form.featured,
      };

      if (editingId === 'new') {
        const res = await fetch('/api/portfolio', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...payload, order: sorted.length }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || 'فشل إضافة المشروع');

        onChange([...sorted, data as PortfolioItem]);
        toast.success('تمت إضافة المشروع بنجاح');
      } else if (editingId) {
        const res = await fetch(`/api/portfolio/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || 'فشل تحديث المشروع');

        onChange(
          sorted.map((item) =>
            item.id === editingId ? (data as PortfolioItem) : item
          )
        );
        toast.success('تم تحديث المشروع بنجاح');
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
      const res = await fetch(`/api/portfolio/${id}`, { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'فشل حذف المشروع');

      onChange(sorted.filter((item) => item.id !== id));
      setConfirmDeleteId(null);
      if (editingId === id) closeForm();
      toast.success('تم حذف المشروع');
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
            PORTFOLIO &amp; REELS MANAGER
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
            إدارة معرض الأعمال والريلز
          </h2>
          <p className="text-sm text-[#9A9A9A] mt-1">
            أضف جلسات التصوير، المواقع الإلكترونية، وفيديوهات الريلز مع دعم كامل لـ Cloudinary.
          </p>
        </div>

        {editingId !== 'new' && (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-[#00E6A5] hover:bg-[#00cf94] text-[#0A0A0A] font-bold text-sm transition-colors cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة مشروع جديد</span>
          </button>
        )}
      </div>

      {/* Create / Edit Form */}
      {editingId && (
        <form
          onSubmit={handleSubmit}
          className="rounded-md bg-[#141414] border border-[#00E6A5] p-5 sm:p-6 space-y-6"
        >
          <div className="flex items-center justify-between border-b border-[#242424] pb-3.5">
            <h3 className="text-base font-bold text-white">
              {editingId === 'new' ? 'إضافة مشروع جديد' : 'تعديل المشروع'}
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
              {/* Media Type Toggle */}
              <div>
                <label className="block text-xs font-semibold text-white mb-2">
                  نوع الوسائط (Media Type)
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, mediaType: 'IMAGE' })}
                    className={`py-2.5 px-4 rounded-md border text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                      form.mediaType === 'IMAGE'
                        ? 'bg-[#00E6A5] text-[#0A0A0A] border-[#00E6A5]'
                        : 'bg-[#0A0A0A] text-[#9A9A9A] border-[#242424] hover:text-white'
                    }`}
                  >
                    <ImageIcon className="w-4 h-4" />
                    <span>صورة عالية الجودة (IMAGE)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setForm({ ...form, mediaType: 'VIDEO' })}
                    className={`py-2.5 px-4 rounded-md border text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                      form.mediaType === 'VIDEO'
                        ? 'bg-[#00E6A5] text-[#0A0A0A] border-[#00E6A5]'
                        : 'bg-[#0A0A0A] text-[#9A9A9A] border-[#242424] hover:text-white'
                    }`}
                  >
                    <Film className="w-4 h-4" />
                    <span>فيديو ريلز (VIDEO MP4/WebM)</span>
                  </button>
                </div>
              </div>

              {/* Category Selector */}
              <div>
                <label className="block text-xs font-semibold text-white mb-2">
                  التصنيف (Category)
                </label>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.key}
                      type="button"
                      onClick={() => handleCategoryChange(cat.key)}
                      className={`px-3.5 py-1.5 rounded-sm text-xs font-bold border transition-colors cursor-pointer ${
                        form.category === cat.key
                          ? 'bg-white text-[#0A0A0A] border-white'
                          : 'bg-[#0A0A0A] text-[#9A9A9A] border-[#242424] hover:text-white'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-white mb-1.5">
                    عنوان المشروع
                  </label>
                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="كتالوج معرض رويال للأثاث"
                    className="w-full bg-[#0A0A0A] border border-[#242424] focus:border-[#00E6A5] rounded-md px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-white mb-1.5">
                    تسمية التصنيف الظاهرة للجمهور
                  </label>
                  <input
                    type="text"
                    value={form.categoryLabel}
                    onChange={(e) =>
                      setForm({ ...form, categoryLabel: e.target.value })
                    }
                    placeholder="موقع معرض إلكتروني"
                    className="w-full bg-[#0A0A0A] border border-[#242424] focus:border-[#00E6A5] rounded-md px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-white mb-1.5">
                  تفاصيل ووصف المشروع (يظهر في نافذة دراسة الحالة)
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="موقع كتالوج سريع مقسّم بالغرف مع بحث فوري وطلب عبر واتساب..."
                  className="w-full bg-[#0A0A0A] border border-[#242424] focus:border-[#00E6A5] rounded-md px-3.5 py-2.5 text-sm text-white outline-none resize-none"
                />
              </div>

              <label className="inline-flex items-center gap-2.5 cursor-pointer select-none pt-1">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) =>
                    setForm({ ...form, featured: e.target.checked })
                  }
                  className="w-4 h-4 accent-[#00E6A5]"
                />
                <span className="text-xs font-medium text-white">
                  تمييز المشروع كعمل مختار (Featured)
                </span>
              </label>
            </div>

            <div className="lg:col-span-5 space-y-5">
              <CloudinaryUploader
                key={form.mediaType}
                label={
                  form.mediaType === 'VIDEO'
                    ? 'ملف فيديو الريلز (MP4 / WebM)'
                    : 'صورة المشروع الرئيسية'
                }
                value={form.mediaUrl}
                onChange={(url) => setForm({ ...form, mediaUrl: url })}
                resourceType={form.mediaType === 'VIDEO' ? 'video' : 'image'}
                folder="infinity-studio/portfolio"
                allowClear={true}
              />

              {form.mediaType === 'VIDEO' && (
                <CloudinaryUploader
                  label="صورة مصغرة للفيديو (Thumbnail — اختياري)"
                  value={form.thumbnailUrl}
                  onChange={(url) => setForm({ ...form, thumbnailUrl: url })}
                  resourceType="image"
                  folder="infinity-studio/portfolio"
                  allowClear={true}
                  helperText="تُعرض كغلاف لبطاقة الفيديو قبل تشغيله."
                />
              )}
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
              <span>{editingId === 'new' ? 'نشر المشروع' : 'حفظ التعديلات'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`px-3.5 py-1.5 rounded-sm text-xs font-bold border transition-colors cursor-pointer ${
            filter === 'all'
              ? 'bg-[#00E6A5] text-[#0A0A0A] border-[#00E6A5]'
              : 'bg-[#141414] text-[#9A9A9A] border-[#242424] hover:text-white'
          }`}
        >
          الكل ({sorted.length})
        </button>
        {CATEGORIES.map((cat) => {
          const count = sorted.filter((p) => p.category === cat.key).length;
          return (
            <button
              key={cat.key}
              type="button"
              onClick={() => setFilter(cat.key)}
              className={`px-3.5 py-1.5 rounded-sm text-xs font-medium border transition-colors cursor-pointer ${
                filter === cat.key
                  ? 'bg-[#00E6A5] text-[#0A0A0A] border-[#00E6A5] font-bold'
                  : 'bg-[#141414] text-[#9A9A9A] border-[#242424] hover:text-white'
              }`}
            >
              {cat.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Portfolio Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-md bg-[#141414] border border-[#242424] py-14 text-center">
          <FolderKanban className="w-8 h-8 text-[#9A9A9A] mx-auto mb-2.5" />
          <p className="text-sm font-bold text-white">لا توجد مشاريع في هذا التصنيف</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="rounded-md bg-[#141414] border border-[#242424] overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-[4/3] bg-[#0A0A0A] border-b border-[#242424]">
                  {item.mediaType === 'VIDEO' ? (
                    item.thumbnailUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.thumbnailUrl}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <video
                        src={item.mediaUrl}
                        muted
                        playsInline
                        preload="metadata"
                        className="w-full h-full object-cover"
                      />
                    )
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.mediaUrl}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  )}

                  {item.mediaType === 'VIDEO' && (
                    <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-sm bg-[#00E6A5] text-[#0A0A0A] text-[10px] font-bold">
                      <Play className="w-3 h-3 fill-current" />
                      <span className="font-en">VIDEO</span>
                    </span>
                  )}

                  <span className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-sm bg-[#0A0A0A]/90 border border-[#242424] text-[11px] font-bold text-[#00E6A5]">
                    {item.categoryLabel || item.category}
                  </span>
                </div>

                <div className="p-4">
                  <h3 className="text-base font-bold text-white">{item.title}</h3>
                  <p className="text-xs text-[#9A9A9A] mt-1 line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>

              <div className="px-4 py-3 border-t border-[#242424] bg-[#0A0A0A]/50 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="px-3 py-1.5 rounded-sm bg-[#0A0A0A] border border-[#242424] hover:border-[#00E6A5] text-xs font-medium text-white flex items-center gap-1.5 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5 text-[#00E6A5]" />
                  <span>تعديل</span>
                </button>

                {confirmDeleteId === item.id ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={deletingId === item.id}
                      onClick={() => void handleDelete(item.id)}
                      className="px-2.5 py-1.5 rounded-sm bg-red-600 text-xs font-bold text-white cursor-pointer"
                    >
                      {deletingId === item.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        'تأكيد'
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-2 py-1.5 rounded-sm bg-[#0A0A0A] border border-[#242424] text-xs text-[#9A9A9A] cursor-pointer"
                    >
                      إلغاء
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(item.id)}
                    className="p-1.5 rounded-sm bg-[#0A0A0A] border border-[#242424] hover:border-red-500 text-[#9A9A9A] hover:text-red-400 cursor-pointer"
                    title="حذف المشروع"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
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
