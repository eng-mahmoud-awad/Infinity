'use client';

import { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import {
  Film,
  Image as ImageIcon,
  Link2,
  Loader2,
  Trash2,
  Upload,
} from 'lucide-react';
import type { CloudinarySignResponse } from '@/types/cms';

interface CloudinaryUploaderProps {
  value: string;
  onChange: (url: string) => void;
  resourceType?: 'image' | 'video';
  folder?: string;
  label?: string;
  helperText?: string;
  placeholder?: string;
  allowClear?: boolean;
}

export default function CloudinaryUploader({
  value,
  onChange,
  resourceType = 'image',
  folder = 'infinity-studio',
  label,
  helperText,
  placeholder,
  allowClear = true,
}: CloudinaryUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isDragOver, setIsDragOver] = useState(false);

  const isVideo =
    resourceType === 'video' ||
    /\.(mp4|webm|mov)(\?.*)?$/i.test(value || '');

  const acceptAttr =
    resourceType === 'video'
      ? 'video/mp4,video/webm,video/quicktime'
      : 'image/jpeg,image/png,image/webp,image/avif';

  const handleFileUpload = async (file: File) => {
    if (!file) return;

    const maxBytes = resourceType === 'video' ? 100 * 1024 * 1024 : 15 * 1024 * 1024;
    if (file.size > maxBytes) {
      toast.error(
        resourceType === 'video'
          ? 'حجم الفيديو يتجاوز الحد المسموح (100MB)'
          : 'حجم الصورة يتجاوز الحد المسموح (15MB)'
      );
      return;
    }

    setUploading(true);
    setProgress(5);

    try {
      const signRes = await fetch('/api/cloudinary/sign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resourceType, folder }),
      });

      const signData: CloudinarySignResponse & { error?: string } = await signRes.json();

      if (!signRes.ok || !signData.signature || !signData.cloudName) {
        throw new Error(signData.error || 'تعذر الحصول على تصريح الرفع من الخادم');
      }

      const uploadEndpoint = `https://api.cloudinary.com/v1_1/${signData.cloudName}/${resourceType}/upload`;
      const formData = new FormData();
      formData.append('file', file);
      formData.append('api_key', signData.apiKey);
      formData.append('timestamp', String(signData.timestamp));
      formData.append('signature', signData.signature);
      if (signData.folder) {
        formData.append('folder', signData.folder);
      }

      const secureUrl = await new Promise<string>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', uploadEndpoint);

        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            const pct = Math.round((event.loaded / event.total) * 100);
            setProgress(Math.max(8, pct));
          }
        };

        xhr.onload = () => {
          try {
            const response = JSON.parse(xhr.responseText);
            if (xhr.status >= 200 && xhr.status < 300 && response.secure_url) {
              resolve(response.secure_url as string);
            } else {
              reject(
                new Error(
                  response?.error?.message || 'فشل رفع الملف إلى Cloudinary'
                )
              );
            }
          } catch {
            reject(new Error('استجابة غير صالحة من خدمة الرفع'));
          }
        };

        xhr.onerror = () => reject(new Error('انقطع الاتصال أثناء رفع الملف'));
        xhr.send(formData);
      });

      onChange(secureUrl);
      setProgress(100);
      toast.success(
        resourceType === 'video' ? 'تم رفع الفيديو بنجاح' : 'تم رفع الصورة بنجاح'
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'حدث خطأ أثناء الرفع';
      toast.error(msg);
    } finally {
      setUploading(false);
      setProgress(0);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  };

  return (
    <div className="space-y-2.5">
      {label && (
        <div className="flex items-center justify-between gap-2">
          <label className="text-xs font-semibold text-white">{label}</label>
          <span className="text-[11px] font-en text-[#9A9A9A]">
            {resourceType === 'video' ? 'MP4 / WebM' : 'JPG / PNG / WebP'}
          </span>
        </div>
      )}

      {/* Preview + Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragOver(false);
          const file = e.dataTransfer.files?.[0];
          if (file) void handleFileUpload(file);
        }}
        className={`rounded-md border bg-[#0A0A0A] p-3 transition-colors ${
          isDragOver ? 'border-[#00E6A5]' : 'border-[#242424]'
        }`}
      >
        {value ? (
          <div className="relative rounded-sm overflow-hidden border border-[#242424] bg-[#141414] mb-3">
            {isVideo ? (
              <video
                src={value}
                controls
                muted
                playsInline
                className="w-full h-44 object-cover bg-black"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={value}
                alt={label || 'معاينة'}
                className="w-full h-44 object-cover"
              />
            )}

            <div className="absolute top-2 left-2 flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                disabled={uploading}
                className="px-2.5 py-1.5 rounded-sm bg-[#0A0A0A]/90 border border-[#242424] hover:border-[#00E6A5] text-xs font-medium text-white flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 text-[#00E6A5]" />
                <span>تغيير</span>
              </button>
              {allowClear && (
                <button
                  type="button"
                  onClick={() => onChange('')}
                  disabled={uploading}
                  className="p-1.5 rounded-sm bg-[#0A0A0A]/90 border border-[#242424] hover:border-red-500 text-[#9A9A9A] hover:text-red-400 transition-colors cursor-pointer"
                  title="حذف الرابط"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        ) : (
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="w-full py-6 px-4 rounded-sm border border-dashed border-[#242424] hover:border-[#00E6A5] bg-[#141414] flex flex-col items-center justify-center gap-2 text-center transition-colors cursor-pointer disabled:opacity-60"
          >
            <div className="w-10 h-10 rounded-md bg-[#0A0A0A] border border-[#242424] flex items-center justify-center text-[#00E6A5]">
              {resourceType === 'video' ? (
                <Film className="w-5 h-5" />
              ) : (
                <ImageIcon className="w-5 h-5" />
              )}
            </div>
            <div className="text-xs font-semibold text-white">
              {resourceType === 'video'
                ? 'اضغط لرفع فيديو (MP4 / WebM) أو اسحب الملف هنا'
                : 'اضغط لرفع صورة عالية الجودة أو اسحب الملف هنا'}
            </div>
            <span className="text-[11px] text-[#9A9A9A]">
              رفع مباشر وآمن عبر Cloudinary
            </span>
          </button>
        )}

        {/* Upload Progress Bar */}
        {uploading && (
          <div className="mt-2.5 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#00E6A5] flex items-center gap-1.5 font-medium">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>جاري الرفع إلى Cloudinary...</span>
              </span>
              <span className="font-en text-white font-semibold">{progress}%</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-[#141414] border border-[#242424] overflow-hidden">
              <div
                className="h-full bg-[#00E6A5] transition-all duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Hidden File Input */}
        <input
          ref={inputRef}
          type="file"
          accept={acceptAttr}
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void handleFileUpload(file);
          }}
        />

        {/* Manual URL Fallback Input */}
        <div className="mt-2.5 relative">
          <Link2 className="w-3.5 h-3.5 text-[#9A9A9A] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="url"
            dir="ltr"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder={
              placeholder ||
              (resourceType === 'video'
                ? 'https://res.cloudinary.com/.../video.mp4'
                : 'https://res.cloudinary.com/.../image.jpg')
            }
            className="w-full bg-[#141414] border border-[#242424] focus:border-[#00E6A5] rounded-sm pr-8 pl-3 py-2 text-xs text-white placeholder:text-[#5E5E5E] outline-none transition-colors text-left font-en"
          />
        </div>
      </div>

      {helperText && <p className="text-[11px] text-[#9A9A9A]">{helperText}</p>}
    </div>
  );
}
