import { adminText, useAdminText } from "../../i18n/adminText";
// LayoutEditorModal.jsx — paste HTML + CSS to reshape one lesson.
// Layout is stored per-lesson (inside content_json.layout) so nothing else
// is affected. Blocks are placed with <div data-block="b1"></div>.

import { useMemo, useState } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { X } from 'lucide-react';

const EXAMPLE_MAGAZINE_HTML = `<div class="lc-hero">
  <h1 class="lc-hero-title">{{blocks:heading}}</h1>
  <div class="lc-hero-intro" data-block="b_intro"></div>
</div>

<div class="lc-body">
  <figure class="lc-figure" data-block="b_image"></figure>
  <aside class="lc-aside" data-block="b_tip"></aside>
</div>

<div class="lc-quiz" data-block="b_quiz"></div>`;

const EXAMPLE_MAGAZINE_CSS = `.lesson-custom-scope {
  background: linear-gradient(180deg, #FEF3C7 0%, #FFFBEB 100%);
  min-height: 100vh;
}
.lesson-custom-scope .lc-hero {
  padding: 4rem 2rem 2rem;
  text-align: center;
  border-bottom: 3px solid #D97706;
}
.lesson-custom-scope .lc-hero-title h1 {
  font-family: Georgia, serif;
  font-size: 2.5rem;
  color: #7C2D12;
  margin: 0;
}
.lesson-custom-scope .lc-hero-intro {
  max-width: 40rem;
  margin: 1.5rem auto 0;
  font-size: 1.1rem;
  color: #78350F;
}
.lesson-custom-scope .lc-body {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
  max-width: 60rem;
  margin: 0 auto;
  padding: 2rem;
}
.lesson-custom-scope .lc-quiz {
  max-width: 40rem;
  margin: 0 auto;
  padding: 0 2rem 4rem;
}`;

const EXAMPLE_SIMPLE_HTML = `<section class="lc-card">
  <h2 class="lc-title">{{blocks:heading}}</h2>
  <div data-block="b_intro"></div>
  <div data-block="b_image"></div>
  <div data-block="b_quiz"></div>
</section>`;

const EXAMPLE_SIMPLE_CSS = `.lesson-custom-scope {
  background: #F9FAFB;
  padding: 2rem 1rem;
  min-height: 100vh;
}
.lesson-custom-scope .lc-card {
  max-width: 40rem;
  margin: 0 auto;
  background: #fff;
  border-radius: 1rem;
  padding: 2rem;
  box-shadow: 0 8px 40px rgba(0,0,0,0.06);
}
.lesson-custom-scope .lc-title h2 {
  font-size: 1.75rem;
  margin: 0 0 1rem;
  color: #111827;
}`;

