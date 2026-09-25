import { X } from 'lucide-react';
import { useLocale } from '../../../contexts/LocaleContext';
import MediaLibrary from '../../../pages/learning/MediaLibrary';

export default function MediaDrawer({ onClose }) {
  const { t } = useLocale();

  return (
    <div className="fixed inset-0 z-[9998]" onClick={onClose}>
      <div className="absolute inset-0 bg-black/30" />

      <div
        className="absolute inset-y-0 end-0 w-[min(900px,90vw)] bg-white shadow-2xl flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-200 shrink-0">
          <div>
            <div className="font-semibold text-sm text-zinc-800">{t('admin.studio.mediaLibrary')}</div>
            <div className="text-[11px] text-zinc-500 mt-0.5">
              {t('admin.studio.mediaHint')}
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-zinc-100"
          >
            <X size={16} className="text-zinc-500" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <MediaLibrary />
        </div>
      </div>
    </div>
  );
}
