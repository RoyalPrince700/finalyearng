import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { LuBookOpen, LuFolderCheck, LuUser, LuUserCheck } from 'react-icons/lu';
import { useTheme } from '../../context/ThemeContext';
import {
  ACTIVITY_RANGES,
  buildActivitySeries,
  countBy,
  groupedDirectory,
  ownershipBreakdown,
  percentDelta,
  projectStageBreakdown,
  providerCounts,
  roleBreakdown,
  toChartRows,
  verifiedCount,
  weekPulse,
} from '../../utils/adminStats';

const CHART_COLORS = ['#059669', '#7c3aed', '#d97706', '#0284c7', '#e11d48', '#0f766e'];
const USER_COLOR = '#059669';
const PROJECT_COLOR = '#7c3aed';

function useChartTheme() {
  const { isDark } = useTheme();
  return {
    isDark,
    grid: isDark ? '#404040' : '#e8e8e8',
    tick: isDark ? '#a3a3a3' : '#5f5f5f',
  };
}

function ChartTooltip({ active, payload, label, isDark }) {
  if (!active || !payload?.length) return null;
  const point = payload[0]?.payload || {};
  const title = point.fullName || label;
  const rows = payload.filter((entry) => entry?.name != null && entry.value != null);
  const showTitle = title && !(rows.length === 1 && rows[0].name === title);

  return (
    <div className={`rounded-xl border px-3 py-2 text-xs shadow-sm ${isDark ? 'border-neutral-700 bg-neutral-950 text-neutral-100' : 'border-neutral-200 bg-white text-neutral-900'}`}>
      {showTitle ? <p className="mb-1 max-w-xs font-medium">{title}</p> : null}
      <div className="space-y-1">
        {rows.map((entry) => (
          <p key={`${entry.dataKey}-${entry.name}`} className="flex items-center justify-between gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-2 w-2 rounded-full"
                style={{ background: entry.color || entry.fill || USER_COLOR }}
              />
              {entry.name}
            </span>
            <span className="tabular-nums">{entry.value}</span>
          </p>
        ))}
      </div>
    </div>
  );
}

function CategoryTick({ x, y, payload, fill }) {
  return (
    <text x={x - 6} y={y} dy={4} textAnchor="end" fill={fill} fontSize={12}>
      {payload?.value}
    </text>
  );
}