export default function LayoutEditorModal({
  initial,
  blockIds,
  onClose,
  onSave,
  onClear,
}) {
  useAdminText();

  const { t } = useLocale();
  const [html, setHtml] = useState(initial?.html || '');
  const [css, setCss] = useState(initial?.css || '');
  const [tab, setTab] = useState('html');

  const unplaced = useMemo(() => {
    const placed = new Set();
    const re = /data-block\s*=\s*["']([^"']+)["']/g;
    let m;
    while ((m = re.exec(html)) !== null) placed.add(m[1]);
    return blockIds.filter((id) => !placed.has(id));
  }, [html, blockIds]);

  const insertExample = (kind) => {
    if (kind === 'magazine') {
      setHtml(EXAMPLE_MAGAZINE_HTML);
      setCss(EXAMPLE_MAGAZINE_CSS);
    } else {
      setHtml(EXAMPLE_SIMPLE_HTML);
      setCss(EXAMPLE_SIMPLE_CSS);
    }
    setTab('html');
  };

  const insertBlockPlaceholder = (id) => {
    const snippet = `<div data-block="${id}"></div>`;
    if (tab === 'html') setHtml((v) => (v ? v + '\n' + snippet : snippet));
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 p-4">
      <div className="flex h-[90vh] w-full max-w-5xl flex-col rounded-2xl bg-white">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-zinc-200 p-4">
          <div className="min-w-0">
            <h3 className="text-base font-semibold text-zinc-900">{t('admin.auto.custom_layout')}</h3>
            <p className="mt-0.5 text-xs text-zinc-500">{t('admin.auto.reshape')}<strong>{adminText("this lesson only")}</strong>{adminText(". HTML + CSS, no JavaScript. Place blocks with ")}<code className="rounded bg-zinc-100 px-1">&lt;div data-block=&quot;b1&quot;&gt;&lt;/div&gt;</code>.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100"
            aria-label={adminText(t('admin.auto.close'))}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 border-b border-zinc-200 px-4 pt-2">
          {[
            ['html', 'HTML'],
            ['css', 'CSS'],
            ['reference', '📖 Reference'],
          ].map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k)}
              className={
                'rounded-t-lg px-3 py-2 text-sm font-medium ' +
                (tab === k
                  ? 'border-b-2 border-emerald-600 text-emerald-800'
                  : 'text-zinc-500 hover:text-zinc-900')
              }
            >
              {adminText(label)}
            </button>
          ))}

          <div className="ml-auto flex items-center gap-2 py-1.5">
            <button
              type="button"
              onClick={() => insertExample('simple')}
              className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
            >{t('admin.auto.simple_card')}</button>
            <button
              type="button"
              onClick={() => insertExample('magazine')}
              className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
            >{t('admin.auto.magazine')}</button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-auto p-4">
          {tab === 'html' && (
            <textarea
              value={html}
              onChange={(e) => setHtml(e.target.value)}
              placeholder={adminText('<div class="lc-hero">\n  <h1>{{blocks:heading}}</h1>\n  <div data-block="b1"></div>\n</div>')}
              className="h-full min-h-[420px] w-full resize-y rounded-lg border border-zinc-200 p-3 font-mono text-xs focus:border-emerald-500 focus:outline-none"
              spellCheck={false}
            />
          )}

          {tab === 'css' && (
            <textarea
              value={css}
              onChange={(e) => setCss(e.target.value)}
              placeholder={adminText('.lesson-custom-scope {\n  /* your styles */\n}')}
              className="h-full min-h-[420px] w-full resize-y rounded-lg border border-zinc-200 p-3 font-mono text-xs focus:border-emerald-500 focus:outline-none"
              spellCheck={false}
            />
          )}

          {tab === 'reference' && (
            <div className="space-y-5 text-sm text-zinc-700">
              <section>
                <h4 className="font-semibold text-zinc-900">{t('admin.auto.how_it_works')}</h4>
                <ul className="ml-5 mt-1 list-disc space-y-1 text-xs">
                  <li>{adminText("Layout is saved ")}<strong>{adminText("only to this lesson")}</strong>{adminText(" — other lessons are untouched.")}</li>
                  <li>{adminText("Students see your HTML wrapped in ")}<code>.lesson-custom-scope</code>.</li>
                  <li>{adminText("Each ")}<code>&lt;div data-block=&quot;bX&quot;&gt;&lt;/div&gt;</code>{adminText(" becomes the real interactive block.")}</li>
                  <li>{adminText("Save + Publish like a normal edit.")}</li>
                  <li>{t('admin.auto.if_a_layout_errors_students_see_a_red_card_and_the_default_b')}</li>
                </ul>
              </section>

              <section>
                <h4 className="font-semibold text-zinc-900">{t('admin.auto.allowed_html_tags')}</h4>
                <p className="mt-1 font-mono text-xs leading-relaxed text-zinc-600">{adminText(" div, section, article, header, footer, main, aside, nav, span, p, h1–h6, ul, ol, li, dl, dt, dd, strong, em, b, i, u, s, small, code, pre, blockquote, hr, br, img, figure, figcaption, table, thead, tbody, tr, td, th, a, div[data-block] ")}</p>
              </section>

              <section>
                <h4 className="font-semibold text-zinc-900">{t('admin.auto.blocked_rejected_at_save')}</h4>
                <p className="mt-1 font-mono text-xs leading-relaxed text-zinc-600">{adminText(" <script>, <iframe>, <object>, <embed>, <meta>, <link>, <base>, onclick / on* handlers, javascript: URLs, CSS @import, CSS expression(), position: fixed ")}</p>
              </section>

              <section>
                <h4 className="font-semibold text-zinc-900">{t('admin.auto.placeholder_syntax')}</h4>
                <p className="mt-1 text-xs">{t('admin.auto.place_a_block_by_its_id')}</p>
                <pre className="mt-1 overflow-auto rounded bg-zinc-100 p-2 text-[11px] leading-tight">
{`<div data-block="b1"></div>
<div data-block="b_image"></div>
<div data-block="b_quiz"></div>`}
                </pre>
              </section>

              <section>
                <h4 className="font-semibold text-zinc-900">{adminText(" Blocks in this lesson (")}{blockIds.length})
                </h4>
                {blockIds.length === 0 ? (
                  <p className="mt-1 text-xs text-zinc-500">{t('admin.auto.no_blocks_yet')}</p>
                ) : (
                  <>
                    <p className="mt-1 text-xs text-zinc-500">{t('admin.auto.click_to_append_a_placeholder_html_tab')}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {blockIds.map((id) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => insertBlockPlaceholder(id)}
                          className="rounded border border-zinc-200 bg-white px-2 py-1 font-mono text-[10px] text-zinc-700 hover:border-emerald-500 hover:text-emerald-800"
                        >
                          {id}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </section>

              <section>
                <h4 className="font-semibold text-zinc-900">{t('admin.auto.css_rules')}</h4>
                <ul className="ml-5 mt-1 list-disc space-y-1 text-xs">
                  <li>{adminText("Every rule ")}<strong>{adminText("must start with")}</strong> <code>.lesson-custom-scope</code>{adminText(" so it can't leak.")}</li>
                  <li>{t('admin.auto.use_flex_grid_custom_fonts_system_fonts_only_borders_shadows')}</li>
                  <li>{adminText("No ")}<code>@import</code>{adminText(", no external fonts, no ")}<code>position: fixed</code>.</li>
                  <li>{adminText("Sizes in rem / % / vw / vh — avoid fixed pixels for layout.")}</li>
                </ul>
              </section>

              <section>
                <h4 className="font-semibold text-zinc-900">{t('admin.auto.mobile')}</h4>
                <p className="mt-1 text-xs">{t('admin.auto.use_media_queries_like')}<code>@media (max-width: 640px) {'{'} … {'}'}</code>{adminText(". Lesson content is inside a normal scrolling page. ")}</p>
              </section>

              <section>
                <h4 className="font-semibold text-zinc-900">{t('admin.auto.notes')}</h4>
                <ul className="ml-5 mt-1 list-disc space-y-1 text-xs">
                  <li>{adminText("Blocks not referenced by the HTML are ")}<strong>{adminText("not shown")}</strong>{adminText(". Current unplaced: ")}<strong>{unplaced.length}</strong>.</li>
                  <li>{adminText("Click ")}<strong>{t('admin.auto.clear_layout')}</strong>{adminText(" to revert to default blocks.")}</li>
                  <li>{t('admin.auto.layout_is_preserved_between_save_publish_unpublish')}</li>
                </ul>
              </section>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-zinc-200 p-4">
          <div className="text-xs text-zinc-500">
            {unplaced.length > 0 && blockIds.length > 0 ? (
              <span className="text-amber-700">
                {unplaced.length}{adminText(" block")}{unplaced.length === 1 ? '' : 's'}{adminText(" not placed in HTML ")}</span>
            ) : (
              adminText('Saved with the lesson · uses the same draft/publish flow')
            )}
          </div>
          <div className="flex gap-2">
            {initial?.html && (
              <button
                type="button"
                onClick={onClear}
                className="rounded-lg border border-rose-200 px-3 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50"
              >{adminText(" Clear layout ")}</button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-zinc-200 px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
            >{adminText(" Cancel ")}</button>
            <button
              type="button"
              onClick={() => onSave({ html: html.trim(), css: css.trim() })}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
            >{t('admin.auto.save_layout')}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
