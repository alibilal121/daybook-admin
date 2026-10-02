import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NAV_SECTIONS, getVisibleNav, getSidebarNav, searchNav, findActiveNav } from '../src/components/navConfig.js';
import { featureForPath } from '../src/config/routeFeatures.js';
import { filterUsers, filterBooks, paginate } from '../src/lib/adminLists.js';

const all = NAV_SECTIONS.flatMap(section => section.items);
test('Every tool has one destination and its existing route feature', () => {
  assert.equal(new Set(all.map(item => item.to)).size, all.length);
  const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
  const routes = [...app.matchAll(/<Route path="([^"]+)"/g)].map(match => match[1]);
  for (const item of all) {
    assert.ok(routes.includes(item.to), `Missing route: ${item.to}`);
    assert.equal(item.feature || null, featureForPath(item.to), item.to);
  }
});

test('Sidebar, workspace and search consistently filter feature and role access', () => {
  const features = [...new Set(all.map(item => item.feature).filter(Boolean))];
  for (const grants of [null, [], ...features.map(feature => [feature]), features, 'all']) {
    for (const role of [undefined, 'teacher', 'developer', 'admin']) {
      const visible = getVisibleNav(grants, role).flatMap(section => section.items);
      for (const item of visible) {
        assert.ok(!item.roles || item.roles.includes(role), item.to);
        assert.ok(!item.feature || grants === 'all' || grants?.includes(item.feature), item.to);
      }
      const visiblePaths = new Set(visible.map(item => item.to));
      for (const item of all) {
        const results = searchNav(item.to, grants, role);
        for (const result of results) assert.ok(visiblePaths.has(result.item.to));
      }
      for (const section of getSidebarNav(grants, role, '/learning/clip-pipeline')) {
        for (const item of section.items) {
          assert.ok(item.to.startsWith('/workspace/') || visiblePaths.has(item.to), item.to);
        }
        assert.ok(visible.some(item => NAV_SECTIONS.find(original => original.id === section.id).items.includes(item)) ||
          visible.some(item => NAV_SECTIONS.find(original => original.id === section.id).items.some(original => original.to === item.to)));
      }
    }
  }
  assert.equal(searchNav('Agents', 'all', 'teacher').filter(result => result.item.to === '/agents/office').length, 0);
  assert.equal(searchNav('Pipeline', ['learning'], 'teacher').length, 0);
  assert.ok(searchNav('Pipeline', ['learning'], 'developer').length > 0);
});

test('Sidebar keeps uncommon current tools reachable and stays short', () => {
  const sidebar = getSidebarNav('all', 'admin', '/learning/clips/123');
  const learning = sidebar.find(section => section.id === 'learning');
  assert.ok(learning.items.some(item => item.to === '/learning/clips'));
  assert.ok(learning.items.some(item => item.to === '/workspace/learning'));
  assert.ok(sidebar.every(section => section.items.length <= 5));
  assert.equal(findActiveNav('/marketplace/books/12/view').item.to, '/marketplace/books');
  assert.equal(findActiveNav('/learning/courses/12').item.to, '/learning/studio');
  assert.equal(findActiveNav('/workspace/people').section.id, 'people');
  assert.ok(!all.some(item => item.to === '/learning/courses'));
});

test('Search handles localized names and blank input', () => {
  const translate = key => ({ 'admin.redesign.people': 'المستخدمون', 'admin.redesign.studio': 'استوديو الدورات' }[key] || key);
  const results = searchNav('المستخدمون', 'all', 'admin', translate);
  assert.ok(results.length > 0);
  assert.ok(results.every(result => result.section.id === 'people'));
  assert.equal(searchNav('استوديو الدورات', 'all', 'admin', translate)[0].item.to, '/learning/studio');
  assert.deepEqual(searchNav('  ', 'all', 'admin'), []);
});

test('User search combines roles and case-insensitive name/email/id matching', () => {
  const users = [
    { id: 10, username: 'Sample Teacher', email: 'teacher@example.invalid', role: 'teacher' },
    { id: 20, username: 'Sample Admin', email: 'admin@example.invalid', role: 'admin' },
    { id: 30, username: null, email: null, role: 'user' },
  ];
  assert.equal(filterUsers(users, ' TEACHER ', 'teacher').length, 1);
  assert.equal(filterUsers(users, 'teacher', 'admin').length, 0);
  assert.equal(filterUsers(users, '20')[0].role, 'admin');
  assert.equal(filterUsers(users, '', 'user').length, 1);
});

test('Book search covers both languages and creator names without missing-field failures', () => {
  const books = [
    { id: 1, title_ar: 'كتاب تجريبي', title_en: 'Sample Book', creator_name: 'Sample Creator' },
    { id: 2, title_ar: null, title_en: null, creator_name: null },
  ];
  assert.equal(filterBooks(books, 'تجريبي').length, 1);
  assert.equal(filterBooks(books, ' BOOK ')[0].id, 1);
  assert.equal(filterBooks(books, 'creator').length, 1);
  assert.equal(filterBooks(books, '').length, 2);
});

test('Pagination clamps after filtering, including empty and final pages', () => {
  const rows = Array.from({ length: 53 }, (_, id) => ({ id }));
  assert.equal(paginate(rows, 2).rows[0].id, 25);
  assert.equal(paginate(rows, 3).rows.length, 3);
  assert.equal(paginate(rows.slice(0, 3), 3).page, 1);
  assert.deepEqual(paginate([], 9), { page: 1, totalPages: 1, rows: [] });
});
