export function adminRouteFor(url) {
  if (!url || typeof url !== 'string') return null;
  const path = url.replace(/^\/app(?=\/|$)/, '').split(/[?#]/)[0] || '/';
  const chat = path.match(/^\/chat\/(\d+)/);
  if (chat) return `/chat/conversations?open=${chat[1]}`;
  if (/^\/(chat|marketplace|payments|users|learning|curriculum|teacher)(\/|$)/.test(path)) return path;
  if (path === '/school') return '/curriculum/schools';
  if (path === '/teach') return '/teacher';
  return null;
}

