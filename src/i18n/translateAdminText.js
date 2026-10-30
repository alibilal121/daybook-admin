import dictionary from './admin-ar.json';
const normalize = text => text.trim().replace(/\s+/g, ' ').replace(/[‘’]/g, "'").replace(/…/g, '...').toLowerCase();
const normalized = new Map(Object.entries(dictionary).map(([en, ar]) => [normalize(en), ar]));
const escape = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const terms = [...normalized.keys()].filter(key => /[a-z]/.test(key) && key.length > 1 && !/[{}<>\n]/.test(key) && key.length < 160)
  .sort((a, b) => b.length - a.length);
const fragments = new RegExp('(?<![a-zA-Z0-9_])(?:' + terms.map(escape).join('|') + ')(?![a-zA-Z0-9_])', 'gi');
export function translateAdminText(value, lang = 'en') {
  if (lang !== 'ar' || typeof value !== 'string' || /[\u0600-\u06ff]/.test(value) || !/[A-Za-z]/.test(value)) return value;
  const text = value.trim();
  if (/^(admin|study|notif|nav|auto)\.[a-zA-Z0-9_.]+$/.test(text)) return value;
  if (/@keyframes|^<|^\.(?:lesson|lc)[\w-]*|^div, section|^\s*[\[{]|^-----BEGIN/.test(text)) return value;
  const translated = dictionary[text] || normalized.get(normalize(text));
  if (translated) return (value.match(/^\s*/)?.[0] || '') + translated + (value.match(/\s*$/)?.[0] || '');
  // Keep addresses, source code, identifiers and stored values intact.
  if (/^[A-Za-z][\w.-]*\d[\w.-]*$/.test(text)) return value;
  if (/^(https?:\/\/\S+|\/\S*|[\w.+-]+@[\w.-]+\.\w+|[\w.-]+\.\w{2,}(?:\/\S*)?|[\w]+_[\w_]+)$/.test(text)) return value;
  if (/^(?:[a-z]+,){2}|^position:|^@import|^Ctrl\//.test(text)) return value;
  return value.split(/(https?:\/\/[^\s]+|[\w-]+(?:\.[\w-]+){2,}(?:\/\S*)?|[\w-]+\.(?:com|org|net|io|edu)(?:\/\S*)?)/g).map((part, index) => index % 2 ? part : part.replace(fragments, match => normalized.get(normalize(match)) || match)).join('');
}
