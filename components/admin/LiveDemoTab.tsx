'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import {
  Check,
  Edit3,
  Layers,
  Loader2,
  Palette,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type { DemoItem, DemoSwatch } from '@/types/cms';
import CloudinaryUploader from './CloudinaryUploader';

interface LiveDemoTabProps {
  demoItems: DemoItem[];
  onChange: (items: DemoItem[]) => void;
}

const ROOM_PRESETS: { key: string; label: string }[] = [
  { key: 'living', label: 'غرف معيشة' },
  { key: 'bedroom', label: 'غرف نوم' },
  { key: 'dining', label: 'سفرة' },
];

const DEFAULT_SWATCHES: DemoSwatch[] = [
  { name: 'رمادي فحمي', hex: '#3A3F42', tintColor: 'transparent' },
  { name: 'بيج كريمي', hex: '#C8B69E', tintColor: '#D4B895' },
  { name: 'أخضر زمردي', hex: '#0F6E56', tintColor: '#00A87A' },
];

interface DemoFormState {
  roomKey: string;
  roomLabel: string;
  title: string;
  tag: string;
  price: string;
  description: string;
  imageUrl: string;
  swatches: DemoSwatch[];
}

export default function LiveDemoTab({ demoItems, onChange }: LiveDemoTabProps) {
  const [editingId, setEditingId] = useState<string | 'new' | null>(null);
  const [form, setForm] = useState<DemoFormState>({
    roomKey: 'living',
    roomLabel: 'غرف معيشة',
    title: '',
    tag: '',
    price: '',
    description: '',
    imageUrl: '',
    swatches: DEFAULT_SWATCHES,
  });
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const sorted = [...demoItems].sort((a, b) => a.order - b.order);

  const openCreate = () => {
    setForm({
      roomKey: 'living',
      roomLabel: 'غرف معيشة',
      title: '',
      tag: 'الأكثر طلباً • مودرن 2026',
      price: '45,000 EGP',
      description: '',
      imageUrl: '',
      swatches: DEFAULT_SWATCHES.map((s) => ({ ...s })),
    });
    setEditingId('new');
  };

  const openEdit = (item: DemoItem) => {
    setForm({
      roomKey: item.roomKey,
      roomLabel: item.roomLabel,
      title: item.title,
      tag: item.tag || '',
      price: item.price,
      description: item.description,
      imageUrl: item.imageUrl,
      swatches:
        item.swatches && item.swatches.length > 0
          ? item.swatches.map((s) => ({ ...s }))
          : DEFAULT_SWATCHES.map((s) => ({ ...s })),
    });
    setEditingId(item.id);
  };

  const closeForm = () => setEditingId(null);

  const handleRoomPresetSelect = (presetKey: string) => {
    const found = ROOM_PRESETS.find((r) => r.key === presetKey);
    if (found) {
      setForm({ ...form, roomKey: found.key, roomLabel: found.label });
    } else {
      setForm({ ...form, roomKey: presetKey });
    }
  };

  const updateSwatch = (
    idx: number,
    field: keyof DemoSwatch,
    val: string
  ) => {
    const next = form.swatches.map((sw, i) =>
      i === idx ? { ...sw, [field]: val } : sw
    );
    setForm({ ...form, swatches: next });
  };

  const addSwatch = () => {
    setForm({
      ...form,
      swatches: [
        ...form.swatches,
        { name: 'لون جديد', hex: '#1E3A5F', tintColor: '#1E4E8C' },
      ],
    });
  };

  const removeSwatch = (idx: number) => {
    if (form.swatches.length <= 1) {
      toast.error('يجب الاحتفاظ بلون قماش واحد على الأقل');
      return;
    }
    setForm({
      ...form,
      swatches: form.swatches.filter((_, i) => i !== idx),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.roomKey.trim() || !form.roomLabel.trim()) {
      toast.error('يرجى تحديد قسم الغرفة واسم التبويب');
      return;
    }
    if (form.title.trim().length < 2) {
      toast.error('اسم القطعة مطلوب');
      return;
    }
    if (form.description.trim().length < 3) {
      toast.error('وصف القطعة مطلوب');
      return;
    }
    if (!form.price.trim()) {
      toast.error('يرجى إدخال السعر التقريبي');
      return;
    }
    if (!form.imageUrl.trim()) {
      toast.error('يرجى رفع صورة القطعة أو إدخال رابطها');
      return;
    }

    const cleanSwatches = form.swatches
      .map((s) => ({
        name: s.name.trim(),
        hex: s.hex.trim() || '#3A3F42',
        tintColor: s.tintColor.trim() || 'transparent',
      }))
      .filter((s) => s.name.length > 0);

    if (cleanSwatches.length === 0) {
      toast.error('أضف لون قماش واحد على الأقل');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        roomKey: form.roomKey.trim(),
        roomLabel: form.roomLabel.trim(),
        title: form.title.trim(),
        tag: form.tag.trim(),
        price: form.price.trim(),
        description: form.description.trim(),
        imageUrl: form.imageUrl.trim(),
        swatches: cleanSwatches,
      };

      if (editingId === 'new') {
        const res = await fetch('/api/demo-items', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...payload, order: sorted.length }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || 'فشل إضافة الغرفة');

        onChange([...sorted, data as DemoItem]);
        toast.success('تمت إضافة قطعة الديمو بنجاح');
      } else if (editingId) {
        const res = await fetch(`/api/demo-items/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || 'فشل تحديث الغرفة');

        onChange(
          sorted.map((item) =>
            item.id === editingId ? (data as DemoItem) : item
          )
        );
        toast.success('تم تحديث قطعة الديمو بنجاح');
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
      const res = await fetch(`/api/demo-items/${id}`, { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'فشل الحذف');

      onChange(sorted.filter((item) => item.id !== id));
      setConfirmDeleteId(null);
      if (editingId === id) closeForm();
      toast.success('تم حذف قطعة الديمو');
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
            LIVE SHOWROOM DEMO
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
            إدارة ديمو كتالوج المعارض
          </h2>
          <p className="text-sm text-[#9A9A9A] mt-1">
            تحكم في غرف الأثاث المعروضة داخل الكتالوج التفاعلي وعينات ألوان القماش.
          </p>
        </div>

        {editingId !== 'new' && (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-[#00E6A5] hover:bg-[#00cf94] text-[#0A0A0A] font-bold text-sm transition-colors cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة غرفة / قطعة</span>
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
              {editingId === 'new'
                ? 'إضافة قطعة جديدة للديمو التفاعلي'
                : 'تعديل قطعة الديمو'}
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
              {/* Room Preset Tabs */}
              <div>
                <label className="block text-xs font-semibold text-white mb-2">
                  قسم الغرفة (Room Category)
                </label>
                <div className="flex flex-wrap gap-2 mb-2.5">
                  {ROOM_PRESETS.map((preset) => (
                    <button
                      key={preset.key}
                      type="button"
                      onClick={() => handleRoomPresetSelect(preset.key)}
                      className={`px-3.5 py-1.5 rounded-sm text-xs font-bold border transition-colors cursor-pointer ${
                        form.roomKey === preset.key
                          ? 'bg-[#00E6A5] text-[#0A0A0A] border-[#00E6A5]'
                          : 'bg-[#0A0A0A] text-[#9A9A9A] border-[#242424] hover:text-white'
                      }`}
                    >
                      {preset.label} ({preset.key})
                    </button>
                  ))}
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <span className="block text-[11px] text-[#9A9A9A] mb-1">
                      مفتاح الغرفة (roomKey)
                    </span>
                    <input
                      type="text"
                      dir="ltr"
                      value={form.roomKey}
                      onChange={(e) =>
                        setForm({ ...form, roomKey: e.target.value })
                      }
                      placeholder="living"
                      className="w-full bg-[#0A0A0A] border border-[#242424] focus:border-[#00E6A5] rounded-md px-3 py-2 text-xs text-white font-en text-left outline-none"
                    />
                  </div>
                  <div>
                    <span className="block text-[11px] text-[#9A9A9A] mb-1">
                      اسم التبويب بالعربية
                    </span>
                    <input
                      type="text"
                      value={form.roomLabel}
                      onChange={(e) =>
                        setForm({ ...form, roomLabel: e.target.value })
                      }
                      placeholder="غرف معيشة"
                      className="w-full bg-[#0A0A0A] border border-[#242424] focus:border-[#00E6A5] rounded-md px-3 py-2 text-xs text-white outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-white mb-1.5">
                    اسم قطعة الأثاث
                  </label>
                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="ركنة ميلانو الفاخرة"
                    className="w-full bg-[#0A0A0A] border border-[#242424] focus:border-[#00E6A5] rounded-md px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-white mb-1.5">
                    السعر التقريبي
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="42,500 EGP"
                    className="w-full bg-[#0A0A0A] border border-[#242424] focus:border-[#00E6A5] rounded-md px-3.5 py-2.5 text-sm text-white font-en text-left outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-white mb-1.5">
                  الوسم العلوي (Tag)
                </label>
                <input
                  type="text"
                  value={form.tag}
                  onChange={(e) => setForm({ ...form, tag: e.target.value })}
                  placeholder="الأكثر طلباً • مودرن 2026"
                  className="w-full bg-[#0A0A0A] border border-[#242424] focus:border-[#00E6A5] rounded-md px-3.5 py-2 text-sm text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-white mb-1.5">
                  مواصفات الخامات والوصف
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="خشب زان أحمر روماني، إسفنج سوفت كثافة عالية..."
                  className="w-full bg-[#0A0A0A] border border-[#242424] focus:border-[#00E6A5] rounded-md px-3.5 py-2.5 text-sm text-white outline-none resize-none"
                />
              </div>
            </div>

            <div className="lg:col-span-5">
              <CloudinaryUploader
                label="صورة قطعة الأثاث"
                value={form.imageUrl}
                onChange={(url) => setForm({ ...form, imageUrl: url })}
                resourceType="image"
                folder="infinity-studio/demo"
                allowClear={true}
              />
            </div>
          </div>

          {/* Fabric Color Swatches Editor */}
          <div className="rounded-md bg-[#0A0A0A] border border-[#242424] p-4 space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Palette className="w-4 h-4 text-[#00E6A5]" />
                <h4 className="text-xs font-bold text-white">
                  عينات ألوان القماش التفاعلية (Fabric Swatches)
                </h4>
              </div>
              <button
                type="button"
                onClick={addSwatch}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-sm bg-[#141414] border border-[#242424] hover:border-[#00E6A5] text-xs font-medium text-white cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-[#00E6A5]" />
                <span>إضافة لون</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {form.swatches.map((sw, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center bg-[#141414] border border-[#242424] p-2.5 rounded-sm"
                >
                  {/* Swatch Name */}
                  <div className="sm:col-span-4">
                    <input
                      type="text"
                      value={sw.name}
                      onChange={(e) =>
                        updateSwatch(idx, 'name', e.target.value)
                      }
                      placeholder="اسم اللون (مثال: بيج كريمي)"
                      className="w-full bg-[#0A0A0A] border border-[#242424] focus:border-[#00E6A5] rounded-sm px-2.5 py-1.5 text-xs text-white outline-none"
                    />
                  </div>

                  {/* Swatch Circle Hex */}
                  <div className="sm:col-span-3 flex items-center gap-2">
                    <input
                      type="color"
                      value={
                        /^#[0-9A-Fa-f]{6}$/.test(sw.hex) ? sw.hex : '#3A3F42'
                      }
                      onChange={(e) => updateSwatch(idx, 'hex', e.target.value)}
                      className="w-7 h-7 rounded border border-[#242424] bg-transparent cursor-pointer shrink-0"
                      title="لون الدائرة"
                    />
                    <input
                      type="text"
                      dir="ltr"
                      value={sw.hex}
                      onChange={(e) => updateSwatch(idx, 'hex', e.target.value)}
                      placeholder="#3A3F42"
                      className="w-full bg-[#0A0A0A] border border-[#242424] focus:border-[#00E6A5] rounded-sm px-2 py-1.5 text-xs text-white font-en text-left outline-none"
                    />
                  </div>

                  {/* Tint Color */}
                  <div className="sm:col-span-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        updateSwatch(
                          idx,
                          'tintColor',
                          sw.tintColor === 'transparent' ? sw.hex : 'transparent'
                        )
                      }
                      className={`px-2 py-1.5 rounded-sm text-[11px] border shrink-0 cursor-pointer ${
                        sw.tintColor === 'transparent'
                          ? 'bg-[#00E6A5] text-[#0A0A0A] border-[#00E6A5] font-bold'
                          : 'bg-[#0A0A0A] text-[#9A9A9A] border-[#242424]'
                      }`}
                    >
                      أصلي
                    </button>
                    <input
                      type="text"
                      dir="ltr"
                      value={sw.tintColor}
                      onChange={(e) =>
                        updateSwatch(idx, 'tintColor', e.target.value)
                      }
                      placeholder="transparent أو #D4B895"
                      className="w-full bg-[#0A0A0A] border border-[#242424] focus:border-[#00E6A5] rounded-sm px-2 py-1.5 text-xs text-white font-en text-left outline-none"
                    />
                  </div>

                  {/* Remove */}
                  <div className="sm:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => removeSwatch(idx)}
                      className="p-1.5 rounded-sm text-[#9A9A9A] hover:text-red-400 cursor-pointer"
                      title="حذف اللون"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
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
              <span>{editingId === 'new' ? 'إضافة القطعة' : 'حفظ التعديلات'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Demo Items Grid */}
      {sorted.length === 0 ? (
        <div className="rounded-md bg-[#141414] border border-[#242424] py-14 text-center">
          <Layers className="w-8 h-8 text-[#9A9A9A] mx-auto mb-2.5" />
          <p className="text-sm font-bold text-white">لا توجد غرف ديمو حالياً</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
          {sorted.map((item) => (
            <div
              key={item.id}
              className="rounded-md bg-[#141414] border border-[#242424] overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-[16/10] bg-[#0A0A0A] border-b border-[#242424]">
                  {item.imageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  )}
                  <span className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-sm bg-[#0A0A0A]/90 border border-[#242424] text-[11px] font-bold text-[#00E6A5]">
                    {item.roomLabel}
                  </span>
                </div>

                <div className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      {item.tag && (
                        <span className="text-[11px] text-[#00E6A5] font-medium block">
                          {item.tag}
                        </span>
                      )}
                      <h3 className="text-base font-bold text-white">
                        {item.title}
                      </h3>
                    </div>
                    <span className="font-en text-xs font-bold text-white bg-[#0A0A0A] border border-[#242424] px-2.5 py-1 rounded-sm shrink-0">
                      {item.price}
                    </span>
                  </div>

                  <p className="text-xs text-[#9A9A9A] line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>

                  {/* Swatches Preview */}
                  <div className="flex items-center gap-2 pt-1">
                    {item.swatches?.map((sw, idx) => (
                      <span
                        key={idx}
                        title={sw.name}
                        className="w-5 h-5 rounded-full border border-[#3A3A3A]"
                        style={{ backgroundColor: sw.hex }}
                      />
                    ))}
                    <span className="text-[11px] text-[#9A9A9A] mr-1">
                      ({item.swatches?.length || 0} ألوان)
                    </span>
                  </div>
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
                    title="حذف"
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
