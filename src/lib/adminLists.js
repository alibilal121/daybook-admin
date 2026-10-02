export const PAGE_SIZE = 25;

export function filterUsers(users, query = '', role = '') {
  const needle = query.trim().toLocaleLowerCase();
  return users.filter(user => (!role || user.role === role) &&
    (!needle || [user.username, user.email, user.id].some(value => String(value ?? '').toLocaleLowerCase().includes(needle))));
}
export function filterBooks(books, query = '') {
  const needle = query.trim().toLocaleLowerCase();
  return books.filter(book => !needle || [book.title_ar, book.title_en, book.creator_name]
    .some(value => String(value ?? '').toLocaleLowerCase().includes(needle)));
}
export function paginate(items, requestedPage = 1) {
  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const page = Math.max(1, Math.min(requestedPage, totalPages));
  return { page, totalPages, rows: items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE) };
}
