import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useState, useEffect, useRef } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import api from '../../api/client';
import { toast } from 'react-toastify';
import { Upload, Music, Film, FileText, Copy, Trash2, Image as ImageIcon } from 'lucide-react';

export default function MediaLibrary() {
  useAdminText();

  const { t } = useLocale();
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const fileRef = useRef(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/media', { params: { type: filter, search } });
      setFiles(res.data);
    } catch { toast.error(adminText('Failed to load media')); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [filter, search]);

  const handleUpload = async (e) => {
    const files = e.target.files;
    if (!files?.length) return;
    setUploading(true);
    try {
      for (const file of files) {
        const data = new FormData();
        data.append('file', file);
        await api.post('/media/upload', data, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }
      toast.success(adminText(`${files.length} file(s) uploaded`));
      if (fileRef.current) fileRef.current.value = '';
      load();
    } catch (err) {
      toast.error(adminText(err.response?.data?.error || 'Upload failed'));
    } finally { setUploading(false); }
  };

  const handleDelete = async (filename) => {
    if (!confirm(adminText('Delete this file?'))) return;
    try {
      await api.delete(`/media/${encodeURIComponent(filename)}`);
      toast.success(adminText('Deleted'));
      load();
    } catch { toast.error(adminText('Failed')); }
  };

  const handleCopy = (url) => {
    navigator.clipboard.writeText(url);
    toast.success(adminText('URL copied to clipboard'));
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <PageTitle as="h2" className="text-2xl font-extrabold tracking-tight">{headingLabel(t('admin.auto.media_library'))}</PageTitle>
        <div>
          <input
            type="file"
            multiple
            ref={fileRef}
            onChange={handleUpload}
            className="hidden"
            accept="image/*,audio/*,video/*,.pdf"
          />
          <button
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            <Upload size={15} />
            {actionLabel(uploading ? adminText('Uploading…') : adminText('Upload Files'))}
          </button>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-6 text-sm text-blue-800">{adminText(" Upload images, audio, or videos. After upload, click a file to copy its URL and paste it into an exercise. ")}</div>

      <div className="flex gap-3 mb-4 flex-wrap">
        <select value={filter} onChange={e => setFilter(e.target.value)}
          className="px-3 py-2 border rounded-lg">
          <option value="all">{adminText(t('admin.auto.all_types'))}</option>
          <option value="image">{adminText(t('admin.auto.images'))}</option>
          <option value="audio">{adminText(t('admin.auto.audio'))}</option>
          <option value="video">{adminText(t('admin.auto.videos'))}</option>
          <option value="document">{adminText(t('admin.auto.documents'))}</option>
        </select>
        <input
          type="text"
          placeholder={adminText("Search files…")}
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="flex-1 px-3 py-2 border rounded-lg"
        />
      </div>

      {loading ? <div>{adminText("Loading…")}</div> : (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {files.map(f => (
            <div key={f.id} className="bg-white rounded-2xl border border-line overflow-hidden group">
              <div className="aspect-square bg-zinc-100 flex items-center justify-center relative">
                {f.media_type === 'image' ? (
                  <img src={f.url} alt={adminText(f.alt_text || '')} className="w-full h-full object-cover" />
                ) : f.media_type === 'audio' ? (
                  <Music size={40} className="text-zinc-400" />
                ) : f.media_type === 'video' ? (
                  <Film size={40} className="text-zinc-400" />
                ) : (
                  <FileText size={40} className="text-zinc-400" />
                )}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-2 transition">
                  <button onClick={() => handleCopy(f.url)}
                    className="inline-flex items-center gap-1 bg-white text-ink text-xs px-2 py-1 rounded"><Copy size={11} /> {actionLabel(t('admin.auto.copy_url'))}</button>
                  <button onClick={() => handleDelete(f.filename || f.name)}
                    className="inline-flex items-center gap-1 bg-red-500 text-white text-xs px-2 py-1 rounded">
                    <Trash2 size={11} />{actionLabel(adminText(" Delete "))}</button>
                </div>
              </div>
              <div className="p-2">
                <div className="text-xs truncate" title={adminText(f.original_name)}>{f.original_name}</div>
                <div className="text-[10px] text-slate">
                  {f.media_type} · {(f.file_size / 1024).toFixed(0)}{adminText(" KB ")}</div>
              </div>
            </div>
          ))}
          {files.length === 0 && !loading && (
            <div className="col-span-full text-center text-slate py-12">{adminText(" No media yet. Click \"Upload Files\" to get started. ")}</div>
          )}
        </div>
      )}
    </div>
  );
}
