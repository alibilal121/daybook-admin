import PageTitle from "../../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../../components/ui/labels";
import { adminText, useAdminText } from "../../../i18n/adminText";
import PrivateLessonEditor from '../../../components/lesson-studio/PrivateLessonEditor';
import LessonSourceModal from '../../../components/lesson-studio/LessonSourceModal';
import BioLabThemePanel from '../../../components/lesson-studio/BioLabThemePanel';
import BioLabBlockEditor from '../../../components/lesson-studio/BioLabBlockEditor';
import {syncBioLabLayout,makeBioLabBlock} from '../../../lib/biolab-theme';
import PhysicsThemePanel from '../../../components/lesson-studio/PhysicsThemePanel';
import PhysicsBlockEditor from '../../../components/lesson-studio/PhysicsBlockEditor';
import {syncPhysicsLayout,makePhysicsBlock,createPhysicsFirstLesson} from '../../../lib/physics-theme';
import PdfMirrorSourceEditor from '../../../components/lesson-studio/PdfMirrorSourceEditor';
import ArabicThemePanel from '../../../components/lesson-studio/ArabicThemePanel';
import ArabicVisualBlock, { ARABIC_VISUAL_ROLES } from '../../../components/lesson-studio/ArabicVisualBlock';
import { makeArabicBlock, syncArabicLayout, applyArabicTheme } from '../../../lib/arabic-theme';
import ChemistryThemePanel from '../../../components/lesson-studio/ChemistryThemePanel';
import { makeChemistryBlock, syncChemistryLayout } from '../../../lib/chemistry-theme';
import ChemistryBlockEditor from '../../../components/lesson-studio/ChemistryBlockEditor';
import IslamicVisualBlock, { ISLAMIC_VISUAL_ROLES } from '../../../components/lesson-studio/IslamicVisualBlock';
import BiologyVisualBlock from '../../../components/BiologyVisualBlock';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocale } from '../../../contexts/LocaleContext';
import { useParams, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  Braces,
  Check,
  ChevronDown,
  ChevronRight,
  Ellipsis,
  Eye,
  Gamepad2,
  LoaderCircle,
  Maximize2,
  Minimize2,
  PenLine,
  TriangleAlert,
  Undo2,
} from 'lucide-react';
import { crud, lessonContentApi, lessonDraftApi, lessonPathApi, lessonMetaApi } from '../../../api/curriculum';
import BlockEditor from '../../../components/lesson-studio/BlockEditor';
import { TrueFalseBlock, MatchingBlock, FlashcardsBlock, QuizBlock } from '../../../components/lesson-studio/InteractiveBlocks';
import LessonLayoutRenderer from '../../../components/lesson-studio/LessonLayoutRenderer';
import SnippetPickerModal from '../../../components/lesson-studio/SnippetPickerModal';
import QuranRecitation from '../../../components/lesson-studio/QuranRecitation';
import QuranImportPanel from '../../../components/lesson-studio/QuranImportPanel';
import { ISLAMIC_PARTS, makeIslamicBlock, syncIslamicLayout, getIslamicTopics } from '../../../lib/islamic-theme';
import { BIOLOGY_PARTS, makeBiologyBlock } from '../../../lib/biology-theme';
import { BLOCK_TYPES, makeBlock } from '../../../components/lesson-studio/blockTypes';
import { renderRichText } from '../../../components/lesson-studio/richtext.jsx';
import PublishConfirmModal from '../../../components/lesson-studio/PublishConfirmModal';
import GameQuestionsPanel from '../../../components/lesson-studio/GameQuestionsPanel';
import { Palette, BookOpen, Pencil } from 'lucide-react';

const API_BASE = 'https://realtime.erydu.com';
const abs = (u) => (!u ? '' : u.startsWith('http') ? u : API_BASE + u);

const AUTOSAVE_DELAY = 20000;

// A single canonical school-lesson content body; independent of UI locale.
function canonicalLessonContent(loaded) {
  const source = loaded || {};
  return syncBioLabLayout(syncPhysicsLayout(syncArabicLayout(syncChemistryLayout(syncIslamicLayout({ ...source, version: source.version || 1,
    blocks: source.blocks || [], layout: source.layout || null })))));
}

const cx = (...classes) => classes.filter(Boolean).join(' ');

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600';

const STATUS_META = {
  draft: { label: 'Draft', dot: 'bg-zinc-400', badge: 'border-zinc-200 bg-zinc-50 text-zinc-700' },
  modified: { label: 'Modified', dot: 'bg-amber-500', badge: 'border-amber-200 bg-amber-50 text-amber-900' },
  in_review: { label: 'In review', dot: 'bg-blue-500', badge: 'border-blue-200 bg-blue-50 text-blue-900' },
  approved: { label: 'Approved', dot: 'bg-violet-500', badge: 'border-violet-200 bg-violet-50 text-violet-900' },
  published: { label: 'Published', dot: 'bg-emerald-500', badge: 'border-emerald-200 bg-emerald-50 text-emerald-900' },
  scheduled: { label: 'Scheduled', dot: 'bg-indigo-500', badge: 'border-indigo-200 bg-indigo-50 text-indigo-900' },
  archived: { label: 'Archived', dot: 'bg-zinc-300', badge: 'border-zinc-200 bg-white text-zinc-500' },
};

function StatusBadge({ status }) {
  useAdminText();

  const meta = STATUS_META[status] || {
    label: status || 'Unknown',
    dot: 'bg-zinc-400',
    badge: 'border-zinc-200 bg-zinc-50 text-zinc-700',
  };

  return (
    <span
      className={cx(
        'inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-medium',
        meta.badge,
      )}
    >
      <span aria-hidden="true" className={cx('h-1.5 w-1.5 rounded-full', meta.dot)} />
      {adminText(meta.label)}
    </span>
  );
}

