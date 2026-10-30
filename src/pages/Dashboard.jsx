import SystemReadiness from '../components/SystemReadiness';
import { economySourceLabel, economyCurrencyLabel } from '../i18n/economyLabels';
import { HeroCard, SmallCard, MiniCard, QuickLink } from '../components/ui/DashboardCards';
import PageTitle from "../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../components/ui/labels";
import { adminText, useAdminText } from "../i18n/adminText";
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
  useAdminText();

  const { t, lang } = useLocale();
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
    }).catch(() => toast.error(adminText(t('admin.dash.loadFailed'))))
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
        <PageTitle as="h1" className="text-2xl font-bold tracking-tight text-zinc-900">
          {headingLabel(t('admin.dash.title'))}
        </PageTitle>
        
      </div>

      {/* ─── BENTO — Hero + 4 small cards ─── */}
      <div className="grid grid-cols-1 md:grid-cols-6 auto-rows-fr gap-3 mb-8">
        <HeroCard
          to="/users"
          icon={Users}
          label={adminText(t('admin.dash.totalUsers'))}
          value={stats?.users ?? 0}
          sub={adminText(`${stats?.activeUsers7d ?? 0} ${t('admin.dash.active7d')}`)}
        />
        <SmallCard
          to="/learning/courses"
          icon={GraduationCap}
          label={adminText(t('admin.dash.courses'))}
          value={stats?.courses ?? 0}
        />
        <SmallCard
          to="/learning/exercises"
          icon={ScrollText}
          label={adminText(t('admin.dash.exercises'))}
          value={stats?.exercises ?? 0}
        />
        <SmallCard
          to="/learning/courses"
          icon={BookOpen}
          label={adminText(t('admin.dash.lessons'))}
          value={stats?.lessons ?? 0}
        />
        <SmallCard
          icon={Activity}
          label={adminText(t('admin.dash.active7d'))}
          value={stats?.activeUsers7d ?? 0}
        />
      </div>

      {/* ─── CHART + SIGNUPS ─── */}
      <SystemReadiness />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 mb-8">
        <div className="lg:col-span-2 bg-white rounded-xl border border-zinc-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-zinc-800">
                {headingLabel(t('admin.dash.signups30d'))}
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
          title={adminText(t('admin.dash.recentSignups'))}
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
          title={adminText(t('admin.dash.recentOrders'))}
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
          title={adminText(t('admin.dash.recentCompletions'))}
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
        label={adminText(t('admin.dash.chatPayments'))}
        viewAllTo="/payments"
        viewAllLabel={t('admin.dash.viewAll')}
      />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        <MiniCard to="/chat"           icon={MessagesSquare} label={adminText(t('admin.dash.chats'))}      value={stats?.conversations ?? 0} />
        <MiniCard to="/chat/messages"  icon={Mail}           label={adminText(t('admin.dash.messages'))}   value={stats?.messages ?? 0} />
        <MiniCard to="/payments/orders" icon={ShoppingBag}   label={adminText(t('admin.dash.paidOrders'))} value={stats?.paidOrders ?? 0} />
        <MiniCard to="/payments"       icon={CreditCard}     label={adminText(t('admin.dash.revenue'))}    value={`$${(stats?.totalRevenue || 0).toFixed(0)}`} />
      </div>

      {/* ─── SCHOOL ─── */}
      {(school || showEmpty) && (
        <>
          <SectionHeader
            icon={GraduationCap}
            label={adminText("School")}
            viewAllTo="/curriculum/schools"
            viewAllLabel={t('admin.dash.viewAll')}
          />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
            <MiniCard to="/curriculum/schools" icon={GraduationCap} label={adminText("Schools")}   value={school?.counts?.schools ?? 0} />
            <MiniCard to="/curriculum/schools" icon={BookOpen}      label={adminText("Classes")}   value={school?.counts?.classes ?? 0} />
            <MiniCard to="/curriculum/schools" icon={Users}         label={adminText("Students")}  value={school?.counts?.students ?? 0} />
            <MiniCard to="/curriculum/schools" icon={Activity}      label={adminText("Active 7d")} value={school?.counts?.active_students_7d ?? 0} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 mb-8">
            <div className="lg:col-span-2 bg-white rounded-xl border border-zinc-200 p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-sm font-semibold text-zinc-800">{headingLabel(adminText("School completions — last 30 days"))}</h2>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    {school?.counts?.total_completions ?? 0}{adminText(" total · avg ")}{school?.counts?.avg_accuracy ?? 0}% · {school?.counts?.passed_completions ?? 0}{adminText(" passed ")}</p>
                </div>
              </div>
              {(!school?.trend || school.trend.length === 0) ? (
                <div className="text-center text-zinc-400 py-12 text-sm">{adminText("No school completions yet")}</div>
              ) : (
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={school.trend}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" vertical={false} />
                      <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#a1a1aa' }} tickLine={false} axisLine={false}
                        tickFormatter={(v) => (v || '').slice(5, 10)} />
                      <YAxis tick={{ fontSize: 11, fill: '#a1a1aa' }} tickLine={false} axisLine={false} width={28} allowDecimals={false} />
                      <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e4e4e7' }} />
                      <Line type="monotone" dataKey="completions" name={lang === 'ar' ? 'الدروس المكتملة' : 'Lesson completions'} stroke="#059669" strokeWidth={2.5} dot={false} activeDot={{ r: 5 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <ActivityList
              title={adminText("Recent school completions")}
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
              <h2 className="text-sm font-semibold text-zinc-800 mb-4">{headingLabel(adminText("Schools"))}</h2>
              {(!school?.schools || school.schools.length === 0) ? (
                <div className="text-center text-zinc-400 py-8 text-sm">{adminText("No schools yet")}</div>
              ) : (
                <div className="space-y-2">
                  {school.schools.map(sc => (
                    <div key={sc.id} className="flex items-center justify-between py-2 border-b border-zinc-100 last:border-0">
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-zinc-800 truncate">{sc.name_en || sc.name_ar || sc.id}</div>
                        <div className="text-xs text-zinc-400">{sc.city || sc.governorate || '—'} · {sc.classes}{adminText(" classes · ")}{sc.students}{adminText(" students")}</div>
                      </div>
                      <div className="text-sm font-semibold text-emerald-700 tabular-nums">{sc.completions}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl border border-zinc-200 p-5">
              <h2 className="text-sm font-semibold text-zinc-800 mb-4">{headingLabel(adminText("Top lessons"))}</h2>
              {(!school?.topLessons || school.topLessons.length === 0) ? (
                <div className="text-center text-zinc-400 py-8 text-sm">{adminText("No lessons completed yet")}</div>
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
            label={adminText("Stages & Grades")}
            viewAllTo="/curriculum"
            viewAllLabel={t('admin.dash.viewAll')}
          />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
            <MiniCard to="/curriculum/stages"   icon={MapIcon}  label={adminText("Stages")}   value={stats?.booksStages ?? 0} />
            <MiniCard to="/curriculum/grades"   icon={Trophy}   label={adminText("Grades")}   value={stats?.booksGrades ?? 0} />
            <MiniCard to="/curriculum/branches" icon={Blocks}   label={adminText("Branches")} value={stats?.booksBranches ?? 0} />
            <MiniCard to="/curriculum/subjects" icon={Target}   label={adminText("Subjects")} value={stats?.booksSubjects ?? 0} />
          </div>
        </>
      )}

      {/* ─── BOOKS & LESSONS ─── */}
      {(hasCurriculum || showEmpty) && (
        <>
          <SectionHeader
            icon={BookOpen}
            label={adminText("Books & Lessons")}
            viewAllTo="/curriculum"
            viewAllLabel={t('admin.dash.viewAll')}
          />
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-8">
            <MiniCard to="/curriculum/terms"   icon={BookOpen}     label={adminText("Books")}   value={stats?.booksTerms ?? 0} />
            <MiniCard to="/curriculum/units"   icon={Layers}       label={adminText("Units")}   value={stats?.booksUnits ?? 0} />
            <MiniCard to="/curriculum/lessons" icon={Clapperboard} label={adminText("Lessons")} value={stats?.booksLessons ?? 0} />
          </div>
        </>
      )}

      {/* Empty toggle */}
      {!hasSchool && !hasCurriculum && !showEmpty && (
        <button
          onClick={() => setShowEmpty(true)}
          className="mb-8 inline-flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-800"
        >
          <ChevronRight size={12} />{actionLabel(adminText(" Show empty sections "))}</button>
      )}

      {/* ─── ECONOMY ─── */}
      {economy && (
        <>
          <SectionHeader
            icon={Trophy}
            label={adminText("Economy")}
            viewAllTo="/gamification"
            viewAllLabel={t('admin.dash.viewAll')}
          />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
            <MiniCard icon={Target}  label={adminText("XP circulating")}   value={Number(economy.totals?.xp_circulating   ?? 0).toLocaleString()} />
            <MiniCard icon={Trophy}  label={adminText("Gems circulating")} value={Number(economy.totals?.gems_circulating ?? 0).toLocaleString()} />
            <MiniCard icon={Plus}    label={adminText("XP awarded")}       value={Number(economy.totals?.xp_awarded_all   ?? 0).toLocaleString()} />
            <MiniCard icon={Plus}    label={adminText("Gems awarded")}     value={Number(economy.totals?.gems_awarded_all ?? 0).toLocaleString()} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-8">
            <div className="bg-white rounded-xl border border-zinc-200 p-5">
              <h2 className="text-sm font-semibold text-zinc-800 mb-4">{headingLabel(adminText("XP awarded by source — last 30 days"))}</h2>
              {(() => {
                const rows = (economy.bySource || []).filter(x => x.currency === 'xp' && Number(x.awarded) > 0).map(x => ({...x,sourceLabel:economySourceLabel(x.source,lang)}));
                if (rows.length === 0) return <div className="text-center text-zinc-400 py-8 text-sm">{adminText("No XP awarded yet")}</div>;
                return (
                  <div dir="ltr" style={{ height: Math.max(180, rows.slice(0, 8).length * 32) }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={rows.slice(0, 8)} layout="vertical" margin={{ top: 0, right: 12, left: 8, bottom: 0 }}>
                        <XAxis type="number" tick={{ fontSize: 11, fill: '#a1a1aa' }} tickLine={false} axisLine={false} allowDecimals={false} />
                        <YAxis type="category" dataKey="sourceLabel" tick={{ fontSize: 11, fill: '#71717a' }} tickLine={false} axisLine={false} width={140} />
                        <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e4e4e7' }} />
                        <Bar dataKey="awarded" name={lang === 'ar' ? 'نقاط الخبرة الممنوحة' : 'XP awarded'} fill="#059669" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                );
              })()}
            </div>

            <ActivityList
              title={adminText("Recent transactions")}
              to="/gamification"
              viewAllLabel={t('admin.dash.viewAll')}
              empty="No transactions yet"
              items={(economy.recent || []).slice(0, 8).map(r => ({
                avatar: r.points > 0 ? '+' : '−',
                avatarColor: r.points > 0 ? 'emerald' : 'amber',
                primary: `${r.username || '?'} · ${r.points > 0 ? '+' : ''}${r.points} ${economyCurrencyLabel(r.currency,lang)}`,
                secondary: economySourceLabel(r.type || r.source,lang),
              }))}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-8">
            <div className="bg-white rounded-xl border border-zinc-200 p-5">
              <h2 className="text-sm font-semibold text-zinc-800 mb-4">{headingLabel(adminText("Top earners (XP)"))}</h2>
              {(!economy.topEarners || economy.topEarners.length === 0) ? (
                <div className="text-center text-zinc-400 py-8 text-sm">{adminText("No earners yet")}</div>
              ) : (
                <div className="space-y-2">
                  {economy.topEarners.map((u, i) => (
                    <div key={u.id} className="flex items-center justify-between py-2 border-b border-zinc-100 last:border-0">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-xs text-zinc-400 w-4">{i + 1}</span>
                        <span className="text-sm font-medium text-zinc-800 truncate">{u.username || `#${u.id}`}</span>
                      </div>
                      <span className="text-sm font-semibold text-emerald-700 tabular-nums">{Number(u.xp || 0).toLocaleString()}{adminText(" XP")}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl border border-zinc-200 p-5">
              <h2 className="text-sm font-semibold text-zinc-800 mb-4">{headingLabel(adminText("Top spenders (gems)"))}</h2>
              {(!economy.topSpenders || economy.topSpenders.length === 0) ? (
                <div className="text-center text-zinc-400 py-8 text-sm">{adminText("No gem spends yet")}</div>
              ) : (
                <div className="space-y-2">
                  {economy.topSpenders.map((u, i) => (
                    <div key={u.user_id} className="flex items-center justify-between py-2 border-b border-zinc-100 last:border-0">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-xs text-zinc-400 w-4">{i + 1}</span>
                        <span className="text-sm font-medium text-zinc-800 truncate">{u.username || `#${u.user_id}`}</span>
                      </div>
                      <span className="text-sm font-semibold text-amber-700 tabular-nums">{Number(u.spent || 0).toLocaleString()}{adminText(" gems")}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* ─── QUICK ACTIONS ─── */}
      <SectionHeader label={adminText(t('admin.dash.quickActions'))} />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <QuickLink icon={Plus}   labelKey="admin.dash.newCourse"      to="/learning/courses" />
        <QuickLink icon={Target} labelKey="admin.dash.exerciseEditor" to="/learning/exercises" />
        <QuickLink icon={Upload} labelKey="admin.dash.importCourse"   to="/learning/studio?import=1" />
        <QuickLink icon={Bell}   labelKey="admin.dash.sendPush"       to="/notifications" />
      </div>

    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
//  Sub-components
// ═══════════════════════════════════════════════════════════════

function SectionHeader({ icon: Icon, label, viewAllTo, viewAllLabel }) {
  useAdminText();

  return (
    <div className="mb-3 flex items-center justify-between">
      <div className="flex items-center gap-2">
        {Icon && <Icon size={15} strokeWidth={1.75} className="text-zinc-400" />}
        <h2 className="text-[11px] font-semibold text-zinc-500 uppercase tracking-widest">
          {headingLabel(adminText(label))}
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
  useAdminText();

  return (
    <div className="bg-white rounded-xl border border-zinc-200 p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-zinc-800">{headingLabel(title)}</h2>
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

