import { adminText, useAdminText } from "../i18n/adminText";
import { useRef, useState } from 'react';
import { useLocale } from '../contexts/LocaleContext';
import { Upload, X, Loader2, ImageIcon } from 'lucide-react';
import api from '../api/client';
import { toast } from 'react-toastify';

/**
 * Image uploader — 3 usage patterns:
 *   variant="cover"  → 3:4 aspect book cover
 *   variant="avatar" → round user avatar
 *   variant="banner" → 16:9 hero banner
 *
 * Uploads to /media/upload (existing), then returns the URL via onChange.
 */
export default function ImageUploader({ value, onChange, variant = 'cover', disabled = false, endpoint = '/media/upload' }) {
  useAdminText();

  const { t } = useLocale();
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const W = variant === 'avatar' ? 96 : variant === 'banner' ? 320 : 180;
  const H = variant === 'avatar' ? 96 : variant === 'banner' ? 180 : 240;

  const upload = async (file) => {
    if (!file) return;
    if (!/^image\//.test(file.type)) return toast.error(adminText('Only image files allowed'));
    if (file.size > 5 * 1024 * 1024) return toast.error(adminText('Image must be under 5 MB'));

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const r = await api.post(endpoint, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      const url = r.data?.url || r.data?.media?.url || r.data?.[0]?.url;
      if (!url) throw new Error('No URL returned from server');
      onChange(url);
      toast.success(adminText('Uploaded'));
    } catch (e) {
      toast.error(adminText(e.response?.data?.error || e.message || 'Upload failed'));
    } finally {
      setUploading(false);
    }
  };

  const pick = () => inputRef.current?.click();

  const onFileInput = (e) => {
    const f = e.target.files?.[0];
    if (f) upload(f);
    e.target.value = '';
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    if (disabled) return;
    const f = e.dataTransfer?.files?.[0];
    if (f) upload(f);
  };

  const clear = (e) => {
    e.stopPropagation();
    onChange(null);
  };

  // Avatar gets a distinct round presentation
  if (variant === 'avatar') {
    return (
      <div className="flex items-center gap-3">
        <div
          role="button"
          tabIndex={disabled ? -1 : 0}
          onClick={disabled ? undefined : pick}
          onKeyDown={(e) => { if (!disabled && (e.key === 'Enter' || e.key === ' ')) pick(); }}
          className={`relative w-16 h-16 rounded-full overflow-hidden border-2 border-dashed transition cursor-pointer ${
            dragOver ? 'border-emerald-500 bg-emerald-50' : 'border-zinc-300 bg-zinc-50 hover:border-zinc-400'
          }`}
          onDragOver={(e) => { e.preventDefault(); if (!disabled) setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
        >
          {value ? (
            <img src={value} alt={adminText("avatar")} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-zinc-400">
              {uploading ? <Loader2 size={18} className="animate-spin" /> : <ImageIcon size={18} />}
            </div>
          )}
          {uploading && value && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white">
              <Loader2 size={18} className="animate-spin" />
            </div>
          )}
        </div>
        <div className="text-xs text-zinc-500">
          <button type="button" onClick={pick} disabled={disabled || uploading} className="text-emerald-700 hover:underline font-medium">
            {value ? adminText('Change avatar') : adminText('Upload avatar')}
          </button>
          {value && (
            <button type="button" onClick={clear} disabled={disabled} className="text-rose-600 hover:underline ms-3">{adminText(" Remove ")}</button>
          )}
          <div className="mt-1">{t('admin.auto.png_or_jpg_max_5_mb_square')}</div>
        </div>
        <input ref={inputRef} type="file" accept="image/*" onChange={onFileInput} className="hidden" />
      </div>
    );
  }

  // Cover / banner: rectangular preview with upload overlay
  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      onClick={disabled ? undefined : pick}
      onKeyDown={(e) => { if (!disabled && (e.key === 'Enter' || e.key === ' ')) pick(); }}
      className={`relative rounded-xl overflow-hidden border-2 border-dashed transition cursor-pointer group ${
        dragOver ? 'border-emerald-500 bg-emerald-50' : 'border-zinc-300 bg-zinc-50 hover:border-zinc-400'
      }`}
      style={{ width: W, height: H, maxWidth: '100%' }}
      onDragOver={(e) => { e.preventDefault(); if (!disabled) setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={onDrop}
    >
      {value ? (
        <>
          <img src={value} alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 flex items-center justify-center transition">
            <div className="opacity-0 group-hover:opacity-100 text-white text-xs font-medium inline-flex items-center gap-1.5">
              <Upload size={12} />{t('admin.auto.replace')}</div>
          </div>
          <button
            type="button"
            onClick={clear}
            disabled={disabled}
            className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-white/95 hover:bg-white flex items-center justify-center shadow-sm text-zinc-700"
            aria-label={adminText(t('admin.auto.remove_image'))}
          >
            <X size={14} />
          </button>
        </>
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-zinc-400 text-xs">
          {uploading ? <Loader2 size={22} className="animate-spin text-emerald-600" /> : <Upload size={22} />}
          <div>{uploading ? adminText('Uploading…') : adminText('Click or drag to upload')}</div>
          <div className="text-[10px]">{t('admin.auto.png_jpg_3_4_recommended')}</div>
        </div>
      )}
      {uploading && value && (
        <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-white">
          <Loader2 size={24} className="animate-spin" />
        </div>
      )}
      <input ref={inputRef} type="file" accept="image/*" onChange={onFileInput} className="hidden" />
    </div>
  );
}
