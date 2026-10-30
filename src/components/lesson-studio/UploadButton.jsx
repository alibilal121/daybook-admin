import { adminText, useAdminText } from "../../i18n/adminText";
// UploadButton.jsx — file picker that posts to /api/uploads and
// calls onUploaded({ url, filename, size, mimetype }).

import { useRef, useState } from 'react';
import { toast } from 'react-toastify';
import api from '../../api/client';

export default function UploadButton({ accept = 'image/*', label = 'Upload', onUploaded }) {
  useAdminText();

  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const upload = async (file) => {
    if (!file) return;
    // Size guard — 200MB matches backend limit
    if (file.size > 200 * 1024 * 1024) {
      toast.error(adminText('File too large (max 200MB)'));
      return;
    }
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const r = await api.post('/uploads', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e) => {
          // Could show progress % if desired
        },
      });
      if (r.data?.success && r.data.url) {
        toast.success(adminText(`Uploaded (${(file.size / 1024 / 1024).toFixed(1)} MB)`));
        onUploaded?.(r.data);
      } else {
        toast.error(adminText(r.data?.error || 'Upload failed'));
      }
    } catch (e) {
      toast.error(adminText(e.response?.data?.error || e.message || 'Upload failed'));
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const onPick = (e) => upload(e.target.files?.[0]);
  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    upload(e.dataTransfer.files?.[0]);
  };

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={onDrop}
      className={
        'flex items-center gap-2 rounded-lg border-2 border-dashed px-3 py-2 text-sm transition-colors ' +
        (dragOver
          ? 'border-emerald-400 bg-emerald-50 text-emerald-800'
          : 'border-zinc-200 text-zinc-600 hover:border-zinc-300')
      }
    >
      <button
        type="button"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
        className="px-3 py-1.5 rounded-md bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 disabled:opacity-50"
      >
        {busy ? adminText('Uploading…') : label}
      </button>
      <span className="text-xs">
        {dragOver ? adminText('Drop file here') : adminText('or drop file / paste URL below')}
      </span>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={onPick}
        className="hidden"
      />
    </div>
  );
}