function ChartCard({ title, description, action, children }) {
  return (
    <section className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm dark:border-neutral-700 dark:bg-neutral-900">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">{title}</h3>
          {description ? <p className="mt-1 text-sm text-neutral-500">{description}</p> : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function EmptyChart({ message = 'Nothing to chart yet.' }) {
  return (
    <div className="flex h-[220px] items-center justify-center rounded-xl border border-dashed border-neutral-200 px-4 text-center text-sm text-neutral-500 dark:border-neutral-700">
      {message}
    </div>
  );
}

function WeekDelta({ current, previous }) {
  if (current === 0 && previous === 0) {
    return <p className="mt-2 text-xs text-neutral-500">None in the last 7 days</p>;
  }
  const delta = percentDelta(current, previous);
  const tone = current > previous ? 'text-emerald-600' : current < previous ? 'text-red-600' : 'text-neutral-500';
  return (
    <p className={`mt-2 text-xs font-medium ${tone}`}>
      {current} new in the last 7 days
      {delta === null ? '' : ` · ${delta > 0 ? '+' : ''}${delta}% vs the 7 days before`}
    </p>
  );
}

function StatCard({ icon, iconClass, label, value, detail, children }) {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm dark:border-neutral-700 dark:bg-neutral-900">
      <div className="mb-4 flex items-center justify-between">
        <div className={`rounded-2xl p-3 ${iconClass}`}>{icon}</div>
      </div>
      <p className="text-sm text-neutral-500">{label}</p>
      <p className="text-3xl font-bold tabular-nums text-neutral-900 dark:text-white">{value}</p>
      {detail ? <p className="mt-2 text-xs text-neutral-500">{detail}</p> : null}
      {children}
    </div>
  );
}

function DonutCard({ title, description, rows }) {
  const theme = useChartTheme();
  const total = rows.reduce((sum, row) => sum + row.value, 0);
  const summary = rows.map((row) => `${row.name}: ${row.value}`).join(', ') || 'No data';

  return (
    <ChartCard title={title} description={description}>
      {total === 0 ? (
        <EmptyChart />
      ) : (
        <>
          <div className="mx-auto h-[220px] w-full max-w-[260px]" role="img" aria-label={summary}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={rows}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={58}
                  outerRadius={86}
                  paddingAngle={rows.length > 1 ? 2 : 0}
                  stroke={theme.isDark ? '#171717' : '#ffffff'}
                  strokeWidth={2}
                >
                  {rows.map((row, index) => (
                    <Cell key={row.name} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip isDark={theme.isDark} />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
            {rows.map((row, index) => (
              <li key={row.name} className="inline-flex items-center gap-2 text-xs text-neutral-600 dark:text-neutral-300">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ background: CHART_COLORS[index % CHART_COLORS.length] }}
                />
                <span>{row.name}</span>
                <span className="tabular-nums text-neutral-500">{row.value}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </ChartCard>
  );
}

function RankCard({ title, description, rows, seriesName, color, footnote }) {
  const theme = useChartTheme();
  const summary = rows.map((row) => `${row.fullName}: ${row.value}`).join(', ');

  return (
    <ChartCard title={title} description={description}>
      {rows.length === 0 ? (
        <EmptyChart />
      ) : (
        <>
          <div className="w-full" style={{ height: Math.max(220, rows.length * 36) }} role="img" aria-label={summary}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={rows} layout="vertical" margin={{ top: 4, right: 12, left: 4, bottom: 0 }}>
                <CartesianGrid stroke={theme.grid} horizontal={false} />
                <XAxis type="number" allowDecimals={false} domain={[0, (max) => Math.max(1, Math.ceil(max))]} tick={{ fill: theme.tick, fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={168}
                  tick={<CategoryTick fill={theme.tick} />}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<ChartTooltip isDark={theme.isDark} />} />
                <Bar dataKey="value" name={seriesName} fill={color} radius={[0, 6, 6, 0]} maxBarSize={16} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          {footnote ? <p className="mt-3 text-xs text-neutral-500">{footnote}</p> : null}
        </>
      )}
    </ChartCard>
  );
}

export function AdminOverviewCharts({ users = [], projects = [] }) {
  const theme = useChartTheme();
  const [rangeId, setRangeId] = useState('12w');

  const activity = useMemo(
    () => buildActivitySeries(users, projects, rangeId),
    [users, projects, rangeId]
  );
  const userWeek = useMemo(() => weekPulse(users, (user) => user.createdAt), [users]);
  const projectWeek = useMemo(() => weekPulse(projects, (project) => project.createdAt), [projects]);
  const roles = useMemo(() => roleBreakdown(users), [users]);
  const stages = useMemo(() => projectStageBreakdown(projects), [projects]);
  const ownership = useMemo(() => ownershipBreakdown(users, projects), [users, projects]);
  const providers = useMemo(() => providerCounts(users), [users]);
  const verified = verifiedCount(users);
  const universities = useMemo(() => countBy(users, (user) => user.university), [users]);
  const faculties = useMemo(() => countBy(users, (user) => user.faculty), [users]);
  const withProject = ownership.find((row) => row.name === 'Has a project')?.value || 0;
  const activityTotal = activity.reduce((sum, point) => sum + point.users + point.projects, 0);
  const verifiedShare = users.length ? Math.round((verified / users.length) * 100) : 0;
  const projectShare = users.length ? Math.round((withProject / users.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={<LuUser className="h-6 w-6" />}
          iconClass="bg-accent-100 text-accent-700"
          label="Total users"
          value={users.length}
          detail={`${providers.google} Google · ${providers.email} email`}
        >
          <WeekDelta current={userWeek.current} previous={userWeek.previous} />
        </StatCard>
        <StatCard
          icon={<LuBookOpen className="h-6 w-6" />}
          iconClass="bg-purple-100 text-purple-700"
          label="Total projects"
          value={projects.length}
        >
          <WeekDelta current={projectWeek.current} previous={projectWeek.previous} />
        </StatCard>
        <StatCard
          icon={<LuUserCheck className="h-6 w-6" />}
          iconClass="bg-sky-100 text-sky-700"
          label="Verified emails"
          value={verified}
          detail={users.length ? `${verifiedShare}% of accounts` : 'No accounts yet'}
        />
        <StatCard
          icon={<LuFolderCheck className="h-6 w-6" />}
          iconClass="bg-orange-100 text-orange-700"
          label="Users with a project"
          value={withProject}
          detail={users.length ? `${projectShare}% have started one` : 'No accounts yet'}
        />
      </div>

      <ChartCard
        title="Signups and new projects"
        description="New accounts and projects created in the selected period."
        action={(
          <div className="flex rounded-full border border-neutral-200 p-1 dark:border-neutral-700" role="group" aria-label="Chart range">
            {ACTIVITY_RANGES.map((range) => (
              <button
                key={range.id}
                type="button"
                aria-pressed={rangeId === range.id}
                onClick={() => setRangeId(range.id)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  rangeId === range.id
                    ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900'
                    : 'text-neutral-600 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white'
                }`}
              >
                {range.label}
              </button>
            ))}
          </div>
        )}
      >
        <div
          className="h-[280px]"
          role="img"
          aria-label={activity.map((point) => `${point.label}: ${point.users} users, ${point.projects} projects`).join('. ')}
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={activity} margin={{ top: 16, right: 8, left: -12, bottom: 0 }}>
              <CartesianGrid stroke={theme.grid} vertical={false} />
              <XAxis dataKey="label" tick={{ fill: theme.tick, fontSize: 12 }} axisLine={false} tickLine={false} minTickGap={24} />
              <YAxis allowDecimals={false} tick={{ fill: theme.tick, fontSize: 12 }} axisLine={false} tickLine={false} width={36} domain={[0, (max) => Math.max(1, Math.ceil(max))]} />
              <Tooltip content={<ChartTooltip isDark={theme.isDark} />} />
              <Area type="linear" dataKey="users" name="New users" stroke={USER_COLOR} fill={USER_COLOR} fillOpacity={0.16} strokeWidth={2} dot={false} />
              <Area type="linear" dataKey="projects" name="New projects" stroke={PROJECT_COLOR} fill={PROJECT_COLOR} fillOpacity={0.12} strokeWidth={2} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-neutral-600 dark:text-neutral-300">
          <span className="inline-flex items-center gap-2">
            <span className="h-2 w-2 rounded-full" style={{ background: USER_COLOR }} />
            New users
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-2 w-2 rounded-full" style={{ background: PROJECT_COLOR }} />
            New projects
          </span>
          {activityTotal === 0 ? <span className="text-neutral-500">No signups or projects in this range.</span> : null}
        </div>
      </ChartCard>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <DonutCard title="Users by role" description="Who holds each account type." rows={roles} />
        <DonutCard title="How far projects have gone" description="Outline and chapter content, not just a saved topic." rows={stages} />
        <DonutCard title="Accounts that started work" description="Users with at least one project." rows={ownership} />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <RankCard
          title="Users by university"
          description={`${universities.length} universities on accounts.`}
          rows={toChartRows(universities, 8)}
          seriesName="Users"
          color={USER_COLOR}
          footnote={universities.length > 8 ? `Showing the 8 largest of ${universities.length}.` : null}
        />
        <RankCard
          title="Users by faculty"
          description={`${faculties.length} faculties on accounts.`}
          rows={toChartRows(faculties, 8)}
          seriesName="Users"
          color="#0284c7"
          footnote={faculties.length > 8 ? `Showing the 8 largest of ${faculties.length}. Open Faculties & Depts for the full list.` : null}
        />
      </div>
    </div>
  );
}

export function AdminDirectoryCharts({ users = [], projects = [] }) {
  const theme = useChartTheme();
  const faculties = useMemo(() => countBy(users, (user) => user.faculty), [users]);
  const departmentRows = useMemo(
    () => groupedDirectory(
      countBy(users, (user) => user.department),
      countBy(projects, (project) => project.department),
      12
    ),
    [users, projects]
  );
  const facultyChart = toChartRows(faculties, 12);
  const departmentTotal = new Set([
    ...users.map((user) => (user.department || '').trim()).filter(Boolean),
    ...projects.map((project) => (project.department || '').trim()).filter(Boolean),
  ]).size;

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
      <RankCard
        title="Largest faculties"
        description="Accounts grouped by the faculty on the profile."
        rows={facultyChart}
        seriesName="Users"
        color="#0284c7"
        footnote={faculties.length > facultyChart.length ? `Showing ${facultyChart.length} of ${faculties.length}. The full list is below.` : null}
      />
      <ChartCard
        title="Departments"
        description="Profile departments next to the department stored on each project."
      >
        {departmentRows.length === 0 ? (
          <EmptyChart />
        ) : (
          <>
            <div
              className="w-full"
              style={{ height: Math.max(240, departmentRows.length * 42) }}
              role="img"
              aria-label={departmentRows.map((row) => `${row.fullName}: ${row.users} users, ${row.projects} projects`).join(', ')}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={departmentRows} layout="vertical" margin={{ top: 4, right: 12, left: 4, bottom: 0 }}>
                  <CartesianGrid stroke={theme.grid} horizontal={false} />
                  <XAxis type="number" allowDecimals={false} domain={[0, (max) => Math.max(1, Math.ceil(max))]} tick={{ fill: theme.tick, fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={168}
                    tick={<CategoryTick fill={theme.tick} />}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<ChartTooltip isDark={theme.isDark} />} />
                  <Bar dataKey="users" name="Users" fill={USER_COLOR} radius={[0, 6, 6, 0]} maxBarSize={12} />
                  <Bar dataKey="projects" name="Projects" fill={PROJECT_COLOR} radius={[0, 6, 6, 0]} maxBarSize={12} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-3 flex flex-wrap gap-4 text-xs text-neutral-600 dark:text-neutral-300">
              <span className="inline-flex items-center gap-2">
                <span className="h-2 w-2 rounded-full" style={{ background: USER_COLOR }} />
                Users
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-2 w-2 rounded-full" style={{ background: PROJECT_COLOR }} />
                Projects
              </span>
              {departmentTotal > departmentRows.length ? (
                <span className="text-neutral-500">Showing {departmentRows.length} of {departmentTotal}.</span>
              ) : null}
            </div>
          </>
        )}
      </ChartCard>
    </div>
  );
}
