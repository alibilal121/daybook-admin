import { useLocale } from '../../contexts/LocaleContext';
const BLOCKS = [
  { type: 'heading',           props: '{ level: 1..6 }',                          example: '"content": [{"type":"text","text":"Numbers 0–20"}]', notes: 'H1–H6. Content is rich text.' },
  { type: 'paragraph',         props: '—',                                        example: '"content": [{"type":"text","text":"Welcome. See **bold**."}]', notes: 'Rich text — supports **bold**, _italic_, [link](url)' },
  { type: 'custom.image',      props: '{ url, caption }',                         example: '{"url":"/api/uploads/img.png","caption":"Diagram"}', notes: 'url starts with /, http://, or https://' },
  { type: 'custom.video',      props: '{ url, caption }',                         example: '{"url":"https://...mp4","caption":"Intro"}', notes: 'Renders <video controls>' },
  { type: 'custom.audio',      props: '{ url, caption }',                         example: '{"url":"https://...mp3","caption":"Nasheed"}', notes: 'Renders <audio controls>' },
  { type: 'custom.callout',    props: '{ kind: tip|info|warning, text }',         example: '{"kind":"tip","text":"Practice daily"}', notes: 'Colored box — emerald/sky/amber' },
  { type: 'custom.exercise',   props: '{ exercise_id }',                          example: '{"exercise_id":"ex-1"}', notes: 'Links to a school_items row' },
  { type: 'custom.trueFalse',  props: '{ question, answer, explanation? }',       example: '{"question":"Lam is a sun letter","answer":false}', notes: 'Two buttons — True/False' },
  { type: 'custom.matching',   props: '{ title?, pairs: [{left,right}] }',        example: '{"pairs":[{"left":"ليل","right":"Night"}]}', notes: 'Min 2 pairs. Click-to-match.' },
  { type: 'custom.flashcards', props: '{ title?, cards: [{front,back}] }',        example: '{"cards":[{"front":"ليل","back":"Night"}]}', notes: 'Flip on click' },
  { type: 'custom.quiz',       props: '{ question, options, answerIndex, explanation? }', example: '{"question":"?","options":["a","b"],"answerIndex":1}', notes: 'Min 2 options. Single choice.' },
  { type: 'custom.writing',    props: '{ prompt, hint?, sample, minLength, maxLength, rows }', example: '{"prompt":"Write a word","sample":"ليل"}', notes: 'Free-text response + sample reveal' },
  { type: 'divider',           props: '—',                                        example: '—', notes: '<hr> separator' },
];

export default function BlockTypes() {
  const { t } = useLocale();
  return (
    <div className="max-w-5xl mx-auto p-6 sm:p-8">
      <header className="mb-8">
        <div className="text-xs font-bold uppercase tracking-widest text-emerald-700 mb-2">{t('admin.auto.docs')}</div>
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900">{t('admin.auto.block_types')}</h1>
        <p className="mt-2 text-base text-zinc-600 max-w-2xl">
          Every block type supported in <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-xs font-mono">content_json.blocks</code>.
          The admin Lesson Studio renders an editor for each; the student renderer draws them.
        </p>
      </header>

      <section className="mb-8">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500 mb-3">{t('admin.auto.all_block_types')}</h2>
        <div className="space-y-3">
          {BLOCKS.map((b) => (
            <div key={b.type} className="rounded-xl border border-zinc-200 bg-white p-5">
              <div className="flex items-baseline gap-3 mb-3">
                <code className="text-sm font-semibold font-mono text-emerald-700">{b.type}</code>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">props</div>
                  <code className="text-[11px] font-mono text-zinc-700 break-all">{b.props}</code>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">example</div>
                  <code className="text-[11px] font-mono text-zinc-700 break-all">{b.example}</code>
                </div>
              </div>
              <p className="text-xs text-zinc-500 mt-3">{b.notes}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500 mb-3">{t('admin.auto.where_each_type_is_handled')}</h2>
        <div className="rounded-xl border border-zinc-200 bg-white p-6 text-sm space-y-2 text-zinc-700">
          <div><strong>{t('admin.auto.editor')}</strong> <code className="text-xs font-mono bg-zinc-100 px-1.5 py-0.5 rounded">daybook-admin/src/components/lesson-studio/BlockEditor.jsx</code></div>
          <div><strong>{t('admin.auto.admin_preview')}</strong> <code className="text-xs font-mono bg-zinc-100 px-1.5 py-0.5 rounded">daybook-admin/src/pages/curriculum/lessons/LessonStudio.jsx</code></div>
          <div><strong>{t('admin.auto.student_renderer')}</strong> <code className="text-xs font-mono bg-zinc-100 px-1.5 py-0.5 rounded">daybook-web/src/components/lesson-renderer/BlockRenderer.jsx</code></div>
          <div><strong>{t('admin.auto.interactive_ui')}</strong> <code className="text-xs font-mono bg-zinc-100 px-1.5 py-0.5 rounded">daybook-web/src/components/lesson-renderer/InteractiveBlocks.jsx</code></div>
          <div><strong>{t('admin.auto.backend_validator')}</strong> <code className="text-xs font-mono bg-zinc-100 px-1.5 py-0.5 rounded">api/services/school/curriculumService.js — validateLessonContent()</code></div>
        </div>
      </section>
    </div>
  );
}
