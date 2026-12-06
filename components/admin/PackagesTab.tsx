'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import {
  Check,
  Edit3,
  Loader2,
  Package,
  Plus,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import type { PackageItem } from '@/types/cms';

interface PackagesTabProps {
  packages: PackageItem[];
  onChange: (items: PackageItem[]) => void;
}

interface PackageFormState {
  name: string;
  tierLabel: string;
  badgeText: string;
  isFeatured: boolean;
  features: string[];
}

export default function PackagesTab({ packages, onChange }: PackagesTabProps) {
  const [editingId, setEditingId] = useState<string | 'new' | null>(null);
  const [form, setForm] = useState<PackageFormState>({
    name: '',
    tierLabel: '01 / MEDIA',
    badgeText: 'الأكثر طلباً',
    isFeatured: false,
    features: [''],
  });
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const sorted = [...packages].sort((a, b) => a.order - b.order);

  const openCreate = () => {
    const nextNum = String(sorted.length + 1).padStart(2, '0');
    setForm({
      name: '',
      tierLabel: `${nextNum} / PACKAGE`,
      badgeText: 'الأكثر طلباً',
      isFeatured: false,
      features: ['جلسة تصوير احترافية للمعرض', 'فيديوهات ريلز إعلانية'],
    });
    setEditingId('new');
  };

  const openEdit = (pkg: PackageItem) => {
    setForm({
      name: pkg.name,
      tierLabel: pkg.tierLabel || '',
      badgeText: pkg.badgeText || 'الأكثر طلباً',
      isFeatured: Boolean(pkg.isFeatured),
      features: pkg.features.length > 0 ? [...pkg.features] : [''],
    });
    setEditingId(pkg.id);
  };

  const closeForm = () => setEditingId(null);

  const updateFeature = (idx: number, val: string) => {
    const next = [...form.features];
    next[idx] = val;
    setForm({ ...form, features: next });
  };

  const addFeatureRow = () => {
    setForm({ ...form, features: [...form.features, ''] });
  };

  const removeFeatureRow = (idx: number) => {
    if (form.features.length <= 1) {
      toast.error('يجب أن تحتوي الباقة على ميزة واحدة على الأقل');
      return;
    }
    setForm({
      ...form,
      features: form.features.filter((_, i) => i !== idx),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (form.name.trim().length < 2) {
      toast.error('يرجى إدخال اسم الباقة');
      return;
    }

    const cleanFeatures = form.features.map((f) => f.trim()).filter(Boolean);
    if (cleanFeatures.length === 0) {
      toast.error('أضف ميزة واحدة على الأقل للباقة');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        tierLabel: form.tierLabel.trim(),
        badgeText: form.badgeText.trim() || 'الأكثر طلباً',
        isFeatured: form.isFeatured,
        features: cleanFeatures,
      };

      if (editingId === 'new') {
        const res = await fetch('/api/packages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...payload, order: sorted.length }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || 'فشل إنشاء الباقة');

        onChange([...sorted, data as PackageItem]);
        toast.success('تمت إضافة الباقة بنجاح');
      } else if (editingId) {
        const res = await fetch(`/api/packages/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || 'فشل تحديث الباقة');

        onChange(
          sorted.map((p) => (p.id === editingId ? (data as PackageItem) : p))
        );
        toast.success('تم تحديث الباقة بنجاح');
      }
      closeForm();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'حدث خطأ أثناء الحفظ');
    } finally {
      setSaving(false);
    }
  };

  const toggleFeaturedQuick = async (pkg: PackageItem) => {
    setTogglingId(pkg.id);
    try {
      const res = await fetch(`/api/packages/${pkg.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          isFeatured: !pkg.isFeatured,
          badgeText: pkg.badgeText || 'الأكثر طلباً',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'فشل تحديث الحالة');

      onChange(
        sorted.map((p) => (p.id === pkg.id ? (data as PackageItem) : p))
      );
      toast.success(
        !pkg.isFeatured
          ? `تم تمييز "${pkg.name}" كالأكثر طلباً`
          : `تم إلغاء تمييز "${pkg.name}"`
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'حدث خطأ');
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/packages/${id}`, { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'فشل حذف الباقة');

      onChange(sorted.filter((p) => p.id !== id));
      setConfirmDeleteId(null);
      if (editingId === id) closeForm();
      toast.success('تم حذف الباقة');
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
            PACKAGES MANAGER
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
            إدارة الباقات والعروض
          </h2>
          <p className="text-sm text-[#9A9A9A] mt-1">
            عدّل محتويات الباقات، النقاط التفصيلية، وحدد الباقة المميزة بشارة &quot;الأكثر طلباً&quot;.
          </p>
        </div>

        {editingId !== 'new' && (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-[#00E6A5] hover:bg-[#00cf94] text-[#0A0A0A] font-bold text-sm transition-colors cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة باقة جديدة</span>
          </button>
        )}
      </div>

      {/* Create / Edit Form */}
      {editingId && (
        <form
          onSubmit={handleSubmit}
          className="rounded-md bg-[#141414] border border-[#00E6A5] p-5 sm:p-6 space-y-5"
        >
          <div className="flex items-center justify-between border-b border-[#242424] pb-3.5">
            <h3 className="text-base font-bold text-white">
              {editingId === 'new' ? 'إضافة باقة جديدة' : 'تعديل الباقة'}
            </h3>
            <button
              type="button"
              onClick={closeForm}
              className="p-1.5 rounded-sm bg-[#0A0A0A] border border-[#242424] text-[#9A9A9A] hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-white mb-1.5">
                اسم الباقة
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="الباقة الشاملة + موقع"
                className="w-full bg-[#0A0A0A] border border-[#242424] focus:border-[#00E6A5] rounded-md px-3.5 py-2.5 text-sm text-white outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-white mb-1.5">
                الوسم العلوي (Tier Label)
              </label>
              <input
                type="text"
                dir="ltr"
                value={form.tierLabel}
                onChange={(e) =>
                  setForm({ ...form, tierLabel: e.target.value })
                }
                placeholder="02 / FULL BRAND"
                className="w-full bg-[#0A0A0A] border border-[#242424] focus:border-[#00E6A5] rounded-md px-3.5 py-2.5 text-sm text-white font-en text-left outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-white mb-1.5">
                نص شارة التمييز
              </label>
              <input
                type="text"
                value={form.badgeText}
                onChange={(e) =>
                  setForm({ ...form, badgeText: e.target.value })
                }
                placeholder="الأكثر طلباً"
                className="w-full bg-[#0A0A0A] border border-[#242424] focus:border-[#00E6A5] rounded-md px-3.5 py-2.5 text-sm text-white outline-none"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={form.isFeatured}
              onChange={(e) =>
                setForm({ ...form, isFeatured: e.target.checked })
              }
              className="w-4 h-4 accent-[#00E6A5]"
            />
            <span className="text-xs font-bold text-white">
              تمييز هذه الباقة بإطار أخضر وشارة &quot;الأكثر طلباً&quot;
            </span>
          </label>

          {/* Dynamic Features List */}
          <div className="rounded-md bg-[#0A0A0A] border border-[#242424] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white">
                مميزات الباقة (نقاط تفصيلية)
              </span>
              <button
                type="button"
                onClick={addFeatureRow}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-sm bg-[#141414] border border-[#242424] hover:border-[#00E6A5] text-xs font-medium text-white cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-[#00E6A5]" />
                <span>إضافة ميزة</span>
              </button>
            </div>

            <div className="space-y-2">
              {form.features.map((feat, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="text-xs font-en text-[#00E6A5] w-5 text-center">
                    {idx + 1}.
                  </span>
                  <input
                    type="text"
                    value={feat}
                    onChange={(e) => updateFeature(idx, e.target.value)}
                    placeholder="اكتب ميزة من مميزات الباقة..."
                    className="flex-1 bg-[#141414] border border-[#242424] focus:border-[#00E6A5] rounded-sm px-3 py-2 text-xs text-white outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => removeFeatureRow(idx)}
                    className="p-2 rounded-sm text-[#9A9A9A] hover:text-red-400 cursor-pointer"
                    title="حذف الميزة"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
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
              <span>{editingId === 'new' ? 'إضافة الباقة' : 'حفظ التعديلات'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Packages Cards */}
      {sorted.length === 0 ? (
        <div className="rounded-md bg-[#141414] border border-[#242424] py-14 text-center">
          <Package className="w-8 h-8 text-[#9A9A9A] mx-auto mb-2.5" />
          <p className="text-sm font-bold text-white">لا توجد باقات مضافة بعد</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-3 gap-5">
          {sorted.map((pkg) => (
            <div
              key={pkg.id}
              className={`rounded-md bg-[#141414] border p-5 flex flex-col justify-between relative ${
                pkg.isFeatured ? 'border-[#00E6A5]' : 'border-[#242424]'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    {pkg.tierLabel && (
                      <span className="font-en text-xs text-[#9A9A9A] block">
                        {pkg.tierLabel}
                      </span>
                    )}
                    <h3 className="text-lg font-bold text-white mt-0.5">
                      {pkg.name}
                    </h3>
                  </div>

                  {pkg.isFeatured && (
                    <span className="px-2.5 py-1 rounded-sm bg-[#00E6A5] text-[#0A0A0A] text-[11px] font-bold shrink-0">
                      {pkg.badgeText || 'الأكثر طلباً'}
                    </span>
                  )}
                </div>

                <ul className="mt-5 space-y-2.5 text-xs text-[#C8C8C8]">
                  {pkg.features.map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-[#00E6A5] font-bold mt-0.5">✓</span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 pt-3.5 border-t border-[#242424] flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(pkg)}
                    className="px-3 py-1.5 rounded-sm bg-[#0A0A0A] border border-[#242424] hover:border-[#00E6A5] text-xs font-medium text-white flex items-center gap-1.5 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-[#00E6A5]" />
                    <span>تعديل</span>
                  </button>

                  <button
                    type="button"
                    disabled={togglingId === pkg.id}
                    onClick={() => void toggleFeaturedQuick(pkg)}
                    className={`px-2.5 py-1.5 rounded-sm border text-xs flex items-center gap-1 cursor-pointer transition-colors ${
                      pkg.isFeatured
                        ? 'bg-[#00E6A5]/15 border-[#00E6A5] text-[#00E6A5]'
                        : 'bg-[#0A0A0A] border-[#242424] text-[#9A9A9A] hover:text-white'
                    }`}
                    title="تبديل شارة الأكثر طلباً"
                  >
                    {togglingId === pkg.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Star
                        className={`w-3.5 h-3.5 ${
                          pkg.isFeatured ? 'fill-current' : ''
                        }`}
                      />
                    )}
                  </button>
                </div>

                {confirmDeleteId === pkg.id ? (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={deletingId === pkg.id}
                      onClick={() => void handleDelete(pkg.id)}
                      className="px-2.5 py-1.5 rounded-sm bg-red-600 text-xs font-bold text-white cursor-pointer"
                    >
                      {deletingId === pkg.id ? (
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
                    onClick={() => setConfirmDeleteId(pkg.id)}
                    className="p-1.5 rounded-sm bg-[#0A0A0A] border border-[#242424] hover:border-red-500 text-[#9A9A9A] hover:text-red-400 cursor-pointer"
                    title="حذف الباقة"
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
