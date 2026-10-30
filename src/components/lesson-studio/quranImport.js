import { recitationWords, parseTimings, safeAudioUrl, matchingWords } from './quranTiming';
const API = 'https://api.quran.com/api/v4';
export const RECITERS = [{ id: 7, name: 'مشاري العفاسي' }, { id: 3, name: 'عبد الرحمن السديس' }, { id: 6, name: 'محمود خليل الحصري' }];
async function get(path, signal) {
  const r = await fetch(API + path, { signal, credentials: 'omit' });
  if (!r.ok) throw new Error('تعذر تحميل التلاوة (' + r.status + ')');
  return r.json();
}
export async function loadVerseAudio(reference, reciter = 7, signal) {
  if (!/^(?:[1-9]|[1-9]\d|10\d|11[0-4]):[1-9]\d{0,2}$/.test(reference)) throw new Error('اكتب رقم السورة والآية، مثل 18:13');
  const [audio, verse] = await Promise.all([get(`/recitations/${reciter}/by_ayah/${reference}?fields=segments`, signal), get(`/verses/by_key/${reference}?words=true&word_fields=text_uthmani`, signal)]);
  const file = audio.audio_files?.[0], words = verse.verse?.words?.filter(w => w.char_type_name === 'word').map(w => w.text_uthmani);
  if (!file || !words?.length || words.some(w => !w)) throw new Error('لا توجد تلاوة أو كلمات لهذه الآية');
  // Legacy provider: [zero-based start word, exclusive end word, start ms, end ms].
  // Expand a multi-word range without inventing per-word times: each receives the same range.
  const timings = (file.segments || []).flatMap(r => r.length === 4 ? Array.from({ length: Math.max(0, r[1]-r[0]) }, (_, i) => [r[0]+i+1,r[2],r[3]]) : r.length === 3 ? [r] : []);
  const url = safeAudioUrl(file.url.startsWith('https://') ? file.url : 'https://verses.quran.com/' + file.url);
  if (!url) throw new Error('رابط التسجيل غير صالح');
  return { text: '﴿' + words.join(' ') + '﴾', words, props: { quranReference: reference, quranAudioUrl: url, quranReciterId: Number(reciter), quranReciterName: RECITERS.find(r => r.id === Number(reciter))?.name || '', quranAlignedWords: words, quranTimings: parseTimings(timings, words.length), quranAutoAdvance: true, quranSource: API } };
}
export function sameWordCount(text, words) { return matchingWords(recitationWords(text), words); }
export async function chapterVerseCount(chapter, signal) { return (await get(`/chapters/${chapter}`, signal)).chapter.verses_count; }
