import { useMemo, useState } from 'react';
import {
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
import { useTheme } from '../../context/ThemeContext';
import { formatCompact } from './AdminUsageCharts';

const USER_COLOR = '#1d1d1f';
const ACCENT_COLOR = '#059669';

const SOURCE_META = {
  bank: { label: 'Local topic bank', color: '#059669', darkColor: '#34d399' },
  gap: { label: 'AI gap fill', color: '#1d1d1f', darkColor: '#ffffff' },
  ai_chat: { label: 'Topic chat', color: '#6e6e73', darkColor: '#a1a1a6' },
  ai_generate: { label: 'Topic API', color: '#a1a1a6', darkColor: '#6e6e73' },
};

const sourceLabel = (source) => SOURCE_META[source]?.label || 'Unknown';

const formatDayLabel = (day) => {
  if (!day) return '';
  return new Date(`${day}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};

const formatWhen = (value) => (value ? new Date(value).toLocaleString() : '—');

const shorten = (value, max = 24) => {
  const text = String(value || 'Not set');
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
};

function useChartTheme() {
  const { isDark } = useTheme();
  return {
    isDark,
    grid: isDark ? '#2a2a2a' : '#ececef',
    tick: isDark ? '#a1a1a6' : '#6e6e73',
    bar: isDark ? '#ffffff' : USER_COLOR,
    surface: isDark ? '#171717' : '#ffffff',
  };
}

function ChartTooltip({ active, payload, label, isDark }) {
  if (!active || !payload?.length) return null;
  const point = payload[0]?.payload || {};
  return (
    <div
      className={`rounded-[12px] border px-3 py-2 text-[12px] shadow-[0_8px_24px_rgba(0,0,0,0.12)] ${
        isDark ? 'border-white/10 bg-neutral-900 text-neutral-100' : 'border-black/5 bg-white text-[#1d1d1f]'
      }`}
    >
      <p className="mb-1 max-w-xs font-medium">{point.fullName || label}</p>
      <div className="space-y-1">
        {payload.filter((entry) => entry?.name != null).map((entry) => (
          <p key={`${entry.dataKey}-${entry.name}`} className="flex items-center justify-between gap-4">
            <span className="inline-flex items-center gap-1.5 text-[#6e6e73] dark:text-neutral-400">
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: entry.color || entry.fill }} />
              {entry.name}
            </span>
            <span className="tabular-nums font-medium">{formatCompact(entry.value)}</span>
          </p>
        ))}
      </div>
    </div>
  );
}

function RankTooltip({ active, payload, isDark }) {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload || {};
  return (
    <div
      className={`rounded-[12px] border px-3 py-2 text-[12px] shadow-[0_8px_24px_rgba(0,0,0,0.12)] ${
        isDark ? 'border-white/10 bg-neutral-900 text-neutral-100' : 'border-black/5 bg-white text-[#1d1d1f]'
      }`}
    >
      <p className="mb-1 max-w-xs font-medium">{row.fullName}</p>
      <p className="flex items-center justify-between gap-4">
        <span className="text-[#6e6e73] dark:text-neutral-400">Generations</span>
        <span className="tabular-nums font-medium">{formatCompact(row.events)}</span>
      </p>
      <p className="flex items-center justify-between gap-4">
        <span className="text-[#6e6e73] dark:text-neutral-400">Topics</span>
        <span className="tabular-nums font-medium">{formatCompact(row.topics)}</span>
      </p>
    </div>
  );
}

function CategoryTick({ x, y, payload, fill }) {
  return (
    <text x={x - 6} y={y} dy={4} textAnchor="end" fill={fill} fontSize={12}>
      {shorten(payload?.value, 22)}
    </text>
  );
}

function Section({ eyebrow, title, description, action, children }) {
  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-3 border-b border-black/[0.06] pb-4 sm:flex-row sm:items-end sm:justify-between dark:border-white/[0.08]">
        <div className="min-w-0">
          {eyebrow ? <p className="admin-eyebrow">{eyebrow}</p> : null}
          <h3 className="admin-section-title mt-1">{title}</h3>
          {description ? (
            <p className="mt-1.5 max-w-2xl text-[14px] leading-6 text-[#6e6e73] dark:text-neutral-400">{description}</p>
          ) : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function KpiCard({ label, value, detail }) {
  return (
    <div className="admin-metric">
      <p className="admin-metric-label">{label}</p>
      <p className="admin-metric-value !text-[28px]">{value}</p>
      {detail ? <p className="admin-metric-detail">{detail}</p> : null}
    </div>
  );
}

function Panel({ title, description, children, className = '' }) {
  return (
    <article className={`admin-surface overflow-hidden ${className}`}>
      <div className="border-b border-black/[0.06] px-5 py-4 dark:border-white/[0.08]">
        <h4 className="text-[15px] font-semibold tracking-tight text-[#1d1d1f] dark:text-white">{title}</h4>
        {description ? <p className="mt-1 text-[12px] leading-5 text-[#6e6e73] dark:text-neutral-400">{description}</p> : null}
      </div>
      <div className="p-5">{children}</div>
    </article>
  );
}

function EmptyChart({ message = 'No topic-generator events in this range yet.' }) {
  return (
    <div className="flex h-[220px] items-center justify-center rounded-[14px] border border-dashed border-black/[0.08] px-4 text-center text-[13px] text-[#6e6e73] dark:border-white/10 dark:text-neutral-400">
      {message}
    </div>
  );
}

function RankPanel({ title, description, rows, emptyMessage }) {
  const theme = useChartTheme();
  const data = rows.slice(0, 10).map((row) => ({
    name: shorten(row.name, 22),
    fullName: row.name,
    events: row.events,
    topics: row.topics,
  }));
  const height = Math.max(220, data.length * 34);

  return (
    <Panel title={title} description={description}>
      {data.length === 0 ? (
        <EmptyChart message={emptyMessage} />
      ) : (
        <>
          <div
            className="w-full"
            style={{ height }}
            role="img"
            aria-label={rows.slice(0, 10).map((row) => `${row.name}: ${row.events} generations`).join(', ')}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} layout="vertical" margin={{ top: 4, right: 12, left: 4, bottom: 0 }}>
                <CartesianGrid stroke={theme.grid} horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fill: theme.tick, fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={156}
                  tick={<CategoryTick fill={theme.tick} />}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<RankTooltip isDark={theme.isDark} />} />
                <Bar dataKey="events" name="Generations" fill={theme.bar} radius={[0, 6, 6, 0]} maxBarSize={14} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          {rows.length > 10 ? (
            <p className="mt-3 text-[11px] text-[#86868b]">Showing the 10 largest of {rows.length}.</p>
          ) : null}
        </>
      )}
    </Panel>
  );
}

function SourcePanel({ rows, total }) {
  const theme = useChartTheme();
  const data = rows
    .filter((row) => row.events > 0)
    .map((row) => ({
      name: sourceLabel(row.source),
      fullName: sourceLabel(row.source),
      source: row.source,
      value: row.events,
      topics: row.topics,
      color: theme.isDark
        ? SOURCE_META[row.source]?.darkColor || '#a1a1a6'
        : SOURCE_META[row.source]?.color || '#86868b',
    }));

  return (
    <Panel title="Where generations come from" description="Local bank pages are free; gap fill and chat use AI.">
      {data.length === 0 ? (
        <EmptyChart />
      ) : (
        <>
          <div className="mx-auto h-[210px] w-full max-w-[260px]" role="img" aria-label={data.map((row) => `${row.name}: ${row.value}`).join(', ')}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={58}
                  outerRadius={86}
                  paddingAngle={data.length > 1 ? 2 : 0}
                  stroke={theme.surface}
                  strokeWidth={2}
                >
                  {data.map((row) => (
                    <Cell key={row.source} fill={row.color} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip isDark={theme.isDark} />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="mt-3 space-y-1">
            {data.map((row) => (
              <li key={row.source} className="flex items-center justify-between gap-3 rounded-[10px] px-2 py-1.5 text-[12px]">
                <span className="inline-flex min-w-0 items-center gap-2 text-[#1d1d1f] dark:text-neutral-200">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: row.color }} />
                  <span className="truncate">{row.name}</span>
                </span>
                <span className="shrink-0 tabular-nums text-[#6e6e73] dark:text-neutral-400">
                  {formatCompact(row.value)} · {total > 0 ? Math.round((row.value / total) * 100) : 0}%
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </Panel>
  );
}

function FocusPanel({ rows }) {
  const peak = Math.max(1, ...rows.map((row) => row.count));
  return (
    <Panel title="What students asked for" description="Typed interests and keywords from the generator form and topic chat.">
      {rows.length === 0 ? (
        <EmptyChart message="No typed interests in this range." />
      ) : (
        <ul className="space-y-1">
          {rows.map((row) => (
            <li key={row.focus} className="rounded-[10px] px-2 py-2 hover:bg-black/[0.02] dark:hover:bg-white/[0.03]">
              <div className="flex items-baseline justify-between gap-3">
                <span className="min-w-0 truncate text-[13px] font-medium text-[#1d1d1f] dark:text-white" title={row.focus}>
                  {row.focus}
                </span>
                <span className="shrink-0 text-[12px] tabular-nums text-[#6e6e73]">{row.count}</span>
              </div>
              <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/10">
                <div
                  className="h-full rounded-full bg-[#1d1d1f] dark:bg-white"
                  style={{ width: `${Math.round((row.count / peak) * 100)}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

function TopTopicsTable({ rows }) {
  const peak = Math.max(1, ...rows.map((row) => row.count));
  const visible = rows.slice(0, 25);

  return (
    <div className="admin-surface-flush">
      <div className="border-b border-black/[0.06] px-5 py-3 dark:border-white/[0.08]">
        <p className="text-[12px] text-[#6e6e73]">
          Grouped by title across every generation. The bar is relative to the most generated topic.
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="admin-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Topic</th>
              <th>Times generated</th>
              <th>Last seen</th>
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td colSpan={4} className="!py-12 text-center text-[#6e6e73]">
                  No topic titles logged yet. Titles are captured as students view generated sets.
                </td>
              </tr>
            ) : visible.map((row, index) => (
              <tr key={row.title}>
                <td>
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-black/[0.04] text-[12px] font-semibold tabular-nums text-[#1d1d1f] dark:bg-white/[0.08] dark:text-white">
                    {index + 1}
                  </span>
                </td>
                <td className="max-w-[34rem]">
                  <span className="block truncate font-medium" title={row.title}>{row.title}</span>
                </td>
                <td className="min-w-[9rem]">
                  <div className="flex items-center gap-2">
                    <div className="h-1 flex-1 overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/10">
                      <div
                        className="h-full rounded-full bg-[#1d1d1f] dark:bg-white"
                        style={{ width: `${Math.round((row.count / peak) * 100)}%` }}
                      />
                    </div>
                    <span className="w-8 text-right text-[12px] font-semibold tabular-nums">{row.count}</span>
                  </div>
                </td>
                <td className="whitespace-nowrap text-[#6e6e73]">{row.lastSeen ? new Date(row.lastSeen).toLocaleDateString() : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function RecentTable({ rows }) {
  const [sourceFilter, setSourceFilter] = useState('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (sourceFilter !== 'all' && row.source !== sourceFilter) return false;
      if (!needle) return true;
      const haystack = [
        row.university,
        row.faculty,
        row.department,
        row.focus,
        ...(row.topics || []),
        row.user?.name,
      ].filter(Boolean).join(' ').toLowerCase();
      return haystack.includes(needle);
    });
  }, [rows, sourceFilter, query]);

  return (
    <div className="admin-surface-flush">
      <div className="flex flex-col gap-3 border-b border-black/[0.06] px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/[0.08]">
        <p className="text-[12px] text-[#6e6e73]">
          {filtered.length} of {rows.length} latest generations
        </p>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search topic, school, department"
            aria-label="Search recent topic generations"
            className="h-9 w-full rounded-[10px] border border-black/[0.08] bg-white px-3 text-[12px] text-[#1d1d1f] placeholder:text-[#86868b] focus:outline-none focus:ring-0 sm:w-64 dark:border-white/10 dark:bg-neutral-900 dark:text-white"
          />
          <select
            value={sourceFilter}
            onChange={(event) => setSourceFilter(event.target.value)}
            aria-label="Filter recent generations by source"
            className="h-9 rounded-[10px] border border-black/[0.08] bg-white px-2 text-[12px] text-[#1d1d1f] focus:outline-none focus:ring-0 dark:border-white/10 dark:bg-neutral-900 dark:text-white"
          >
            <option value="all">All sources</option>
            <option value="bank">Local bank</option>
            <option value="gap">AI gap fill</option>
            <option value="ai_chat">Topic chat</option>
            <option value="ai_generate">Topic API</option>
          </select>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="admin-table">
          <thead>
            <tr>
              <th>When</th>
              <th>Where</th>
              <th>Interest / topics</th>
              <th>Source</th>
              <th>Student</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="!py-12 text-center text-[#6e6e73]">
                  {rows.length === 0
                    ? 'No generator events in this range yet.'
                    : 'Nothing matches that search or source filter.'}
                </td>
              </tr>
            ) : filtered.slice(0, 50).map((row, index) => (
              <tr key={`${row.createdAt}-${index}`}>
                <td className="whitespace-nowrap text-[#6e6e73]">{formatWhen(row.createdAt)}</td>
                <td className="max-w-[16rem]">
                  <div className="flex flex-col">
                    <span className="truncate text-[12px] font-medium text-[#1d1d1f] dark:text-white" title={row.university}>
                      {row.university || 'University not set'}
                    </span>
                    <span className="truncate text-[11px] text-[#6e6e73]" title={row.faculty}>{row.faculty || 'Faculty not set'}</span>
                    <span className="truncate text-[11px] text-[#86868b]" title={row.department}>{row.department || 'Department not set'}</span>
                  </div>
                </td>
                <td className="max-w-[24rem]">
                  <div className="flex flex-col">
                    <span className="truncate text-[12px] text-[#1d1d1f] dark:text-neutral-100" title={row.topics?.[0] || row.focus}>
                      {row.topics?.[0] || row.focus || 'No titles captured'}
                    </span>
                    <span className="mt-0.5 truncate text-[11px] text-[#86868b]">
                      {row.topicCount} {row.topicCount === 1 ? 'topic' : 'topics'}
                      {row.focus ? ` · “${row.focus}”` : ''}
                    </span>
                  </div>
                </td>
                <td>
                  <span className={`admin-chip ${row.source === 'bank' ? 'admin-chip-accent' : ''}`}>
                    {sourceLabel(row.source)}
                  </span>
                </td>
                <td className="max-w-[12rem]">
                  {row.anonymous ? (
                    <span className="text-[12px] text-[#86868b]">Anonymous</span>
                  ) : (
                    <div className="flex flex-col">
                      <span className="truncate text-[12px] font-medium text-[#1d1d1f] dark:text-white">{row.user?.name || 'Signed-in user'}</span>
                      {row.user?.email ? (
                        <span className="truncate text-[11px] text-[#6e6e73]">{row.user.email}</span>
                      ) : null}
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function TopUsersTable({ rows }) {
  return (
    <div className="admin-surface-flush">
      <div className="overflow-x-auto">
        <table className="admin-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Student</th>
              <th>University / Faculty / Dept</th>
              <th>Generations</th>
              <th>Topics</th>
              <th>Last active</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="!py-12 text-center text-[#6e6e73]">
                  No signed-in generator usage in this range.
                </td>
              </tr>
            ) : rows.map((row, index) => (
              <tr key={String(row.userId)}>
                <td>
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-black/[0.04] text-[12px] font-semibold tabular-nums text-[#1d1d1f] dark:bg-white/[0.08] dark:text-white">
                    {index + 1}
                  </span>
                </td>
                <td>
                  <div className="flex flex-col">
                    <span className="font-medium">{row.name}</span>
                    <span className="text-[12px] text-[#6e6e73]">{row.email}</span>
                  </div>
                </td>
                <td className="max-w-[18rem]">
                  <div className="flex flex-col text-[11px]">
                    <span className="truncate font-medium text-[#1d1d1f] dark:text-neutral-100">{row.university || 'University not set'}</span>
                    <span className="truncate text-[#6e6e73]">{row.faculty || 'Faculty not set'}</span>
                    <span className="truncate text-[#86868b]">{row.department || 'Department not set'}</span>
                  </div>
                </td>
                <td className="tabular-nums font-semibold">{formatCompact(row.events)}</td>
                <td className="tabular-nums text-[#6e6e73]">{formatCompact(row.topics)}</td>
                <td className="whitespace-nowrap text-[#6e6e73]">{formatWhen(row.lastEventAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function AdminTopicGeneratorStats({ stats }) {
  const theme = useChartTheme();
  const totals = stats?.totals || {};
  const bySource = stats?.bySource || [];
  const byDay = stats?.byDay || [];
  const byDepartment = stats?.byDepartment || [];
  const byFaculty = stats?.byFaculty || [];
  const byUniversity = stats?.byUniversity || [];
  const topTopics = stats?.topTopics || [];
  const topFocus = stats?.topFocus || [];
  const topUsers = stats?.topUsers || [];
  const recent = stats?.recent || [];

  const daily = useMemo(
    () => byDay.map((day) => ({
      ...day,
      label: formatDayLabel(day.day),
      fullName: day.day,
    })),
    [byDay]
  );
  const dailyEmpty = daily.every((day) => !day.events && !day.topics);

  if (!stats) {
    return <EmptyChart message="Topic generator stats have not loaded yet." />;
  }

  return (
    <div className="space-y-10">
      <Section
        eyebrow="Snapshot"
        title="Generator activity"
        description="One event is one local-bank serve, AI gap fill, or topic-chat turn. Titles are captured when available, including the local bank."
      >
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <KpiCard
            label="Generations"
            value={formatCompact(totals.events)}
            detail={`${formatCompact(totals.signedInEvents)} signed in · ${formatCompact(totals.anonymousEvents)} anonymous`}
          />
          <KpiCard
            label="Topics generated"
            value={formatCompact(totals.topics)}
            detail={`${formatCompact(totals.bankEvents)} bank · ${formatCompact(totals.gapEvents)} AI gap`}
          />
          <KpiCard
            label="Unique users"
            value={formatCompact(totals.uniqueUsers)}
            detail={`${formatCompact(totals.chatEvents)} chat turns · ${formatCompact(totals.apiEvents)} API calls`}
          />
          <KpiCard
            label="Browser sessions"
            value={formatCompact(totals.uniqueVisitors)}
            detail="Distinct anonymous and signed-in browsers"
          />
        </dl>
      </Section>

      <Section
        eyebrow="Trend"
        title="Generations over time"
        description={`Daily volume from ${stats.window?.from || '—'} to ${stats.window?.to || '—'} (${stats.timezone}).`}
      >
        <Panel title="Daily generations and topics" description="Hover a day for exact counts.">
          {dailyEmpty ? (
            <EmptyChart />
          ) : (
            <div className="h-[280px]" role="img" aria-label="Daily topic generations">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={daily} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
                  <CartesianGrid stroke={theme.grid} vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: theme.tick, fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    minTickGap={24}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: theme.tick, fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    width={36}
                    domain={[0, (max) => Math.max(1, Math.ceil(max))]}
                  />
                  <Tooltip content={<ChartTooltip isDark={theme.isDark} />} />
                  <Bar dataKey="events" name="Generations" fill={theme.bar} radius={[4, 4, 0, 0]} maxBarSize={26} />
                  <Bar dataKey="topics" name="Topics" fill={ACCENT_COLOR} radius={[4, 4, 0, 0]} maxBarSize={26} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
          <div className="mt-4 flex flex-wrap gap-5 text-[12px] text-[#6e6e73] dark:text-neutral-400">
            <span className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: theme.bar }} />
              Generations
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: ACCENT_COLOR }} />
              Topics generated
            </span>
          </div>
        </Panel>
      </Section>

      <Section
        eyebrow="Who"
        title="Where students generate from"
        description="Grouped by the university, faculty and department sent with each generation. Signup placeholders are left out."
      >
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <RankPanel
            title="By university"
            description="Top campuses by generations."
            rows={byUniversity}
            emptyMessage="No university context captured yet."
          />
          <RankPanel
            title="By faculty"
            description="Top faculties by generations."
            rows={byFaculty}
            emptyMessage="No faculty context captured yet."
          />
          <RankPanel
            title="By department"
            description="Top departments by generations."
            rows={byDepartment}
            emptyMessage="No department context captured yet."
          />
        </div>
      </Section>

      <Section
        eyebrow="Source"
        title="Bank, gap fill, and chat"
        description="Free local-bank serves are separated from AI paths so you can see where spend follows demand."
      >
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <SourcePanel rows={bySource} total={totals.events || 0} />
          <FocusPanel rows={topFocus} />
        </div>
      </Section>

      <Section
        eyebrow="Topics"
        title="Most generated topics"
        description="The titles students actually saw, ranked across every generator path."
      >
        <TopTopicsTable rows={topTopics} />
      </Section>

      <Section
        eyebrow="People"
        title="Students who generate the most"
        description="Signed-in accounts only. The table below includes anonymous browsers."
      >
        <TopUsersTable rows={topUsers} />
      </Section>

      <Section
        eyebrow="Log"
        title="Recent generations"
        description="Newest first, with the academic context, typed interest, and source."
      >
        <RecentTable rows={recent} />
      </Section>
    </div>
  );
}
