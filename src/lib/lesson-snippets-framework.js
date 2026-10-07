/* ═══════════════════════════════════════════════════════════════
   Erydu Lesson Framework — Snippet Templates
   Each snippet's `css` is empty: the framework CSS is loaded once
   by the renderer, not pasted into each lesson.
   ═══════════════════════════════════════════════════════════════ */

export const FRAMEWORK_SNIPPETS = [
  {
    id: 'framework.shell',
    name: '🧱 Shell (lesson frame)',
    category: 'Framework',
    desc: 'Lesson wrapper: hero + objectives + section headers + slots + closing. Fill the shell config via the Shell editor.',
    html: '<!-- SHELL: rendered by generator from shell config -->',
    css: '',
  },
  {
    id: 'framework.cinematic',
    name: '🎬 Cinematic pattern',
    category: 'Framework',
    desc: 'Timed sequence. Fill config: title, duration, palette, figure, subtitles[], chips[]. CSS is auto-generated.',
    html: '<!-- CINEMATIC: rendered by generator. Config: { duration, palette, figure, subtitles[], chips[] } -->',
    css: '',
  },
  {
    id: 'framework.lab',
    name: '🔬 Lab pattern',
    category: 'Framework',
    desc: 'Click-to-highlight diagram. Config: { title, figure, items[], hint }.',
    html: '<!-- LAB: rendered by generator. Config: { title, figure, items[{key,label,note}], hint } -->',
    css: '',
  },
  {
    id: 'framework.stage-reveal',
    name: '🔄 Stage-reveal pattern',
    category: 'Framework',
    desc: 'Multi-stage morph. Config: { title, figure, stages[{label,note}], hint }.',
    html: '<!-- STAGE-REVEAL: rendered by generator. Config: { title, figure, stages[{label,note}], hint } -->',
    css: '',
  },
  {
    id: 'framework.predict',
    name: '🤔 Predict pattern',
    category: 'Framework',
    desc: 'Predict-then-reveal. Config: { prompt, options[], correctIndex, explanations[] }.',
    html: '<!-- PREDICT: rendered by generator. Config: { prompt, options[], correctIndex } -->',
    css: '',
  },
];

export default FRAMEWORK_SNIPPETS;
