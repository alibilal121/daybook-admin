import { Save, Plus, Sparkles, Send, Mail, ClipboardList, Megaphone, Flame, Check, X, Trash2, Pencil, LogIn, LogOut, Download, Upload, Eye, Settings, Target, Trophy, Radio, Link, Unlink, Gamepad2, BookOpen, Play, CalendarClock, Copy } from 'lucide-react';
const ICONS = [['💾',Save],['✨',Sparkles],['🚀',Send],['📨',Mail],['📋',ClipboardList],['📣',Megaphone],['🔥',Flame],['✅',Check],['❌',X],['🗑️',Trash2],['✏️',Pencil],['🔐',LogIn],['🚪',LogOut],['📊',ClipboardList],['📥',Download],['📤',Upload],['👁️',Eye],['👁',Eye],['⚙️',Settings],['🎯',Target],['🏆',Trophy],['📻',Radio],['🔗',Link],['⛓',Unlink],['🎮',Gamepad2],['📚',BookOpen],['▶',Play],['⏰',CalendarClock],['📂',Upload],['💡',Sparkles],['+ ',Plus]];
export function actionLabel(value) {
  if (typeof value !== 'string') return value;
  const text = value.trim(), pair = ICONS.find(([prefix]) => text.startsWith(prefix));
  if (!pair) return value;
  const [prefix, Icon] = pair;
  return <span className="admin-action-label"><Icon aria-hidden="true" /><span>{text.slice(prefix.length).trim()}</span></span>;
}
export function headingLabel(value) {
  if (typeof value !== 'string') return value;
  const pair = ICONS.find(([prefix]) => value.trimStart().startsWith(prefix));
  return pair ? value.trim().slice(pair[0].length).trim() : value;
}
