import { useMemo } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useTheme } from '../../context/ThemeContext';

const PROVIDER_COLORS = {
  gemini: '#424245',
  deepseek: '#8e8e93',
  cache: '#059669',
};

const formatCompact = (value) => {
  const number = Number(value) || 0;
  if (Math.abs(number) >= 1_000_000) return `${(number / 1_000_000).toFixed(1)}M`;
  if (Math.abs(number) >= 1_000) return `${(number / 1_000).toFixed(1)}k`;
  return String(number);
};

const formatUsd = (value) => {
  const number = Number(value) || 0;
  if (number === 0) return '$0';
  if (number < 0.01) return `$${number.toFixed(6)}`;
  return `$${number.toFixed(4)}`;
};

const formatDayLabel = (day) => {
  if (!day) return '';
  const date = new Date(`${day}T12:00:00`);
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};

const TASK_LABELS = {
  TOPIC_BANK: 'Local topic bank',
  TOPIC_GAP: 'AI gap fill',
  TOPIC_GENERATION: 'AI topic generation',
  TOPIC_GENERATION_CHAT: 'AI topic chat',
};

const taskLabel = (taskType) => {
  if (!taskType || taskType === 'unspecified') return 'Unspecified';
  if (TASK_LABELS[taskType]) return TASK_LABELS[taskType];
  return String(taskType)
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

function useChartTheme() {
  const { isDark } = useTheme();
  return {
    isDark,
    grid: isDark ? '#2a2a2a' : '#ececef',
    tick: isDark ? '#a1a1a6' : '#6e6e73',
  };
}

function ChartTooltip({ active, payload, label, isDark }) {
  if (!active || !payload?.length) return null;
  const point = payload[0]?.payload || {};
  const title = point.fullName || point.name || label;

  return (
    <div
      className={`rounded-[12px] border px-3 py-2 text-[12px] shadow-[0_8px_24px_rgba(0,0,0,0.12)] ${
        isDark ? 'border-white/10 bg-neutral-900 text-neutral-100' : 'border-black/5 bg-white text-[#1d1d1f]'
      }`}
    >
      {title ? <p className="mb-1 max-w-xs font-medium">{title}</p> : null}
      <div className="space-y-1">
        {payload
          .filter((entry) => entry?.name != null && entry.value != null)
          .map((entry) => (
            <p key={`${entry.dataKey}-${entry.name}`} className="flex items-center justify-between gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ background: entry.color || entry.fill || PROVIDER_COLORS.gemini }}
                />
                {entry.name}
              </span>
              <span className="tabular-nums">{formatCompact(entry.value)}</span>
            </p>
          ))}
      </div>
    </div>
  );
}

function Section({ eyebrow, title, description, children }) {
  return (
    <section className="space-y-5">
      <div className="border-b border-black/[0.06] pb-4 dark:border-white/[0.08]">
        {eyebrow ? <p className="admin-eyebrow">{eyebrow}</p> : null}
        <h3 className="admin-section-title mt-1">{title}</h3>
        {description ? <p className="mt-1.5 max-w-2xl text-[14px] leading-6 text-[#6e6e73] dark:text-neutral-400">{description}</p> : null}
      </div>
      {children}
    </section>
  );
}

function KpiCard({
  label,
  value,
  detail,
  footer = null,
}) {
  return (
    <article className="admin-metric">
      <p className="admin-metric-label">{label}</p>
      <p className="admin-metric-value">{value}</p>
      {detail ? <p className="admin-metric-detail">{detail}</p> : null}
      {footer ? <div className="mt-4">{footer}</div> : null}
    </article>
  );
}

function Panel({
  title,
  description,
  children,
  className = '',
}) {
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

function EmptyChart({ message = 'No AI usage logged in this range.' }) {
  return (
    <div className="flex h-[220px] items-center justify-center rounded-[14px] border border-dashed border-black/[0.08] px-4 text-center text-[13px] text-[#6e6e73] dark:border-white/10 dark:text-neutral-400">
      {message}
    </div>
  );
}

function ProgressTrack({ value }) {
  const width = Math.max(0, Math.min(100, Number(value) || 0));
  return (
    <div className="h-1 overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/10">
      <div className="h-full rounded-full bg-[#1d1d1f] transition-all dark:bg-white" style={{ width: `${width}%` }} />
    </div>
  );
}

export function AdminUsageCharts({ usage }) {
  const theme = useChartTheme();

  const totals = usage?.totals || {};
  const byProvider = totals.byProvider || {};
  const deepseekQuota = usage?.deepseekQuota || {};
  const cacheHitRate = usage?.cacheHitRate || {};
  const deepseekSpend = usage?.deepseekSpend || {};
  const byUser = usage?.byUser || [];
  const byTaskType = usage?.byTaskType || [];
  const topicGenerator = usage?.topicGenerator || null;

  const dailySeries = useMemo(
    () =>
      (usage?.byDay || []).map((day) => {
        const gemini = day.byProvider?.gemini || {};
        const deepseek = day.byProvider?.deepseek || {};
        const cache = day.byProvider?.cache || {};
        return {
          day: day.day,
          label: formatDayLabel(day.day),
          tokens:
            (gemini.inputTokens || 0)
            + (gemini.outputTokens || 0)
            + (deepseek.inputTokens || 0)
            + (deepseek.outputTokens || 0)
            + (cache.inputTokens || 0)
            + (cache.outputTokens || 0),
          requests:
            (gemini.requests || 0) + (deepseek.requests || 0) + (cache.requests || 0),
          deepseekSpendUsd: day.deepseekSpendUsd || 0,
        };
      }),
    [usage]
  );

  const providerRows = useMemo(
    () =>
      ['gemini', 'deepseek', 'cache'].map((provider) => {
        const row = byProvider[provider] || {};
        return {
          name: provider === 'cache' ? 'Outline cache' : provider[0].toUpperCase() + provider.slice(1),
          provider,
          requests: row.requests || 0,
          totalTokens: (row.inputTokens || 0) + (row.outputTokens || 0),
          inputTokens: row.inputTokens || 0,
          outputTokens: row.outputTokens || 0,
          cachedTokens: row.cachedTokens || 0,
        };
      }),
    [byProvider]
  );

  const providerTokenTotal = useMemo(
    () => providerRows.reduce((sum, row) => sum + row.totalTokens, 0),
    [providerRows]
  );

  const taskRows = useMemo(
    () =>
      byTaskType.map((row) => ({
        ...row,
        name: taskLabel(row.taskType),
        fullName: taskLabel(row.taskType),
        value: row.totalTokens || 0,
      })),
    [byTaskType]
  );

  const topUserChart = useMemo(
    () =>
      byUser.slice(0, 8).map((row) => ({
        name: (row.name || 'User').split(' ')[0],
        fullName: row.name || row.email || 'User',
        value: row.totalTokens || 0,
      })),
    [byUser]
  );

  const topicCompareSeries = useMemo(
    () =>
      (topicGenerator?.byDay || []).map((day) => ({
        day: day.day,
        label: formatDayLabel(day.day),
        bankServings: day.bankServings || 0,
        aiRequests: day.aiRequests || 0,
        aiTokens: day.aiTokens || 0,
      })),
    [topicGenerator]
  );

  const topicAiTaskRows = useMemo(
    () =>
      (topicGenerator?.ai?.byTaskType || []).map((row) => ({
        ...row,
        name: taskLabel(row.taskType),
        fullName: taskLabel(row.taskType),
        value: row.totalTokens || row.requests || 0,
      })),
    [topicGenerator]
  );

  const quotaUsed = Number(deepseekQuota.used) || 0;
  const quotaLimit = Number(deepseekQuota.limit) || 0;
  const quotaPercent = quotaLimit > 0 ? Math.min(100, Math.round((quotaUsed / quotaLimit) * 100)) : 0;
  const cachePercent = Number(cacheHitRate.percent || 0);

  if (!usage) {
    return <EmptyChart message="Usage stats have not loaded yet." />;
  }

  return (
    <div className="space-y-10">
      <Section
        eyebrow="Snapshot"
        title="At a glance"
        description="Primary spend and volume for the selected window."
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <KpiCard
            label="Total tokens"
            value={formatCompact(totals.totalTokens)}
            detail={`${formatCompact(totals.inputTokens)} input · ${formatCompact(totals.outputTokens)} output`}
            footer={(
              <div className="grid grid-cols-2 gap-2 text-[12px]">
                <div className="rounded-[12px] bg-black/[0.03] px-3 py-2 dark:bg-white/[0.05]">
                  <p className="text-[#6e6e73] dark:text-neutral-400">Input</p>
                  <p className="mt-0.5 font-semibold tabular-nums text-[#1d1d1f] dark:text-white">{formatCompact(totals.inputTokens)}</p>
                </div>
                <div className="rounded-[12px] bg-black/[0.03] px-3 py-2 dark:bg-white/[0.05]">
                  <p className="text-[#6e6e73] dark:text-neutral-400">Output</p>
                  <p className="mt-0.5 font-semibold tabular-nums text-[#1d1d1f] dark:text-white">{formatCompact(totals.outputTokens)}</p>
                </div>
              </div>
            )}
          />
          <KpiCard
            label="AI requests"
            value={formatCompact(totals.requests)}
            detail={`${totals.activeUsers || 0} active users in this window`}
          />
          <KpiCard
            label="DeepSeek spend"
            value={formatUsd(deepseekSpend.windowUsd)}
            detail={`Today ${formatUsd(deepseekSpend.todayUsd)} · estimated USD`}
          />
        </div>
      </Section>

      <Section
        eyebrow="Efficiency"
        title="Cache and quota"
        description="How much work is reused versus billed, and how close DeepSeek is to the daily ceiling."
      >
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
          <KpiCard
            label="Cache hit rate"
            value={`${cachePercent.toFixed(1)}%`}
            detail={`${cacheHitRate.cacheLogHits || 0} cache hits of ${cacheHitRate.totalRequests || 0} requests`}
            footer={<ProgressTrack value={cachePercent} />}
          />
          <KpiCard
            label="DeepSeek daily quota"
            value={`${quotaUsed}/${quotaLimit || '—'}`}
            detail={
              quotaLimit
                ? `${quotaPercent}% used · ${deepseekQuota.remaining || 0} remaining today`
                : 'Quota not configured'
            }
            footer={<ProgressTrack value={quotaPercent} />}
          />
          <KpiCard
            label="Heaviest user"
            value={byUser[0]?.name?.split(' ')[0] || '—'}
            detail={
              byUser[0]
                ? `${formatCompact(byUser[0].totalTokens)} tokens · ${byUser[0].requests} requests`
                : 'No attributed usage yet'
            }
            footer={
              byUser[0]?.email ? (
                <p className="truncate text-[12px] text-[#6e6e73] dark:text-neutral-400">{byUser[0].email}</p>
              ) : null
            }
          />
        </div>
      </Section>

      <Section
        eyebrow="Topic generator"
        title="Local bank vs AI"
        description="Local bank serves cost 0 tokens. AI covers gap fill, topic generation, and topic chat."
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <KpiCard
            label="Local topic bank"
            value={formatCompact(topicGenerator?.bank?.servings || 0)}
            detail={`${formatCompact(topicGenerator?.bank?.topicsReturned || 0)} topics returned · 0 AI tokens`}
            footer={(
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[12px] text-[#6e6e73] dark:text-neutral-400">
                  <span>Share of topic events</span>
                  <span className="font-semibold tabular-nums text-[#1d1d1f] dark:text-white">
                    {(topicGenerator?.comparison?.bankSharePercent || 0).toFixed(1)}%
                  </span>
                </div>
                <ProgressTrack value={topicGenerator?.comparison?.bankSharePercent || 0} />
              </div>
            )}
          />
          <KpiCard
            label="AI topic generator"
            value={formatCompact(topicGenerator?.ai?.requests || 0)}
            detail={`${formatCompact(topicGenerator?.ai?.totalTokens || 0)} tokens · gap / generate / chat`}
            footer={(
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[12px] text-[#6e6e73] dark:text-neutral-400">
                  <span>Share of topic events</span>
                  <span className="font-semibold tabular-nums text-[#1d1d1f] dark:text-white">
                    {(topicGenerator?.comparison?.aiSharePercent || 0).toFixed(1)}%
                  </span>
                </div>
                <ProgressTrack value={topicGenerator?.comparison?.aiSharePercent || 0} />
              </div>
            )}
          />
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-2">
          <Panel
            title="Daily comparison"
            description="Bank servings versus AI topic requests each day."
          >
            {topicCompareSeries.every((point) => point.bankServings === 0 && point.aiRequests === 0) ? (
              <EmptyChart message="No topic-generator activity in this range yet. Browse generated topics to start bank telemetry." />
            ) : (
              <div className="h-[260px]" role="img" aria-label="Local bank versus AI topic requests">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={topicCompareSeries} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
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
                    <Bar dataKey="bankServings" name="Local bank" fill="#059669" radius={[4, 4, 0, 0]} maxBarSize={28} />
                    <Bar dataKey="aiRequests" name="AI topic" fill="#1d1d1f" radius={[4, 4, 0, 0]} maxBarSize={28} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
            <div className="mt-4 flex flex-wrap gap-5 text-[12px] text-[#6e6e73] dark:text-neutral-400">
              <span className="inline-flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Local bank servings
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#1d1d1f] dark:bg-white" />
                AI topic requests
              </span>
            </div>
          </Panel>

          <Panel
            title="AI topic tokens by path"
            description="Where AI topic spend goes: gap fill, generation API, or topic chat."
          >
            {topicAiTaskRows.length === 0 ? (
              <EmptyChart message="No AI topic-generator calls in this range." />
            ) : (
              <>
                <div className="mb-4 grid grid-cols-2 gap-2 text-[12px]">
                  <div className="rounded-[12px] bg-black/[0.03] px-3 py-2 dark:bg-white/[0.05]">
                    <p className="text-[#6e6e73] dark:text-neutral-400">AI tokens</p>
                    <p className="mt-0.5 text-lg font-semibold tabular-nums text-[#1d1d1f] dark:text-white">
                      {formatCompact(topicGenerator?.ai?.totalTokens || 0)}
                    </p>
                  </div>
                  <div className="rounded-[12px] bg-black/[0.03] px-3 py-2 dark:bg-white/[0.05]">
                    <p className="text-[#6e6e73] dark:text-neutral-400">AI requests</p>
                    <p className="mt-0.5 text-lg font-semibold tabular-nums text-[#1d1d1f] dark:text-white">
                      {formatCompact(topicGenerator?.ai?.requests || 0)}
                    </p>
                  </div>
                </div>
                <ul className="space-y-1">
                  {topicAiTaskRows.map((row) => (
                    <li
                      key={row.taskType}
                      className="flex items-center justify-between gap-3 rounded-[12px] px-3 py-2.5 text-[13px] hover:bg-black/[0.02] dark:hover:bg-white/[0.03]"
                    >
                      <span className="font-medium text-[#1d1d1f] dark:text-neutral-100">{row.name}</span>
                      <span className="tabular-nums text-[#6e6e73] dark:text-neutral-400">
                        {formatCompact(row.totalTokens)} tok · {row.requests} req
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </Panel>
        </div>
      </Section>

      <Section
        eyebrow="Trend"
        title="Tokens over time"
        description={`Daily token use from ${usage.window?.from || '—'} to ${usage.window?.to || '—'} (${usage.timezone}).`}
      >
        <Panel
          title="Daily token volume"
          description="One line for the selected window. Hover a day for exact counts."
        >
          {dailySeries.every((point) => point.tokens === 0) ? (
            <EmptyChart />
          ) : (
            <div className="h-[280px]" role="img" aria-label="Daily token usage">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dailySeries} margin={{ top: 16, right: 8, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="usageTokenFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={PROVIDER_COLORS.gemini} stopOpacity={0.14} />
                      <stop offset="100%" stopColor={PROVIDER_COLORS.gemini} stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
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
                    width={44}
                    tickFormatter={formatCompact}
                    domain={[0, (max) => Math.max(1, Math.ceil(max))]}
                  />
                  <Tooltip content={<ChartTooltip isDark={theme.isDark} />} />
                  <Area
                    type="linear"
                    dataKey="tokens"
                    name="Tokens"
                    stroke={PROVIDER_COLORS.gemini}
                    fill="url(#usageTokenFill)"
                    strokeWidth={2.5}
                    dot={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </Panel>
      </Section>

      <Section
        eyebrow="Breakdown"
        title="Where tokens go"
        description="Provider mix versus product task types."
      >
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <Panel title="By provider" description="Gemini, DeepSeek fallback, and outline-cache hits.">
            {providerRows.every((row) => row.totalTokens === 0 && row.requests === 0) ? (
              <EmptyChart />
            ) : (
              <>
                <div className="mb-4 flex h-1.5 overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/10">
                  {providerRows.map((row) => {
                    const share = providerTokenTotal > 0 ? (row.totalTokens / providerTokenTotal) * 100 : 0;
                    if (share <= 0) return null;
                    return (
                      <div
                        key={row.provider}
                        title={`${row.name}: ${share.toFixed(1)}%`}
                        style={{ width: `${share}%`, background: PROVIDER_COLORS[row.provider] }}
                      />
                    );
                  })}
                </div>
                <div className="h-[220px]" role="img" aria-label="Tokens by provider">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={providerRows} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
                      <CartesianGrid stroke={theme.grid} vertical={false} />
                      <XAxis dataKey="name" tick={{ fill: theme.tick, fontSize: 12 }} axisLine={false} tickLine={false} />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fill: theme.tick, fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                        width={44}
                        tickFormatter={formatCompact}
                      />
                      <Tooltip content={<ChartTooltip isDark={theme.isDark} />} />
                      <Bar dataKey="totalTokens" name="Tokens" radius={[4, 4, 0, 0]} maxBarSize={48}>
                        {providerRows.map((row) => (
                          <Cell key={row.provider} fill={PROVIDER_COLORS[row.provider]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <ul className="mt-4 space-y-1">
                  {providerRows.map((row) => {
                    const share = providerTokenTotal > 0 ? (row.totalTokens / providerTokenTotal) * 100 : 0;
                    return (
                      <li
                        key={row.provider}
                        className="flex items-center justify-between gap-3 rounded-[12px] px-3 py-2.5 text-[13px] hover:bg-black/[0.02] dark:hover:bg-white/[0.03]"
                      >
                        <span className="inline-flex items-center gap-2 font-medium text-[#1d1d1f] dark:text-neutral-100">
                          <span className="h-1.5 w-1.5 rounded-full" style={{ background: PROVIDER_COLORS[row.provider] }} />
                          {row.name}
                        </span>
                        <span className="tabular-nums text-[#6e6e73] dark:text-neutral-400">
                          {formatCompact(row.totalTokens)} · {share.toFixed(0)}% · {row.requests} req
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </Panel>

          <Panel title="By task" description="Where requests are spent inside the product.">
            {taskRows.length === 0 ? (
              <EmptyChart />
            ) : (
              <div className="w-full" style={{ height: Math.max(260, taskRows.length * 38) }} role="img" aria-label="Tokens by task">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={taskRows} layout="vertical" margin={{ top: 4, right: 12, left: 4, bottom: 0 }}>
                    <CartesianGrid stroke={theme.grid} horizontal={false} />
                    <XAxis
                      type="number"
                      allowDecimals={false}
                      tick={{ fill: theme.tick, fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={formatCompact}
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={120}
                      tick={{ fill: theme.tick, fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip content={<ChartTooltip isDark={theme.isDark} />} />
                    <Bar dataKey="value" name="Tokens" fill="#1d1d1f" radius={[0, 4, 4, 0]} maxBarSize={14} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </Panel>
        </div>
      </Section>

      <Section
        eyebrow="Users"
        title="Highest usage"
        description="Ranked by total input + output tokens. Cache hits still count as requests."
      >
        <Panel title="Top consumers" description="First names on the chart; full details are in the table below.">
          {topUserChart.length === 0 ? (
            <EmptyChart message="No user-attributed AI requests in this range." />
          ) : (
            <div className="w-full" style={{ height: Math.max(240, topUserChart.length * 38) }} role="img" aria-label="Highest usage by user">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topUserChart} layout="vertical" margin={{ top: 4, right: 12, left: 4, bottom: 0 }}>
                  <CartesianGrid stroke={theme.grid} horizontal={false} />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tick={{ fill: theme.tick, fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={formatCompact}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={88}
                    tick={{ fill: theme.tick, fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<ChartTooltip isDark={theme.isDark} />} />
                  <Bar dataKey="value" name="Tokens" fill={PROVIDER_COLORS.cache} radius={[0, 4, 4, 0]} maxBarSize={14} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Panel>
      </Section>
    </div>
  );
}

export { formatCompact, formatUsd };
