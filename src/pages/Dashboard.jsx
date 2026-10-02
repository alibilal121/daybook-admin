import { PageTitle } from '../components/ui';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  Users, GraduationCap, BookOpen, ScrollText, Activity,
  MessagesSquare, Mail, ShoppingBag, CreditCard, ShieldCheck,
  Target, Blocks, Trophy, Map as MapIcon, Clapperboard, Layers,
  Plus, Upload, Bell, ChevronRight,
} from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts';
import api from '../api/client';
import { useLocale } from '../contexts/LocaleContext';

export default function Dashboard() {
  const { t } = useLocale();
  const [stats, setStats] = useState(null);
  const [trend, setTrend] = useState([]);
  const [activity, setActivity] = useState(null);
  const [school, setSchool] = useState(null);
  const [economy, setEconomy] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showEmpty, setShowEmpty] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get('/admin/dashboard/stats').catch(() => ({ data: null })),
      api.get('/admin/dashboard/signups-trend').catch(() => ({ data: [] })),
      api.get('/admin/dashboard/recent-activity').catch(() => ({ data: null })),
      api.get('/admin/dashboard/school-overview').catch(() => ({ data: null })),
      api.get('/admin/dashboard/economy').catch(() => ({ data: null })),
    ]).then(([s, tRes, a, sch, eco]) => {
      setStats(s.data);
      setTrend(tRes.data || []);
      setActivity(a.data);
      setSchool(sch.data);
      setEconomy(eco.data);
    }).catch(() => toast.error(t('admin.dash.loadFailed')))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-zinc-400 text-sm">
        {t('admin.dash.loading')}
      </div>
    );
  }

  const hasSchool = !!stats && (
    (stats.schools || 0) > 0 || (stats.classes || 0) > 0 ||
    (stats.enrollments || 0) > 0 || (stats.schoolCompletions || 0) > 0 ||
    (stats.schoolActive7d || 0) > 0
  );

  const hasCurriculum = !!stats && (
    (stats.booksStages || 0) > 0 || (stats.booksGrades || 0) > 0 ||
    (stats.curriculumBranches || 0) > 0 || (stats.curriculumSubjects || 0) > 0 ||
    (stats.curriculumTerms || 0) > 0 || (stats.curriculumUnits || 0) > 0 ||
    (stats.curriculumLessons || 0) > 0
  );

  const totalSignups = trend.reduce((a, d) => a + Number(d.signups || 0), 0);

  return (
    <div className="max-w-6xl mx-auto">

      {/* ─── Title ─── */}
      <div className="mb-6">
        <PageTitle as="h1">
          {t('admin.dash.title')}
        </PageTitle>
        <p className="text-sm text-zinc-500 mt-1">
          {t('admin.dash.subtitle')}
        </p>
      </div>

      {/* ─── BENTO — Hero + 4 small cards ─── */}
      <div className="grid grid-cols-1 md:grid-cols-6 auto-rows-fr gap-3 mb-8">
        <HeroCard
          to="/users"
          icon={Users}
          label={t('admin.dash.totalUsers')}
          value={stats?.users ?? 0}
          sub={`${stats?.activeUsers7d ?? 0} ${t('admin.dash.active7d')}`}
        />
        <SmallCard
          to="/learning/courses"
          icon={GraduationCap}
          label={t('admin.dash.courses')}
          value={stats?.courses ?? 0}
        />
        <SmallCard
          to="/learning/exercises"
          icon={ScrollText}
          label={t('admin.dash.exercises')}
          value={stats?.exercises ?? 0}
        />
        <SmallCard
          to="/learning/courses"
          icon={BookOpen}
          label={t('admin.dash.lessons')}
          value={stats?.lessons ?? 0}
        />
        <SmallCard
          icon={Activity}
          label={t('admin.dash.active7d')}
          value={stats?.activeUsers7d ?? 0}
        />
      </div>

      {/* ─── CHART + SIGNUPS ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 mb-8">
        <div className="lg:col-span-2 bg-white rounded-xl border border-zinc-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-zinc-800">
                {t('admin.dash.signups30d')}
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                {totalSignups} {t('admin.dash.total')}
              </p>
            </div>
          </div>
          {trend.length === 0 ? (
            <div className="text-center text-zinc-400 py-12 text-sm">
              {t('admin.dash.noSignups30d')}
            </div>
          ) : (
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" vertical={false} />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11, fill: '#a1a1aa' }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => v?.slice(5) || ''}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#a1a1aa' }}
                    tickLine={false}
                    axisLine={false}
                    width={28}
                    allowDecimals={false}
                  />
                  <Tooltip
                    contentStyle={{
                      fontSize: 12,
                      borderRadius: 8,
                      border: '1px solid #e4e4e7',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                    }}
                    formatter={(v) => [v, t('admin.dash.signups')]}
                  />
                  <Line
                    type="monotone"
                    dataKey="signups"
                    stroke="#059669"
                    strokeWidth={2.5}
                    dot={false}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <ActivityList
          title={t('admin.dash.recentSignups')}
          to="/users"
          viewAllLabel={t('admin.dash.viewAll')}
          empty={t('admin.dash.noSignups')}
          items={(activity?.signups || []).map(u => ({
            avatar: (u.username || '?')[0].toUpperCase(),
            primary: u.username,
            secondary: u.email || u.created_at?.slice(0, 10),
          }))}
        />
      </div>

      {/* ─── ORDERS + COMPLETIONS ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-8">
        <ActivityList
          title={t('admin.dash.recentOrders')}
          to="/payments/orders"
          viewAllLabel={t('admin.dash.viewAll')}
          empty={t('admin.dash.noOrders')}
          items={(activity?.orders || []).map(o => ({
            avatar: '$',
            avatarColor: 'amber',
            primary: `${o.username || '?'} · $${parseFloat(o.amount || 0).toFixed(2)}`,
            secondary: o.course_name || '—',
          }))}
        />
        <ActivityList
          title={t('admin.dash.recentCompletions')}
          to="/learning/learners"
          viewAllLabel={t('admin.dash.viewAll')}
          empty={t('admin.dash.noCompletions')}
          items={(activity?.completions || []).map(c => ({
            avatar: '✓',
            avatarColor: 'emerald',
            primary: c.username || '?',
            secondary: c.lesson_title || '—',
          }))}
        />
      </div>

      {/* ─── CHAT & PAYMENTS ─── */}
      <SectionHeader
        icon={MessagesSquare}
        label={t('admin.dash.chatPayments')}
        viewAllTo="/payments"
        viewAllLabel={t('admin.dash.viewAll')}
      />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        <MiniCard to="/chat"           icon={MessagesSquare} label={t('admin.dash.chats')}      value={stats?.conversations ?? 0} />
        <MiniCard to="/chat/messages"  icon={Mail}           label={t('admin.dash.messages')}   value={stats?.messages ?? 0} />
        <MiniCard to="/payments/orders" icon={ShoppingBag}   label={t('admin.dash.paidOrders')} value={stats?.paidOrders ?? 0} />
        <MiniCard to="/payments"       icon={CreditCard}     label={t('admin.dash.revenue')}    value={`$${(stats?.totalRevenue || 0).toFixed(0)}`} />
      </div>

      {/* ─── SCHOOL ─── */}
      {(school || showEmpty) && (
        <>
          <SectionHeader
            icon={GraduationCap}
            label="School"
            viewAllTo="/curriculum/schools"
            viewAllLabel={t('admin.dash.viewAll')}
          />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
            <MiniCard to="/curriculum/schools" icon={GraduationCap} label="Schools"   value={school?.counts?.schools ?? 0} />
            <MiniCard to="/curriculum/schools" icon={BookOpen}      label="Classes"   value={school?.counts?.classes ?? 0} />
            <MiniCard to="/curriculum/schools" icon={Users}         label="Students"  value={school?.counts?.students ?? 0} />
            <MiniCard to="/curriculum/schools" icon={Activity}      label="Active 7d" value={school?.counts?.active_students_7d ?? 0} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 mb-8">
            <div className="lg:col-span-2 bg-white rounded-xl border border-zinc-200 p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-sm font-semibold text-zinc-800">School completions — last 30 days</h2>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    {school?.counts?.total_completions ?? 0} total · avg {school?.counts?.avg_accuracy ?? 0}% · {school?.counts?.passed_completions ?? 0} passed
                  </p>
                </div>
              </div>
              {(!school?.trend || school.trend.length === 0) ? (
                <div className="text-center text-zinc-400 py-12 text-sm">No school completions yet</div>
              ) : (
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={school.trend}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" vertical={false} />
                      <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#a1a1aa' }} tickLine={false} axisLine={false}
                        tickFormatter={(v) => (v || '').slice(5, 10)} />
                      <YAxis tick={{ fontSize: 11, fill: '#a1a1aa' }} tickLine={false} axisLine={false} width={28} allowDecimals={false} />
                      <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e4e4e7' }} />
                      <Line type="monotone" dataKey="completions" stroke="#059669" strokeWidth={2.5} dot={false} activeDot={{ r: 5 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <ActivityList
              title="Recent school completions"
              to="/curriculum/schools"
              viewAllLabel={t('admin.dash.viewAll')}
              empty="No school completions yet"
              items={(school?.recent || []).slice(0, 5).map(c => ({
                avatar: (c.username || '?')[0].toUpperCase(),
                avatarColor: c.passed ? 'emerald' : 'amber',
                primary: c.username || '?',
                secondary: `${c.lesson_title || '—'} · ${Math.round((Number(c.score) || 0) * 100)}%`,
              }))}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-8">
            <div className="bg-white rounded-xl border border-zinc-200 p-5">
              <h2 className="text-sm font-semibold text-zinc-800 mb-4">Schools</h2>
              {(!school?.schools || school.schools.length === 0) ? (
                <div className="text-center text-zinc-400 py-8 text-sm">No schools yet</div>
              ) : (
                <div className="space-y-2">
                  {school.schools.map(sc => (
                    <div key={sc.id} className="flex items-center justify-between py-2 border-b border-zinc-100 last:border-0">
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-zinc-800 truncate">{sc.name_en || sc.name_ar || sc.id}</div>
                        <div className="text-xs text-zinc-400">{sc.city || sc.governorate || '—'} · {sc.classes} classes · {sc.students} students</div>
                      </div>
                      <div className="text-sm font-semibold text-emerald-700 tabular-nums">{sc.completions}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl border border-zinc-200 p-5">
              <h2 className="text-sm font-semibold text-zinc-800 mb-4">Top lessons</h2>
              {(!school?.topLessons || school.topLessons.length === 0) ? (
                <div className="text-center text-zinc-400 py-8 text-sm">No lessons completed yet</div>
              ) : (
                <div className="space-y-2">
                  {school.topLessons.map(l => (
                    <div key={l.lesson_id} className="flex items-center justify-between py-2 border-b border-zinc-100 last:border-0">
                      <div className="text-sm text-zinc-800 truncate">{l.lesson_id}</div>
                      <div className="text-xs text-zinc-500 tabular-nums">{l.attempts}× · {l.avg_score}%</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* ─── STAGES & GRADES ─── */}
      {(hasCurriculum || showEmpty) && (
        <>
          <SectionHeader
            icon={MapIcon}
            label="Stages & Grades"
            viewAllTo="/curriculum"
            viewAllLabel={t('admin.dash.viewAll')}
          />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
            <MiniCard to="/curriculum/stages"   icon={MapIcon}  label="Stages"   value={stats?.booksStages ?? 0} />
            <MiniCard to="/curriculum/grades"   icon={Trophy}   label="Grades"   value={stats?.booksGrades ?? 0} />
            <MiniCard to="/curriculum/branches" icon={Blocks}   label="Branches" value={stats?.booksBranches ?? 0} />
            <MiniCard to="/curriculum/subjects" icon={Target}   label="Subjects" value={stats?.booksSubjects ?? 0} />
          </div>
        </>
      )}

      {/* ─── BOOKS & LESSONS ─── */}
      {(hasCurriculum || showEmpty) && (
        <>
          <SectionHeader
            icon={BookOpen}
            label="Books & Lessons"
            viewAllTo="/curriculum"
            viewAllLabel={t('admin.dash.viewAll')}
          />
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-8">
            <MiniCard to="/curriculum/terms"   icon={BookOpen}     label="Books"   value={stats?.booksTerms ?? 0} />
            <MiniCard to="/curriculum/units"   icon={Layers}       label="Units"   value={stats?.booksUnits ?? 0} />
            <MiniCard to="/curriculum/lessons" icon={Clapperboard} label="Lessons" value={stats?.booksLessons ?? 0} />
          </div>
        </>
      )}

      {/* Empty toggle */}
      {!hasSchool && !hasCurriculum && !showEmpty && (
        <button
          onClick={() => setShowEmpty(true)}
          className="mb-8 inline-flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-800"
        >
          <ChevronRight size={12} /> Show empty sections
        </button>
      )}

      {/* ─── ECONOMY ─── */}
      {economy && (
        <>
          <SectionHeader
            icon={Trophy}
            label="Economy"
            viewAllTo="/gamification"
            viewAllLabel={t('admin.dash.viewAll')}
          />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
            <MiniCard icon={Target}  label="XP circulating"   value={Number(economy.totals?.xp_circulating   ?? 0).toLocaleString()} />
            <MiniCard icon={Trophy}  label="Gems circulating" value={Number(economy.totals?.gems_circulating ?? 0).toLocaleString()} />
            <MiniCard icon={Plus}    label="XP awarded"       value={Number(economy.totals?.xp_awarded_all   ?? 0).toLocaleString()} />
            <MiniCard icon={Plus}    label="Gems awarded"     value={Number(economy.totals?.gems_awarded_all ?? 0).toLocaleString()} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-8">
            <div className="bg-white rounded-xl border border-zinc-200 p-5">
              <h2 className="text-sm font-semibold text-zinc-800 mb-4">XP awarded by source — last 30 days</h2>
              {(() => {
                const rows = (economy.bySource || []).filter(x => x.currency === 'xp' && Number(x.awarded) > 0);
                if (rows.length === 0) return <div className="text-center text-zinc-400 py-8 text-sm">No XP awarded yet</div>;
                return (
                  <div style={{ height: Math.max(180, rows.slice(0, 8).length * 32) }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={rows.slice(0, 8)} layout="vertical" margin={{ top: 0, right: 12, left: 8, bottom: 0 }}>
                        <XAxis type="number" tick={{ fontSize: 11, fill: '#a1a1aa' }} tickLine={false} axisLine={false} allowDecimals={false} />
                        <YAxis type="category" dataKey="source" tick={{ fontSize: 11, fill: '#71717a' }} tickLine={false} axisLine={false} width={140} />
                        <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e4e4e7' }} />
                        <Bar dataKey="awarded" fill="#059669" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                );
              })()}
            </div>

            <ActivityList
              title="Recent transactions"
              to="/gamification"
              viewAllLabel={t('admin.dash.viewAll')}
              empty="No transactions yet"
              items={(economy.recent || []).slice(0, 8).map(r => ({
                avatar: r.points > 0 ? '+' : '−',
                avatarColor: r.points > 0 ? 'emerald' : 'amber',
                primary: `${r.username || '?'} · ${r.points > 0 ? '+' : ''}${r.points} ${r.currency}`,
                secondary: r.type || r.source || '—',
              }))}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-8">
            <div className="bg-white rounded-xl border border-zinc-200 p-5">
              <h2 className="text-sm font-semibold text-zinc-800 mb-4">Top earners (XP)</h2>
              {(!economy.topEarners || economy.topEarners.length === 0) ? (
                <div className="text-center text-zinc-400 py-8 text-sm">No earners yet</div>
              ) : (
                <div className="space-y-2">
                  {economy.topEarners.map((u, i) => (
                    <div key={u.id} className="flex items-center justify-between py-2 border-b border-zinc-100 last:border-0">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-xs text-zinc-400 w-4">{i + 1}</span>
                        <span className="text-sm font-medium text-zinc-800 truncate">{u.username || `#${u.id}`}</span>
                      </div>
                      <span className="text-sm font-semibold text-emerald-700 tabular-nums">{Number(u.xp || 0).toLocaleString()} XP</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl border border-zinc-200 p-5">
              <h2 className="text-sm font-semibold text-zinc-800 mb-4">Top spenders (gems)</h2>
              {(!economy.topSpenders || economy.topSpenders.length === 0) ? (
                <div className="text-center text-zinc-400 py-8 text-sm">No gem spends yet</div>
              ) : (
                <div className="space-y-2">
                  {economy.topSpenders.map((u, i) => (
                    <div key={u.user_id} className="flex items-center justify-between py-2 border-b border-zinc-100 last:border-0">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-xs text-zinc-400 w-4">{i + 1}</span>
                        <span className="text-sm font-medium text-zinc-800 truncate">{u.username || `#${u.user_id}`}</span>
                      </div>
                      <span className="text-sm font-semibold text-amber-700 tabular-nums">{Number(u.spent || 0).toLocaleString()} gems</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* ─── QUICK ACTIONS ─── */}
      <SectionHeader label={t('admin.dash.quickActions')} />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <QuickLink icon={Plus}   labelKey="admin.dash.newCourse"      to="/learning/courses" />
        <QuickLink icon={Target} labelKey="admin.dash.exerciseEditor" to="/learning/exercises" />
        <QuickLink icon={Upload} labelKey="admin.dash.importCourse"   to="/learning/import-course" />
        <QuickLink icon={Bell}   labelKey="admin.dash.sendPush"       to="/notifications" />
      </div>

    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
//  Sub-components
// ═══════════════════════════════════════════════════════════════

function HeroCard({ to, icon: Icon, label, value, sub }) {
  return (
    <Link to={to} className="md:col-span-2 md:row-span-2 block group">
      <div className="h-full min-h-[180px] rounded-xl bg-gradient-to-br from-emerald-600 to-emerald-700 p-6 text-white transition-transform group-hover:scale-[1.01] shadow-sm">
        <div className="flex items-start justify-between mb-4">
          <span className="text-[11px] font-semibold uppercase tracking-widest text-emerald-50/90">
            {label}
          </span>
          {Icon && <Icon size={20} strokeWidth={1.75} className="text-emerald-50/70" />}
        </div>
        <div className="text-5xl font-bold tracking-tight tabular-nums leading-none">
          {typeof value === 'number' ? value.toLocaleString() : value}
        </div>
        {sub && (
          <div className="text-xs text-emerald-50/80 mt-4 leading-relaxed">
            {sub}
          </div>
        )}
      </div>
    </Link>
  );
}

function SmallCard({ to, icon: Icon, label, value }) {
  const inner = (
    <div className="h-full bg-white rounded-xl border border-zinc-200 p-4 flex flex-col justify-between hover:border-zinc-300 transition-colors group">
      <div className="flex items-start justify-between mb-3">
        <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
          {label}
        </span>
        {Icon && <Icon size={16} strokeWidth={1.75} className="text-zinc-300 group-hover:text-zinc-400 transition-colors" />}
      </div>
      <div className="text-[26px] font-bold tracking-tight text-zinc-900 tabular-nums leading-none">
        {typeof value === 'number' ? value.toLocaleString() : value}
      </div>
    </div>
  );
  return to
    ? <Link to={to} className="md:col-span-2 block">{inner}</Link>
    : <div className="md:col-span-2">{inner}</div>;
}

function MiniCard({ to, icon: Icon, label, value }) {
  const inner = (
    <div className="bg-white rounded-xl border border-zinc-200 px-4 py-3 flex items-center gap-3 hover:border-zinc-300 transition-colors">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-zinc-50 text-zinc-500">
        <Icon size={16} strokeWidth={1.75} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-[10px] font-medium uppercase tracking-wider text-zinc-500 truncate">
          {label}
        </div>
        <div className="text-lg font-bold tabular-nums text-zinc-900 leading-tight">
          {typeof value === 'number' ? value.toLocaleString() : value}
        </div>
      </div>
    </div>
  );
  return to ? <Link to={to} className="block">{inner}</Link> : inner;
}

function SectionHeader({ icon: Icon, label, viewAllTo, viewAllLabel }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <div className="flex items-center gap-2">
        {Icon && <Icon size={15} strokeWidth={1.75} className="text-zinc-400" />}
        <h2 className="text-[11px] font-semibold text-zinc-500 uppercase tracking-widest">
          {label}
        </h2>
      </div>
      {viewAllTo && (
        <Link to={viewAllTo} className="text-xs text-blue-600 hover:underline font-semibold">
          {viewAllLabel}
        </Link>
      )}
    </div>
  );
}

function ActivityList({ title, to, viewAllLabel, empty, items }) {
  return (
    <div className="bg-white rounded-xl border border-zinc-200 p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-zinc-800">{title}</h2>
        {to && (
          <Link to={to} className="text-xs text-blue-600 hover:underline font-semibold">
            {viewAllLabel}
          </Link>
        )}
      </div>
      {items.length === 0 ? (
        <p className="text-xs text-zinc-400 text-center py-6">{empty}</p>
      ) : (
        <ul className="space-y-3">
          {items.slice(0, 5).map((it, i) => {
            const colorMap = {
              emerald: 'bg-emerald-50 text-emerald-700',
              amber: 'bg-amber-50 text-amber-700',
            };
            const colorCls = colorMap[it.avatarColor] || 'bg-zinc-100 text-zinc-600';
            return (
              <li key={i} className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${colorCls}`}>
                  {it.avatar}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-medium text-zinc-800 truncate">
                    {it.primary}
                  </div>
                  <div className="text-[11px] text-zinc-400 truncate">
                    {it.secondary}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function QuickLink({ icon: Icon, labelKey, to }) {
  const { t } = useLocale();
  return (
    <Link
      to={to}
      className="group flex items-center gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 transition-colors hover:border-zinc-300 hover:bg-zinc-50/50"
    >
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-50 text-zinc-500 group-hover:bg-zinc-100 group-hover:text-zinc-700 transition-colors">
        <Icon size={15} strokeWidth={1.75} />
      </div>
      <span className="text-sm font-medium text-zinc-700 group-hover:text-zinc-900 truncate">
        {t(labelKey)}
      </span>
    </Link>
  );
}
