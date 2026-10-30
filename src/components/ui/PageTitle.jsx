import { Children, isValidElement } from 'react';
import { useLocation } from 'react-router-dom';
import { useLocale } from '../../contexts/LocaleContext';
import { useAdminText } from '../../i18n/adminText';
import { findActiveNav, navLabel } from '../navConfig';
const textOf = children => Children.toArray(children).map(child => typeof child === 'string' || typeof child === 'number' ? String(child) : isValidElement(child) ? textOf(child.props.children) : '').join('');
export default function PageTitle({ as: Tag = 'h1', children, className = '', contextual = false, ...props }) {
  const { pathname } = useLocation(), { t } = useLocale(), tr = useAdminText();
  const active = findActiveNav(pathname);
  const current = pathname === '/profile' ? tr('My profile') : pathname === '/security' ? tr('Account security') : active?.tab ? navLabel(active.tab, t) : '';
  const normalize = s => s.trim().replace(/\s+/g, ' ').toLocaleLowerCase();
  const repeated = !pathname.startsWith('/docs') && (!contextual || (current && normalize(current) === normalize(textOf(children))));
  return <Tag {...props} className={'admin-page-title ' + className + (repeated ? ' sr-only admin-title-duplicate' : '')}>{children}</Tag>;
}