function formatClock(date) {
  return date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

/** Closes a popover on outside pointer-down and on Escape. */
function useDismiss(open, onClose, containerRef, triggerRef) {
  useEffect(() => {
    if (!open) return undefined;

    const onPointerDown = (event) => {
      if (!containerRef.current?.contains(event.target)) onClose();
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose, containerRef, triggerRef]);
}

function ToolbarButton({ icon: Icon, label, onClick, active, hideLabel, buttonRef, ...rest }) {
  useAdminText();

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={onClick}
      className={cx(
        'inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-sm font-medium transition-colors sm:px-3',
        focusRing,
        active
          ? 'border-zinc-300 bg-zinc-100 text-zinc-900'
          : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50',
      )}
      {...rest}
    >
      <Icon aria-hidden="true" strokeWidth={1.75} className="h-4 w-4 shrink-0" />
      <span className={hideLabel ? 'sr-only' : 'hidden sm:inline'}>{adminText(label)}</span>
    </button>
  );
}

/** Shows whether the current edits are on the server yet. */
function SaveState({ saving, dirty, lastSaved, autoSaveEnabled }) {
  useAdminText();

  const { t } = useLocale();
  if (saving) {
    return (
      <span className="inline-flex items-center gap-1.5 text-zinc-500">
        <LoaderCircle
          aria-hidden="true"
          className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none"
        />{t('admin.auto.saving')}</span>
    );
  }
  if (dirty) {
    return (
      <span className="text-amber-700">
        {autoSaveEnabled ? adminText('Unsaved — saves automatically') : adminText('Unsaved changes')}
      </span>
    );
  }
  if (lastSaved) {
    return (
      <span className="inline-flex items-center gap-1 text-zinc-500">
        <Check aria-hidden="true" className="h-3.5 w-3.5 text-emerald-600" />{adminText(" Saved ")}{formatClock(lastSaved)}
      </span>
    );
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* Shared block renderer — flat preview and custom-layout preview      */
/* ------------------------------------------------------------------ */
function PreviewBlock({ block: b }) {
  useAdminText();

  const { t } = useLocale();
  if (b.props?.biologyRole) return <BiologyVisualBlock block={b} />;
  if (ARABIC_VISUAL_ROLES.includes(b.props?.arabicRole)) return <ArabicVisualBlock block={b} />;
  if (ISLAMIC_VISUAL_ROLES.includes(b.props?.islamicRole)) return <IslamicVisualBlock block={b} />;
  if (b.type === 'paragraph' && b.props?.islamicRole === 'verse') return <QuranRecitation block={b} />;
  if (b.type === 'paragraph' && ['question', 'notes'].includes(b.props?.islamicRole)) {
    return <ul className="islamic-lines">{(b.content?.[0]?.text || '').split('\n').filter(line => line.trim()).map((line,i) => <li key={i}>{renderRichText(line)}</li>)}</ul>;
  }
  if (b.type === 'heading') {
    const lvl = b.props?.level || 1;
    const Tag = `h${lvl}`;
    return (
      <Tag
        key={b.id}
        className={
          lvl === 1
            ? 'my-4 text-3xl font-bold tracking-tight'
            : lvl === 2
              ? 'my-3 text-2xl font-semibold tracking-tight'
              : 'my-2 text-xl font-semibold'
        }
      >
        {renderRichText(b.content?.[0]?.text || '')}
      </Tag>
    );
  }
  if (b.type === 'paragraph') {
    return (
      <p key={b.id} className="my-3 whitespace-pre-wrap text-base leading-relaxed text-zinc-800">
        {renderRichText(b.content?.[0]?.text || '')}
      </p>
    );
  }
  if (b.type === 'custom.image') {
    return b.props?.url ? (
      <figure key={b.id} className="my-4">
        <img src={abs(b.props.url)} alt={adminText(b.props.caption || '')} className="max-w-full rounded-lg" />
        {b.props.caption && (
          <figcaption className="mt-2 text-center text-sm text-zinc-500">
            {adminText(b.props.caption)}
          </figcaption>
        )}
      </figure>
    ) : null;
  }
  if (b.type === 'custom.video') {
    return b.props?.url ? (
      <figure key={b.id} className="my-4">
        <video src={abs(b.props.url)} controls className="w-full rounded-lg" />
        {b.props.caption && (
          <figcaption className="mt-2 text-center text-sm text-zinc-500">
            {adminText(b.props.caption)}
          </figcaption>
        )}
      </figure>
    ) : null;
  }
  if (b.type === 'custom.audio') {
    return b.props?.url ? (
      <figure key={b.id} className="my-4">
        <audio src={abs(b.props.url)} controls className="w-full" />
        {b.props.caption && (
          <figcaption className="mt-2 text-center text-sm text-zinc-500">
            {adminText(b.props.caption)}
          </figcaption>
        )}
      </figure>
    ) : null;
  }
  if (b.type === 'custom.answerCatcher' || b.type === 'custom.snakeKnowledge' || b.type === 'custom.answerCannon') {
    const meta = GAME_META && GAME_META[b.type];
    const icon = meta?.icon || '🎮';
    const label = meta?.label || b.type.replace('custom.', '');
    return (
      <div className="rounded-xl border border-violet-200 bg-violet-50 p-4 text-center">
        <div className="text-3xl mb-1">{icon}</div>
        <div className="text-sm font-bold text-violet-900">{adminText(label)}</div>
        <div className="text-xs text-violet-700 mt-1">{t('admin.auto.interactive_game_plays_live_in_the_student_app')}</div>
      </div>
    );
  }
  if (b.type === 'custom.callout') {
    const colors = {
      tip: 'bg-emerald-50 border-emerald-200 text-emerald-900',
      info: 'bg-blue-50 border-blue-200 text-blue-900',
      warning: 'bg-amber-50 border-amber-200 text-amber-900',
    };
    return (
      <div
        key={b.id}
        className={cx('my-3 rounded-lg border p-4', colors[b.props?.kind] || colors.info)}
      >
        {renderRichText(b.props?.text || '')}
      </div>
    );
  }
  if (b.type === 'custom.exercise') {
    return (
      <div
        key={b.id}
        className="my-3 rounded-lg border border-dashed border-zinc-300 p-4 text-sm text-zinc-500"
      >{t('admin.auto.exercise')}<span className="font-mono text-zinc-700">{b.props?.exercise_id || '—'}</span>
      </div>
    );
  }
  if (b.type === 'divider') return <hr key={b.id} className="my-6 border-zinc-200" />;
  // Interactive blocks
  if (b.type === 'custom.trueFalse') {
    return (
      <TrueFalseBlock
        key={b.id}
        props={b.props}
      />
    );
  }
  if (b.type === 'custom.matching') {
    return (
      <MatchingBlock
        key={b.id}
        props={b.props}
      />
    );
  }
  if (b.type === 'custom.flashcards') {
    return <FlashcardsBlock key={b.id} props={b.props} />;
  }
  if (b.type === 'custom.quiz') {
    return (
      <QuizBlock
        key={b.id}
        props={b.props}
      />
    );
  }

  if (b.type === 'custom.writing') {
    const prompt = b.props?.prompt || '';
    const hint = b.props?.hint || '';
    const sample = b.props?.sample || '';
    const minLength = Number(b.props?.minLength) || 2;
    const maxLength = Number(b.props?.maxLength) || 80;
    const rows = Number(b.props?.rows) || 3;
    return (
      <div key={b.id} className="my-5 rounded-xl border border-zinc-200 bg-white p-5">
        <div className="mb-3 text-[10px] font-bold uppercase tracking-widest text-zinc-400">
          <span className="inline-flex items-center gap-1"><Pencil size={13} />{adminText(" Writing")}</span>
        </div>
        <p className="mb-3 text-base font-medium text-zinc-900">{prompt || adminText('(no prompt set)')}</p>
        {hint && (
          <p className="mb-2 text-xs text-zinc-500">
            <span className="font-medium">{t('admin.auto.hint')}</span> {adminText(hint)}
          </p>
        )}
        <textarea
          disabled
          rows={rows}
          placeholder={adminText("Student types here…")}
          className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-base text-zinc-400 placeholder:text-zinc-400 bg-zinc-50"
        />
        <div className="mt-2 flex items-center justify-between text-xs text-zinc-500">
          <span className="tabular-nums">0 / {maxLength}</span>
          <span className="rounded-lg bg-emerald-600/40 px-4 py-1.5 text-xs font-semibold text-white cursor-not-allowed">{t('admin.auto.check')}</span>
        </div>
        {sample && (
          <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">
            <div className="font-semibold">{adminText("✓ Sample answer (shown after submit)")}</div>
            <div className="mt-2 text-xs">
              <span className="font-medium">{t('admin.auto.sample')}</span>{' '}
              <span className="font-mono text-sm">{sample}</span>
            </div>
          </div>
        )}
        <div className="mt-2 text-[10px] text-zinc-400">{adminText(" Min ")}{minLength}{adminText(" characters · preview only ")}</div>
      </div>
    );
  }

  return null;
}

const renderPreviewBlockHelper = (block) => <PreviewBlock key={block.id} block={block} />;

export default function LessonStudio() {
  useAdminText();

  const { t, lang } = useLocale();
  const themeLabel = (en, ar) => lang === 'ar' ? ar : en;
  const { id } = useParams();
  const [lesson, setLesson] = useState(null);
  const [content, setContentState] = useState({ version: 1, blocks: [] });
  const setContent = useCallback(updater => setContentState(current => canonicalLessonContent(typeof updater === 'function' ? updater(current) : updater)), []);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const mirrorBlock = content.blocks.find(b=>b.props?.pdfMirror);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [showSource, setShowSource] = useState(false);
  const [showPrivateCode, setShowPrivateCode] = useState(false);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [computedStatus, setComputedStatus] = useState('draft');
  const [autoSaveEnabled, setAutoSaveEnabled] = useState(true);
  const [savedSnapshot, setSavedSnapshot] = useState(null);
  const [gamePanelOpen, setGamePanelOpen] = useState(false);
  const [lessonPath, setLessonPath] = useState(null);
  const [siblingLessons, setSiblingLessons] = useState([]);
  const [switchOpen, setSwitchOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [showLayoutModal, setShowLayoutModal] = useState(false);
  const [showSnippets, setShowSnippets] = useState(false);
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState('');

  // Refs let the save routine read the newest content without re-creating itself.
  const contentRef = useRef(content);
  const savingRef = useRef(false);
  const dirtyRef = useRef(false);
  const switchRef = useRef(null);
  const switchTriggerRef = useRef(null);
  const moreRef = useRef(null);
  const moreTriggerRef = useRef(null);

  useEffect(() => {
    contentRef.current = content;
  }, [content]);

  useEffect(() => {
    dirtyRef.current = dirty;
  }, [dirty]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setLoadError(null);
      try {
        const [lessonRes, contentRes, pathRes] = await Promise.all([
          crud('lessons').get(id),
          lessonContentApi.get(id),
          lessonPathApi.get(id).catch(() => null),
        ]);
        if (cancelled) return;
        setLesson(lessonRes);
        const loadedContent = contentRes.content || { version: 1, blocks: [] };
        const canonical = canonicalLessonContent(loadedContent);
        setContent(canonical);
        setSavedSnapshot(JSON.stringify(canonical));
        setComputedStatus(contentRes.computed_status || 'draft');
        setLessonPath(pathRes);
        setDirty(false);
        setLastSaved(null);

        // Fetch other lessons in the same unit
        try {
          const unitId = (lessonRes && lessonRes.unit_id) || (pathRes && pathRes.unit_id);
          if (unitId) {
            const sib = await crud('lessons').list({ unit_id: unitId });
            if (!cancelled && Array.isArray(sib)) {
              setSiblingLessons(sib.filter((x) => x.id !== id));
            }
          }
        } catch {
          /* ignore */
        }
      } catch (e) {
        if (cancelled) return;
        const message = e.response?.data?.error || 'Failed to load lesson';
        setLoadError(message);
        toast.error(adminText(message));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const useIslamicTheme = (role) => {
    const current = contentRef.current;
    if (current.layout?.html && current.layout?.theme !== 'islamic') {
      if (!current.blocks?.length) {
        toast.info(adminText(themeLabel('This HTML lesson needs editable text blocks before applying a block theme.', 'هذا الدرس مكتوب بـ HTML. أضف بلوكات نصية قابلة للتعديل قبل تطبيق الثيم.')));
        return;
      }
      if (!window.confirm(themeLabel('Replace the current custom layout with the Islamic block theme?', 'استبدال التخطيط الحالي بالثيم الإسلامي للبلوكات؟'))) return;
    }
    setContent(c => ({ ...c, blocks: role ? [...c.blocks, makeIslamicBlock(role, makeBlock)] : c.blocks, layout: { ...c.layout, theme: 'islamic' } }));
    setDirty(true);
  };

  const useArabicTheme = (role) => {
    const current = contentRef.current;
    if (current.layout?.html && current.layout?.theme !== 'arabic' && !window.confirm(themeLabel('Apply the Arabic Grammar block theme? Existing blocks and answers will be preserved; the custom layout will be replaced.', 'تطبيق ثيم قواعد العربية؟ تبقى البلوكات والإجابات محفوظة ويُستبدل التخطيط المخصص.'))) return;
    setContent(c => applyArabicTheme({ ...c, blocks: role ? [...c.blocks, makeArabicBlock(role, makeBlock)] : c.blocks }));
    setDirty(true);
  };

  const addPhysicsSection = (role) => {
    const current=contentRef.current;
    if(current.blocks?.some(b=>!b.props?.physicsRole)) {toast.error(adminText('هذا الدرس يحتوي بلوكات من تخطيط سابق. ابدأ بدرس فارغ لحماية المحتوى والأنشطة الحالية.'));return;}
    setContent(c=>({...c,blocks:role?[...c.blocks,makePhysicsBlock(role,makeBlock)]:c.blocks,layout:{...c.layout,theme:'physlab',physicsChapter:c.layout?.physicsChapter||1,physicsLessonId:id}}));setDirty(true);
  };

  const addChemistrySection = (role) => {
    const current = contentRef.current;
    if (current.layout?.theme && current.layout.theme !== 'chemistry') {
      toast.error(adminText('احفظ نسخة من التخطيط الحالي قبل استبدال الثيم.')); return;
    }
    setContent(c => ({...c, blocks:role ? [...c.blocks, makeChemistryBlock(role, makeBlock)] : c.blocks, layout:{...c.layout,theme:'chemistry'}}));
    setDirty(true);
  };

  const addBioLabSection = role => {const c=contentRef.current;if(c.layout?.theme && !['biolab','biology'].includes(c.layout.theme)){toast.error(adminText('احفظ نسخة من الثيم الحالي أولاً.'));return;}if(c.layout?.html&&c.layout?.theme!=='biolab'){toast.error(adminText('احفظ نسخة من التخطيط الحالي قبل استبداله.'));return;}setContent(prev=>syncBioLabLayout({...prev,blocks:role?[...prev.blocks,makeBioLabBlock(role,makeBlock)]:prev.blocks,layout:{...prev.layout,theme:'biolab',biolab:{...(prev.layout?.biolab||{}),lessonId:id,title:prev.layout?.biolab?.title||'',chapter:prev.layout?.biolab?.chapter||1}}}));setDirty(true);};
  const addBiologySection = (role) => {
    if (lessonPath?.grade_id !== 'grade-9' || lessonPath?.subject_id !== 'sub-biology') {
      toast.error(adminText('ثيم الأحياء متاح لأحياء الثالث المتوسط فقط.'));
      return;
    }
    const current = contentRef.current;
    if (current.layout?.html) {
      toast.error(adminText('احفظ تخطيط HTML الحالي أو أزله أولاً قبل إضافة بلوكات الأحياء.'));
      return;
    }
    if (current.layout?.theme && current.layout.theme !== 'biology') {
      toast.error(adminText('الدرس يستخدم ثيماً آخر؛ لا يمكن استبداله تلقائياً.'));
      return;
    }
    setContent(c => ({ ...c, blocks: role ? [...c.blocks, makeBiologyBlock(role, makeBlock)] : c.blocks,
      layout: {...(c.layout || {}), theme: 'biology'} }));
    setDirty(true);
  };

  const addBlock = (type) => {
    setContent((c) => ({ ...c, blocks: [...c.blocks, makeBlock(type)] }));
    setDirty(true);
  };

  const updateBlock = (i, next) => {
    setContent((c) => {
      const b = [...c.blocks];
      b[i] = next;
      return { ...c, blocks: b };
    });
    setDirty(true);
  };

  const moveBlock = (i, dir) => {
    setContent((c) => {
      const b = [...c.blocks];
      const j = i + dir;
      if (j < 0 || j >= b.length) return c;
      [b[i], b[j]] = [b[j], b[i]];
      return { ...c, blocks: b };
    });
    setDirty(true);
  };

  const deleteBlock = (i) => {
    if (!window.confirm('Delete this block?')) return;
    setContent((c) => ({ ...c, blocks: c.blocks.filter((_, x) => x !== i) }));
    setDirty(true);
  };

  /**
   * Writes the current content to the server.
   * Returns true on success so callers (publish) can depend on it.
   */
  const persist = useCallback(
    async ({ silent } = {}) => {
      if (savingRef.current) return false;
      savingRef.current = true;
      setSaving(true);

      // Snapshot current language's content
      const localContent = {
        version: contentRef.current.version || 1,
        blocks: contentRef.current.blocks || [],
        layout: contentRef.current.layout || null,
      };
      const localSerialized = JSON.stringify(localContent);

      const snapshot = {
        ...contentRef.current,
        version: localContent.version,
        blocks: localContent.blocks,
        layout: localContent.layout,
      };
      const serialized = JSON.stringify(snapshot);

      try {
        await lessonContentApi.save(id, snapshot);
        setSavedSnapshot(localSerialized);
        setLastSaved(new Date());
        const currentNormalized = {
          version: contentRef.current.version || 1,
          blocks: contentRef.current.blocks || [],
          layout: contentRef.current.layout || null,
        };
        if (JSON.stringify(currentNormalized) === localSerialized) setDirty(false);
        // Save doesn't publish, so ask the server what the status is now.
        try {
          const fresh = await lessonContentApi.get(id);
          setComputedStatus(fresh.computed_status || 'draft');
        } catch {
          /* ignore */
        }
        if (!silent) toast.success(adminText('Saved'));
        return true;
      } catch (e) {
        if (!silent) toast.error(adminText(e.response?.data?.error || 'Save failed'));
        return false;
      } finally {
        savingRef.current = false;
        setSaving(false);
      }
    },
    [id],
  );

  const handleJsonImport = (incoming, mode) => {
    setContent((c) => {
      if (mode === 'replace') return incoming;
      // append — need new ids to avoid collision
      const merged = [...c.blocks];
      const existing = new Set(merged.map((b) => b.id));
      for (const blk of incoming.blocks) {
        let blockId = blk.id;
        let n = 1;
        while (existing.has(blockId)) blockId = `${blk.id}_${n++}`;
        merged.push({ ...blk, id: blockId });
        existing.add(blockId);
      }
      return { ...c, blocks: merged };
    });
    setDirty(true);
  };

  // ── Auto-save once edits pause ──
  useEffect(() => {
    if (!autoSaveEnabled || !dirty) return undefined;
    const timer = setTimeout(() => {
      persist({ silent: true });
    }, AUTOSAVE_DELAY);
    return () => clearTimeout(timer);
  }, [content, dirty, autoSaveEnabled, persist]);

  // ── Ctrl/Cmd+S saves ──
  useEffect(() => {
    const onKey = (event) => {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 's') return;
      event.preventDefault();
      if (dirtyRef.current && !savingRef.current) persist();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [persist]);

  // ── Warn before leaving with unsaved edits ──
  useEffect(() => {
    const onBeforeUnload = (event) => {
      if (!dirtyRef.current) return;
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, []);

  // ── Discard changes ──
  const discardChanges = () => {
    if (!savedSnapshot) return;
    if (!window.confirm('Discard all unsaved changes?')) return;
    try {
      setContent(JSON.parse(savedSnapshot));
      setDirty(false);
      toast.success(adminText('Changes discarded'));
    } catch {
      toast.error(adminText('Could not restore the last saved version'));
    }
  };

  // ── Schedule publish (postpone) ──
  const schedulePublish = async (whenIso) => {
    try {
      await lessonDraftApi.schedule(id, whenIso);
      setLesson((l) => ({ ...l, scheduled_publish_at: whenIso }));
      setComputedStatus(whenIso ? 'scheduled' : 'draft');
      toast.success(adminText(whenIso ? 'Scheduled' : 'Schedule cancelled'));
      setShowPublishModal(false);
    } catch (e) {
      toast.error(adminText(e.response?.data?.error || 'Schedule failed'));
    }
  };

  const saveLayout = (layout) => {
    setContent((c) => ({ ...c, layout }));
    setDirty(true);
    setShowLayoutModal(false);
    toast.success(adminText('Layout saved — click Save to persist'));
  };

  const clearLayout = () => {
    if (!window.confirm('Remove custom layout and go back to default blocks?')) return;
    setContent((c) => {
      const next = { ...c };
      delete next.layout;
      return next;
    });
    setDirty(true);
    setShowLayoutModal(false);
    toast.success(adminText('Layout removed — click Save to persist'));
  };

  const saveTitle = async () => {
    const trimmed = titleDraft.trim();
    setEditingTitle(false);
    if (!trimmed || trimmed === lesson.title) return;
    try {
      await lessonMetaApi.update(id, { title_en: trimmed });
      setLesson(l => ({ ...l, title_en: trimmed, title: trimmed }));
      toast.success(adminText('Title updated'));
    } catch (e) {
      toast.error(adminText(e.response?.data?.error || 'Could not update title'));
    }
  };

  const isPub = lesson?.status === 'published';
  // A live lesson with edits still needs a way to push them, so publish and
  // unpublish are separate controls rather than one toggle.
  const hasUnpublishedEdits = isPub && (dirty || computedStatus === 'modified');
  const showPublish = !isPub || hasUnpublishedEdits;

  // Publishing sends the saved version, so save first and stop if that fails.
  const openPublish = async () => {
    if (!lesson) return;
    if (dirty) {
      const ok = await persist({ silent: true });
      if (!ok) {
        toast.error(adminText('Save failed — your edits are not published'));
        return;
      }
    }
    setShowPublishModal(true);
  };

  const doPublish = async () => {
    try {
      await lessonContentApi.publish(id);
      setLesson((l) => ({ ...l, status: 'published' }));
      setComputedStatus('published');
      toast.success(adminText('Published — students now see the latest version'));
      setShowPublishModal(false);
    } catch (e) {
      toast.error(adminText(e.response?.data?.error || 'Publish failed'));
    }
  };

  const doUnpublish = async () => {
    if (!window.confirm('Unpublish this lesson? Students will stop seeing it.')) return;
    try {
      await lessonContentApi.unpublish(id);
      setLesson((l) => ({ ...l, status: 'draft' }));
      setComputedStatus('draft');
      toast.success(adminText('Unpublished'));
    } catch (e) {
      toast.error(adminText(e.response?.data?.error || 'Unpublish failed'));
    }
  };

  useEffect(() => {
    if (!fullscreen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setFullscreen(false);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [fullscreen]);

  const closeSwitch = useCallback(() => setSwitchOpen(false), []);
  const closeMore = useCallback(() => setMoreOpen(false), []);
  useDismiss(switchOpen, closeSwitch, switchRef, switchTriggerRef);
  useDismiss(moreOpen, closeMore, moreRef, moreTriggerRef);

  // Leaving for another lesson would drop unsaved edits.
  const confirmLeave = (event) => {
    if (dirty && !window.confirm('You have unsaved changes. Leave this lesson anyway?')) {
      event.preventDefault();
      return;
    }
    setSwitchOpen(false);
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl">
        <div className="h-4 w-64 animate-pulse rounded bg-zinc-200 motion-reduce:animate-none" />
        <div className="mt-4 h-20 animate-pulse rounded-xl bg-white motion-reduce:animate-none" />
        <div className="mt-5 grid gap-5 lg:grid-cols-[220px_1fr]">
          <div className="hidden h-64 animate-pulse rounded-xl bg-white motion-reduce:animate-none lg:block" />
          <div className="h-64 animate-pulse rounded-xl bg-white motion-reduce:animate-none" />
        </div>
        <p className="sr-only" aria-live="polite">{t('admin.auto.loading_lesson')}</p>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="mx-auto max-w-md rounded-xl border border-zinc-200 bg-white p-12 text-center">
        <TriangleAlert aria-hidden="true" className="mx-auto h-6 w-6 text-amber-500" />
        <p className="mt-3 font-medium text-zinc-900">
          {loadError ? adminText('Lesson didn’t load') : adminText('Lesson not found')}
        </p>
        <p className="mt-1 text-sm text-zinc-500">{loadError || `${adminText("No lesson matches the id ")}${id}.`}</p>
        <Link
          to="/curriculum/lessons"
          className={cx(
            'mt-4 inline-flex items-center rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50',
            focusRing,
          )}
        >{t('admin.auto.back_to_lessons')}</Link>
      </div>
    );
  }

  const crumbLink = cx('rounded transition-colors hover:text-zinc-900', focusRing);
  const crumbSep = <ChevronRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-zinc-300" />;

  const page = (
    <div className="mx-auto max-w-7xl">
      <nav aria-label={adminText(t('admin.auto.breadcrumb'))} className="mb-8">
        <ol className="flex flex-wrap items-center gap-1.5 text-sm text-zinc-500">
          <li>
            <Link to="/curriculum" className={crumbLink}>{t('admin.auto.curriculum')}</Link>
          </li>
          {lessonPath && (
            <>
              <li>{crumbSep}</li>
              <li>
                <Link to={`/curriculum/grades?stage_id=${lessonPath.stage_id}`} className={crumbLink}>
                  {(lessonPath.stage_name_ar || lessonPath.stage_name_en) || lessonPath.stage_code || '—'}
                </Link>
              </li>
              <li>{crumbSep}</li>
              <li>
                <Link
                  to={`/curriculum/grades?stage_id=${lessonPath.stage_id}&grade_id=${lessonPath.grade_id}`}
                  className={crumbLink}
                >
                  {(lessonPath.grade_name_ar || lessonPath.grade_name_en) || lessonPath.grade_code || '—'}
                </Link>
              </li>
              <li>{crumbSep}</li>
              <li>
                <Link
                  to={lessonPath.grade_id ? `/curriculum/subjects?grade_id=${lessonPath.grade_id}` : '/curriculum/subjects'}
                  className={cx('flex items-center gap-1.5', crumbLink)}
                >
                  {lessonPath.subject_color && (
                    <span
                      aria-hidden="true"
                      className="inline-block h-2 w-2 rounded-full"
                      style={{ background: lessonPath.subject_color }}
                    />
                  )}
                  {(lessonPath.subject_name_ar || lessonPath.subject_name_en) || lessonPath.subject_code || '—'}
                </Link>
              </li>
              <li>{crumbSep}</li>
              <li>
                <Link to={`/curriculum/units?term_id=${lessonPath.term_id}`} className={crumbLink}>
                  {lessonPath.term_code || adminText('Term')}
                </Link>
              </li>
              <li>{crumbSep}</li>
              <li className="min-w-0">
                <Link
                  to={`/curriculum/lessons?unit_id=${lessonPath.unit_id}`}
                  className={cx('block truncate', crumbLink)}
                >
                  {lessonPath.unit_title_en || lessonPath.unit_id || '—'}
                </Link>
              </li>
            </>
          )}
          <li>{crumbSep}</li>
          <li aria-current="page" className="min-w-0 truncate font-medium text-zinc-900">
            {lesson.title || lesson.title_ar || lesson.title_en || lesson.id}
          </li>
        </ol>
      </nav>

      {/* Toolbar stays in reach while a long lesson scrolls. */}
      <div className="sticky top-0 z-30 -mx-4 px-4 pb-3 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        {/* Covers the page's top padding, which sticky positioning leaves exposed. */}
        <div aria-hidden="true" className="absolute inset-x-0 bottom-full h-6 bg-zinc-100" />
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl border border-zinc-200 bg-white p-3">
          {lessonPath?.subject_color && (
            <div
              aria-hidden="true"
              className="hidden w-1 self-stretch rounded-full sm:block"
              style={{ background: lessonPath.subject_color }}
            />
          )}

          <div className="min-w-0 flex-1">
            <div className="flex min-w-0 items-center gap-2">
              {editingTitle ? (
                <input
                  autoFocus
                  value={titleDraft}
                  onChange={(e) => setTitleDraft(e.target.value)}
                  onBlur={saveTitle}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') { e.preventDefault(); saveTitle(); }
                    if (e.key === 'Escape') { setEditingTitle(false); }
                  }}
                  className="min-w-0 rounded-lg border border-emerald-600 bg-white px-2 py-0.5 text-base font-semibold tracking-tight text-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setTitleDraft(lesson.title || lesson.title_ar || lesson.title_en || '');
                    setEditingTitle(true);
                  }}
                  title={adminText(t('admin.auto.click_to_rename'))}
                  className="group -mx-1 flex min-w-0 items-center gap-1.5 rounded-lg px-1 text-start transition-colors hover:bg-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
                >
                  <PageTitle contextual as="h1" className="truncate text-base font-semibold tracking-tight text-zinc-900">
                    {headingLabel(lesson.title || lesson.title_ar || lesson.title_en || lesson.id)}
                  </PageTitle>
                  <PenLine aria-hidden="true" strokeWidth={1.75} className="h-3.5 w-3.5 shrink-0 text-zinc-300 opacity-0 transition-opacity group-hover:opacity-100" />
                </button>
              )}
              <StatusBadge status={computedStatus} />

              {siblingLessons.length > 0 && (
                <div ref={switchRef} className="relative shrink-0">
                  <button
                    ref={switchTriggerRef}
                    type="button"
                    onClick={() => setSwitchOpen((o) => !o)}
                    aria-expanded={switchOpen}
                    aria-label={adminText(t('admin.auto.switch_to_another_lesson_in_this_unit'))}
                    className={cx(
                      'flex cursor-pointer items-center rounded-md p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700',
                      focusRing,
                    )}
                  >
                    <ChevronDown aria-hidden="true" className="h-4 w-4" />
                  </button>

                  {switchOpen && (
                    <div className="absolute left-0 top-full z-50 mt-1.5 max-h-96 w-72 overflow-auto rounded-xl border border-zinc-200 bg-white p-1.5 shadow-lg shadow-zinc-900/5">
                      <p className="px-2.5 py-1.5 text-xs text-zinc-500">{t('admin.auto.other_lessons_in_this_unit')}</p>
                      {siblingLessons.map((sib) => (
                        <Link
                          key={sib.id}
                          to={`/curriculum/lessons/${sib.id}/content`}
                          onClick={confirmLeave}
                          className={cx(
                            'block truncate rounded-lg px-2.5 py-2 text-sm text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-900',
                            focusRing,
                          )}
                        >
                          {sib.title || sib.id}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-zinc-500">
              <span>
                {content.blocks.length}{adminText(" block")}{content.blocks.length === 1 ? '' : 's'}
              </span>
              {(saving || dirty || lastSaved) && (
                <>
                  <span aria-hidden="true" className="text-zinc-300">·</span>
                  <span aria-live="polite">
                    <SaveState
                      saving={saving}
                      dirty={dirty}
                      lastSaved={lastSaved}
                      autoSaveEnabled={autoSaveEnabled}
                    />
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <ToolbarButton
              icon={previewMode ? PenLine : Eye}
              label={adminText(previewMode ? 'Edit' : 'Preview')}
              onClick={() => setPreviewMode((v) => !v)}
              active={previewMode}
            />
            <ToolbarButton
              icon={fullscreen ? Minimize2 : Maximize2}
              label={adminText(fullscreen ? 'Exit full screen' : 'Full screen')}
              hideLabel
              title={adminText(fullscreen ? 'Exit full screen' : 'Full screen')}
              onClick={() => setFullscreen((v) => !v)}
              active={fullscreen}
            />

            <div ref={moreRef} className="relative">
              <ToolbarButton
                buttonRef={moreTriggerRef}
                icon={Ellipsis}
                label={adminText(t('admin.auto.more_actions'))}
                hideLabel
                title={adminText(t('admin.auto.more_actions'))}
                aria-expanded={moreOpen}
                onClick={() => setMoreOpen((o) => !o)}
                active={moreOpen}
              />
            <ToolbarButton
              icon={Gamepad2}
              label={adminText(t('admin.auto.game_questions'))}
              onClick={() => setGamePanelOpen(true)}
              active={gamePanelOpen}
            />
              {moreOpen && (
                <div className="absolute end-0 top-full z-50 mt-1.5 w-60 max-w-[calc(100vw-2rem)] rounded-xl border border-zinc-200 bg-white p-1.5 shadow-lg shadow-zinc-900/5">
                  <button type="button" onClick={() => { setMoreOpen(false); setShowPrivateCode(true); }} className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-start text-sm text-zinc-700 hover:bg-zinc-100">
                    <Braces size={16} aria-hidden="true" />{themeLabel('Edit lesson code', 'تعديل كود الدرس')}
                  </button>
                  {!mirrorBlock && !content.layout?.theme && (
                    <button type="button" onClick={() => { setMoreOpen(false); setShowSnippets(true); }} className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-start text-sm text-zinc-700 hover:bg-zinc-100">
                      <BookOpen size={16} aria-hidden="true" />{themeLabel('Insert snippet', 'إدراج مقتطف')}
                    </button>
                  )}
                  <button type="button" onClick={() => { setMoreOpen(false); setShowSource(true); }} className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-start text-sm text-zinc-700 hover:bg-zinc-100">
                    <Braces size={16} aria-hidden="true" />{themeLabel('Lesson data (JSON)', 'بيانات الدرس (JSON)')}
                  </button>
                  <div className="my-1.5 border-t border-zinc-100" />
                  <button
                    type="button"
                    disabled={!dirty}
                    onClick={() => {
                      setMoreOpen(false);
                      discardChanges();
                    }}
                    className={cx(
                      'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-start text-sm transition-colors',
                      focusRing,
                      dirty
                        ? 'cursor-pointer text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900'
                        : 'cursor-not-allowed text-zinc-400',
                    )}
                  >
                    <Undo2 aria-hidden="true" strokeWidth={1.75} className="h-4 w-4 text-zinc-400" />{actionLabel(t('admin.auto.discard_changes'))}</button>

                  <div className="my-1.5 border-t border-zinc-100" />

                  <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-sm text-zinc-700 transition-colors hover:bg-zinc-100">{t('admin.auto.auto_save')}<input
                      type="checkbox"
                      checked={autoSaveEnabled}
                      onChange={(e) => setAutoSaveEnabled(e.target.checked)}
                      className={cx('h-4 w-4 cursor-pointer accent-emerald-600', focusRing)}
                    />
                  </label>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => persist()}
              disabled={saving || !dirty}
              className={cx(
                'inline-flex h-9 items-center rounded-lg border px-3 text-sm font-medium transition-colors',
                focusRing,
                dirty && !saving
                  ? 'cursor-pointer border-zinc-900 bg-zinc-900 text-white hover:bg-zinc-800'
                  : 'cursor-not-allowed border-zinc-200 bg-white text-zinc-400',
              )}
            >
              {actionLabel(saving ? adminText('Saving') : dirty ? adminText('Save') : adminText('Saved'))}
            </button>

            {isPub && (
              <button
                type="button"
                onClick={doUnpublish}
                className={cx(
                  'inline-flex h-9 cursor-pointer items-center rounded-lg border border-zinc-200 bg-white px-3 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50',
                  focusRing,
                )}
              >{actionLabel(t('admin.auto.unpublish'))}</button>
            )}

            {showPublish && (
              <button
                type="button"
                onClick={openPublish}
                className={cx(
                  'inline-flex h-9 cursor-pointer items-center rounded-lg bg-emerald-600 px-3.5 text-sm font-medium text-white transition-colors hover:bg-emerald-700',
                  focusRing,
                )}
              >
                {actionLabel(hasUnpublishedEdits ? adminText('Publish changes') : adminText('Publish'))}
              </button>
            )}
          </div>
        </div>
      </div>

      {hasUnpublishedEdits && (
        <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <PenLine aria-hidden="true" strokeWidth={1.75} className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <div>
            <p className="font-medium">{t('admin.auto.this_lesson_has_unpublished_changes')}</p>
            <p className="mt-0.5 text-amber-800">{adminText(" Students still see the last published version. Choose Publish changes to make your edits live. ")}</p>
          </div>
        </div>
      )}

      {lessonPath && !lessonPath.subject_id && (
        <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <TriangleAlert aria-hidden="true" strokeWidth={1.75} className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <div>
            <p className="font-medium">{adminText("This lesson isn’t linked to a subject")}</p>
            <p className="mt-0.5 text-amber-800">{adminText(" Check the unit → term → subject chain before publishing, or students won’t find it. ")}</p>
          </div>
        </div>
      )}

      {content.layout?.theme === 'islamic' && <style>{content.layout.css}</style>}
      {!previewMode ? (mirrorBlock ? <PdfMirrorSourceEditor source={mirrorBlock.props.pdfMirror} onChange={source=>{
        setContent(c=>{const blocks=c.blocks.map(b=>b.id===mirrorBlock.id?{...b,props:{...b.props,pdfMirror:source}}:b);return {...c,blocks,...(c.i18n?.ar?{i18n:{...c.i18n,ar:{...c.i18n.ar,blocks}}}:{})};});setDirty(true);
      }}/> : (
        <div className="mt-5 grid gap-5 lg:grid-cols-[220px_1fr]">
          <div className="h-fit rounded-xl border border-zinc-200 bg-white p-2 lg:sticky lg:top-24">
            {(lessonPath?.subject_id === 'sub-arabic-grammar' || lessonPath?.subject_id === 'sub-arabic' || content.layout?.theme === 'arabic') && <ArabicThemePanel active={content.layout?.theme === 'arabic'} onApply={() => useArabicTheme()} onAdd={useArabicTheme} />}
            {lessonPath?.subject_id !== 'sub-arabic-grammar' && lessonPath?.subject_id !== 'sub-arabic' && content.layout?.theme !== 'arabic' && lessonPath?.subject_id !== 'sub-chemistry' && lessonPath?.subject_id !== 'sub-physics' && lessonPath?.subject_id !== 'sub-biology' && !(lessonPath?.grade_id === 'grade-9' && lessonPath?.subject_id === 'sub-biology') && <section className="mb-3 rounded-lg border border-amber-200 bg-amber-50/60 p-2" aria-label={adminText(themeLabel('Islamic theme', 'الثيم الإسلامي'))}>
              <h2 className="px-1 py-1.5 text-sm font-semibold text-teal-900">{headingLabel(themeLabel('Islamic theme', 'الثيم الإسلامي'))}</h2>
              <p className="px-1 pb-2 text-xs text-amber-900">{themeLabel('Amiri and Cairo · teal and gold · editable text blocks', 'خط الأميري والقاهرة · أخضر وذهبي · بلوكات نصية قابلة للتعديل')}</p>
              <button type="button" onClick={() => useIslamicTheme()} disabled={content.layout?.theme === 'islamic'} className="mb-2 w-full rounded-lg border border-amber-300 bg-white px-2 py-2 text-xs font-medium text-teal-900 disabled:opacity-60">{actionLabel(content.layout?.theme === 'islamic' ? themeLabel('Theme active', 'الثيم مفعل') : themeLabel('Use Islamic theme', 'استخدام الثيم الإسلامي'))}</button>
              <details className="mb-2 p-1 text-xs text-teal-900"><summary className="cursor-pointer">{themeLabel('Theme guide', 'طريقة استخدام الثيم')}</summary><p className="mt-2 leading-6">{themeLabel('Choose a section and type normally. Explanation tables have editable cells plus add/remove row and column controls. Reuse comparison examples, rule formulas, labeled notes, and relationship diagrams. Use one line per answer or note. Quran verses support audio and exact word timings. Import a surah or verse range below, preview, save, then publish. For extensions see docs/islamic-visual-components.md in the admin project.', 'اختر نوع القسم واكتب النص بصورة طبيعية. الجدول التوضيحي يدعم تحرير الخلايا وإضافة الصفوف والأعمدة وحذفها. أعد استخدام أمثلة المقارنة والقواعد والملاحظات المسمّاة ومخططات العلاقات. اكتب كل إجابة أو ملاحظة بسطر مستقل. بلوك الآية يدعم الصوت وتوقيت الكلمات. استورد سورة أو مجموعة آيات أدناه ثم عاين واحفظ وانشر. دليل التطوير: docs/islamic-visual-components.md في مشروع الإدارة.')}</p></details>
              <QuranImportPanel onImport={blocks => { setContent(c => ({ ...c, blocks: [...c.blocks, ...blocks], layout: { ...c.layout, theme: 'islamic' } })); setDirty(true); }} />
              <div className="grid grid-cols-2 gap-1 lg:grid-cols-1">
                {ISLAMIC_PARTS.map(part => <button type="button" key={part.role} onClick={() => useIslamicTheme(part.role)} className="rounded-lg px-2 py-2 text-start text-xs text-teal-900 hover:bg-amber-100">+ {actionLabel(lang === 'ar' ? part.labelAr : part.label)}</button>)}
              </div>
            </section>}
            {lessonPath?.grade_id === 'grade-9' && lessonPath?.subject_id === 'sub-biology' && <section className="mb-3 rounded-lg border border-teal-300 bg-teal-50 p-2" aria-label="ثيم الأحياء">
              <h2 className="px-1 py-1.5 text-sm font-bold text-teal-900">ثيم أحياء الثالث المتوسط</h2>
              <p className="px-1 pb-2 text-xs text-teal-900">ثيم علمي مستقل مستوحى من الملزمة، وجميع المكونات قابلة للتحرير.</p>
              <button type="button" onClick={() => addBiologySection()} disabled={content.layout?.theme === 'biology'} className="mb-2 w-full rounded border border-teal-400 bg-white px-2 py-2 text-xs text-teal-900 disabled:opacity-60">{actionLabel(content.layout?.theme === 'biology' ? 'ثيم الأحياء مفعّل' : 'استخدام ثيم الأحياء')}</button>
              <div className="grid grid-cols-2 gap-1 lg:grid-cols-1">{BIOLOGY_PARTS.map(part=><button type="button" key={part.role} onClick={() => addBiologySection(part.role)} className="rounded p-2 text-start text-xs text-teal-900 hover:bg-teal-100">+ {actionLabel(part.labelAr)}</button>)}</div>
            </section>}
            {(content.layout?.theme === 'biolab' || (lessonPath?.subject_id === 'sub-biology' && lessonPath?.grade_id !== 'grade-9')) && <BioLabThemePanel content={content} onApply={()=>addBioLabSection()} onAdd={addBioLabSection} onMeta={biolab=>{setContent(c=>syncBioLabLayout({...c,layout:{...c.layout,biolab}}));setDirty(true);}} />}
            {(lessonPath?.subject_id === 'sub-physics' || content.layout?.theme === 'physlab') && <PhysicsThemePanel content={content} onApply={()=>addPhysicsSection()} onAdd={addPhysicsSection} onChapter={chapter=>{setContent(c=>({...c,layout:{...c.layout,physicsChapter:chapter}}));setDirty(true);}} onFirstLesson={()=>{if(contentRef.current.blocks?.length)return;const first=createPhysicsFirstLesson();first.physicsBook.lessonKey=id;setContent(first);setDirty(true);}} />}
            {(lessonPath?.subject_id === 'sub-chemistry' || content.layout?.theme === 'chemistry') && <ChemistryThemePanel content={content} onAdd={addChemistrySection} onAddGeneric={addBlock} onChapter={chapter=>{setContent(c=>({...c,layout:{...c.layout,chemistryChapter:chapter}}));setDirty(true);}} onExperiments={enabled=>{setContent(c=>({...c,layout:{...c.layout,chemistryExperiments:enabled}}));setDirty(true);}} />}
            <p className="px-2 py-1.5 text-xs font-medium text-zinc-500">{t('admin.auto.add_block')}</p>
            <div className="grid grid-cols-2 gap-1 sm:grid-cols-3 lg:grid-cols-1">
              {BLOCK_TYPES.map((b) => (
                <button
                  key={b.type}
                  type="button"
                  onClick={() => addBlock(b.type)}
                  className={cx(
                    'flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-start text-sm text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-900',
                    focusRing,
                  )}
                >
                  <span aria-hidden="true" className="w-5 shrink-0 text-center text-base leading-none">
                    {b.icon}
                  </span>
                  <span className="truncate">{adminText(b.label)}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="min-w-0">
            {content.blocks.length === 0 ? (
              <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-12 text-center">
                <p className="font-medium text-zinc-900">{t('admin.auto.this_lesson_is_empty')}</p>
                <p className="mx-auto mt-1 max-w-sm text-sm text-zinc-500">{t('admin.auto.add_a_block_from_the_palette_to_start_writing')}</p>
              </div>
            ) : (
              content.blocks.map((block, i) => (
                content.layout?.theme==='biolab' && block.props?.biologyRole ? <BioLabBlockEditor key={block.id} block={block} index={i} total={content.blocks.length} onChange={n=>updateBlock(i,n)} onMove={d=>moveBlock(i,d)} onDelete={()=>deleteBlock(i)} /> : block.props?.physicsRole ? <PhysicsBlockEditor physicsBook={content.physicsBook} key={block.id} block={block} index={i} total={content.blocks.length} onChange={n=>updateBlock(i,n)} onMove={d=>moveBlock(i,d)} onDelete={()=>deleteBlock(i)} /> : block.props?.chemistryRole ? <ChemistryBlockEditor key={block.id} block={block} index={i} total={content.blocks.length} onChange={n=>updateBlock(i,n)} onMove={d=>moveBlock(i,d)} onDelete={()=>deleteBlock(i)} /> : <BlockEditor
                  key={block.id}
                  block={block}
                  arabicTheme={content.layout?.theme === 'arabic'}
                  islamicTheme={content.layout?.theme === 'islamic'}
                  islamicTopics={getIslamicTopics(content)}
                  islamicQuestions={content.blocks.filter(b=>b.props?.islamicRole==='qaGroup')}
                  index={i}
                  total={content.blocks.length}
                  onChange={(n) => { const old=block.props || {}, next=n.props || {}; if(old.islamicTopicId===next.islamicTopicId && old.islamicTopicTitle!==next.islamicTopicTitle) setContent(prev=>syncIslamicLayout({...prev,blocks:prev.blocks.map((b,j)=>j===i?n:b.props?.islamicTopicId===next.islamicTopicId?{...b,props:{...b.props,islamicTopicTitle:next.islamicTopicTitle}}:b)})); else updateBlock(i,n); }}
                  onMove={(d) => moveBlock(i, d)}
                  onDelete={() => deleteBlock(i)}
                />
              ))
            )}
          </div>
        </div>
      )) : (
        <div className="mt-5">
          <div className="mx-auto max-w-3xl rounded-xl border border-zinc-200 bg-white p-6 sm:p-8">
            <p className="mb-4 border-b border-zinc-100 pb-3 text-xs text-zinc-500">{t('admin.auto.how_this_looks_to_a_student')}</p>
            {content.blocks.length === 0 ? (
              <p className="text-sm text-zinc-500">{t('admin.auto.nothing_to_preview_yet')}</p>
        ) : (
          <div className={content.layout?.theme === 'islamic' ? 'mt-5 islamic-lesson-shell' : content.layout?.theme === 'biology' ? 'mt-5 biology-lesson-shell' : 'mt-5'}>
            {content.layout?.html ? (
              <LessonLayoutRenderer
                html={content.layout.html}
                layout={content.layout}
                physicsBook={content.physicsBook}
                css={content.layout.css}
                blocks={content.blocks}
                renderBlock={renderPreviewBlockHelper}
              />
            ) : (
              <div className="mx-auto max-w-3xl rounded-xl border border-zinc-200 bg-white p-6 sm:p-8">
                <p className="mb-4 border-b border-zinc-100 pb-3 text-xs text-zinc-500">{t('admin.auto.how_this_looks_to_a_student')}</p>
                {content.blocks.length === 0 ? (
                  <p className="text-sm text-zinc-500">{t('admin.auto.nothing_to_preview_yet')}</p>
                ) : (
                  content.blocks.map((b) => renderPreviewBlockHelper(b, content))
                )}
              </div>
            )}
          </div>
        )}
          </div>
        </div>
      )}

      {showSnippets && (
        <SnippetPickerModal
          onClose={() => setShowSnippets(false)}
          onInsert={(snippet) => {
            // Append snippet HTML+CSS to the current custom layout
            setContent((c) => ({
              ...c,
              layout: {
                html: (c.layout?.html || '') + '\n\n' + snippet.html,
                css: (c.layout?.css || '') + '\n\n' + snippet.css,
              },
            }));
            setDirty(true);
            toast.success(adminText('Snippet inserted — click Save to persist'));
          }}
        />
      )}

      {showPrivateCode && <PrivateLessonEditor content={content} ar={lang === 'ar'} onApply={next => {setContent(next);setDirty(true)}} onClose={() => setShowPrivateCode(false)} />}
      {showSource && <LessonSourceModal content={content} ar={lang === 'ar'} onApply={next => { setContent(next); setDirty(true); }} onClose={() => setShowSource(false)} />}

      {showPublishModal && lesson && (
        <PublishConfirmModal
          lesson={lesson}
          path={lessonPath}
          content={content}
          onClose={() => setShowPublishModal(false)}
          onConfirm={doPublish}
          onSchedule={schedulePublish}
        />
      )}

      {gamePanelOpen && (
        <GameQuestionsPanel
          lessonId={id}
          lessonTitle={lesson?.title_en || ''}
          onClose={() => setGamePanelOpen(false)}
        />
      )}
    </div>
  );

  // Full screen re-creates the page padding so the sticky toolbar lines up the same way.
  return fullscreen ? (
    <div className="fixed inset-0 z-[9999] overflow-auto bg-zinc-100 px-4 py-6 sm:px-6 lg:px-8">
      {page}
    </div>
  ) : (
    page
  );
}

