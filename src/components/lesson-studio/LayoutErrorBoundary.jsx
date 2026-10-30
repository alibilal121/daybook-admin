// LayoutErrorBoundary.jsx — catches render errors from custom lesson layouts.
// Shows a red card with the error message, then renders the `fallback` prop.

import React from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { TriangleAlert } from 'lucide-react';

class LayoutErrorBoundaryInner extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    // Log for the console, but keep the app alive.
    // eslint-disable-next-line no-console
    console.error('[lesson-layout] render error:', error, info?.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <>
          <div className="mx-auto my-4 max-w-2xl rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
            <div className="flex items-start gap-3">
              <TriangleAlert aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <div className="min-w-0">
                <div className="font-semibold">{this.props.t('admin.auto.custom_layout_failed')}</div>
                <div className="mt-0.5 text-xs opacity-90">{this.props.t('admin.auto.the_layout_for_this_lesson_hit_an_error_other_lessons_are_un')}</div>
                <pre className="mt-2 max-h-32 overflow-auto rounded bg-white/60 p-2 text-[11px] leading-tight text-rose-800">
                  {String(this.state.error?.message || this.state.error)}
                </pre>
                <div className="mt-2 text-xs">{this.props.t('admin.auto.showing_default_layout_below')}</div>
              </div>
            </div>
          </div>
          {this.props.fallback ? this.props.fallback(this.state.error) : null}
        </>
      );
    }
    return this.props.children;
  }
}

/* ──────────────────────────────────────────────────────────
   Functional wrapper so the class can receive a live `t()`
   from the LocaleContext hook. Keeps the class API identical.
   ────────────────────────────────────────────────────────── */
export default function LayoutErrorBoundary(props) {
  const { t } = useLocale();
  return <LayoutErrorBoundaryInner {...props} t={t} />;
}
