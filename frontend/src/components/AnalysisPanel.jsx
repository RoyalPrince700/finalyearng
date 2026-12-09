import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { analysisAPI } from '../api/api';

const NUMBER = new Intl.NumberFormat('en-NG');

const TEST_OPTIONS = [
  { value: 'chi_square', label: 'Chi-square test of independence' },
  { value: 'pearson', label: 'Pearson correlation' },
  { value: 't_test', label: 'Independent-samples t-test' },
  { value: 'anova', label: 'One-way ANOVA' },
  { value: 'regression', label: 'Simple linear regression' },
  { value: 'multiple_regression', label: 'Multiple linear regression' },
];

const TEST_HINTS = {
  chi_square: 'Compare two categories, for example gender and school type.',
  pearson: 'Test whether two measured scores move together.',
  t_test: 'Compare the mean score of exactly two groups.',
  anova: 'Compare the mean score of three or more groups, then Tukey shows which differ.',
  regression: 'Test whether one score predicts another.',
  multiple_regression: 'Test whether several scores jointly explain an outcome.',
};

const isNumeric = (variable) => variable?.kind === 'likert' || variable?.kind === 'numeric';

const showP = (value) => {
  if (value == null || Number.isNaN(Number(value))) return '—';
  if (Number(value) < 0.001) return '< 0.001';
  return Number(value).toFixed(3);
};

const StatCard = ({ label, value, hint }) => (
  <div className="rounded-2xl border border-neutral-200 bg-white p-3 dark:border-neutral-800 dark:bg-neutral-950">
    <p className="text-[11px] uppercase tracking-wide text-neutral-500">{label}</p>
    <p className="mt-1 text-xl font-semibold text-neutral-900 dark:text-neutral-100">{value}</p>
    {hint && <p className="mt-1 text-[11px] text-neutral-500">{hint}</p>}
  </div>
);

const DecisionPill = ({ significant }) => {
  if (significant == null) return <span className="text-xs text-neutral-400">—</span>;
  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium ${
        significant
          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
          : 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300'
      }`}
    >
      {significant ? 'Significant' : 'Not significant'}
    </span>
  );
};

const AnalysisPanel = ({ target = 'survey', targetId, hypotheses = [], onSaved }) => {
  const [report, setReport] = useState(null);
  const [config, setConfig] = useState([]);
  const [tab, setTab] = useState('summary');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  // `hypotheses` is kept in a ref so a fresh array literal on every render
  // cannot restart the load effect.
  const hypothesesRef = useRef(hypotheses);
  useEffect(() => {
    hypothesesRef.current = hypotheses;
  }, [hypotheses]);

  const numericVariables = useMemo(
    () => (report?.variables || []).filter(isNumeric),
    [report]
  );
  const categoricalVariables = useMemo(
    () => (report?.variables || []).filter((variable) => variable.kind === 'categorical'),
    [report]
  );

  const defaultConfigFor = useCallback((loaded, chapterHypotheses) => {
    if ((loaded?.hypothesisTests || []).length) return loaded.hypothesisTests;
    const numeric = (loaded?.variables || []).filter(isNumeric);
    const categorical = (loaded?.variables || []).filter((variable) => variable.kind === 'categorical');
    const seeds = (chapterHypotheses || []).length
      ? chapterHypotheses
      : [''];

    return seeds.map((hypothesis, index) => ({
      hypothesisIndex: index,
      hypothesis: typeof hypothesis === 'string' ? hypothesis : hypothesis?.text || '',
      test: numeric.length >= 2 ? 'pearson' : 'chi_square',
      first: numeric[0]?.key || categorical[0]?.key || '',
      second: numeric[1]?.key || categorical[1]?.key || '',
      group: categorical[0]?.key || '',
      value: numeric[0]?.key || '',
      predictors: numeric.slice(1, 3).map((variable) => variable.key),
    }));
  }, []);

  const load = useCallback(async () => {
    if (!targetId) return;
    setLoading(true);
    setError('');
    try {
      const response = target === 'dataset'
        ? await analysisAPI.analyzeDataset(targetId)
        : await analysisAPI.analyzeSurvey(targetId);
      const data = response.data?.data || null;
      setReport(data);
      const seeded = (hypothesesRef.current || []).length
        ? hypothesesRef.current
        : data?.chapterHypotheses;
      setConfig(defaultConfigFor(data, seeded));
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not load the analysis');
    } finally {
      setLoading(false);
    }
  }, [target, targetId, defaultConfigFor]);

  useEffect(() => {
    load();
  }, [load]);

  const updateRow = (index, patch) => {
    setConfig((current) => current.map((row, rowIndex) => (
      rowIndex === index ? { ...row, ...patch } : row
    )));
    setNotice('');
  };

  const addRow = () => setConfig((current) => [
    ...current,
    {
      hypothesisIndex: current.length,
      hypothesis: '',
      test: numericVariables.length >= 2 ? 'pearson' : 'chi_square',
      first: numericVariables[0]?.key || categoricalVariables[0]?.key || '',
      second: numericVariables[1]?.key || categoricalVariables[1]?.key || '',
      group: categoricalVariables[0]?.key || '',
      value: numericVariables[0]?.key || '',
      predictors: numericVariables.slice(1, 3).map((variable) => variable.key),
    },
  ]);

  const removeRow = (index) => {
    setConfig((current) => current.filter((_, rowIndex) => rowIndex !== index));
    setNotice('');
  };

  const saveAndRun = async () => {
    if (busy) return;
    setBusy('save');
    setError('');
    setNotice('');
    try {
      const cleaned = config.map((row) => ({
        hypothesisIndex: row.hypothesisIndex,
        hypothesis: row.hypothesis,
        test: row.test,
        first: row.first,
        second: row.second,
        group: row.group,
        value: row.value,
        predictors: row.predictors || [],
      }));
      const response = target === 'dataset'
        ? await analysisAPI.saveDatasetTests(targetId, cleaned)
        : await analysisAPI.saveSurveyTests(targetId, cleaned);
      const data = response.data?.data || null;
      setReport(data);
      setNotice('Analysis updated with the real responses.');
      onSaved?.(data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not run the tests');
    } finally {
      setBusy('');
    }
  };

  const copySummary = async () => {
    if (!report?.prompt) return;
    try {
      await navigator.clipboard.writeText(report.prompt);
      setNotice('Analysis summary copied. Paste it into Chapter 4 if you need to.');
    } catch {
      setError('Could not copy automatically. Select the summary below instead.');
    }
  };

  if (loading) {
    return (
      <div className="card">
        <p className="text-sm text-neutral-600 dark:text-neutral-400">Analysing responses…</p>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="card space-y-2">
        {error && <div className="alert alert-error">{error}</div>}
        <button type="button" className="btn btn-secondary btn-sm w-fit" onClick={load}>Retry</button>
      </div>
    );
  }

  const chartData = (report.sections || []).map((section) => ({
    name: section.title || `Section ${section.section}`,
    mean: section.mean || 0,
    criterion: section.criterion || 0,
  }));

  const reliabilitySections = (report.sections || []).filter((section) => section.alpha);

  return (
    <div className="space-y-4">
      {error && <div className="alert alert-error">{error}</div>}
      {notice && (
        <div className="rounded-2xl border border-accent-200 bg-accent-50 px-3 py-2 text-sm text-accent-900 dark:border-accent-900/40 dark:bg-accent-950/30 dark:text-accent-100">
          {notice}
        </div>
      )}

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <StatCard label="Responses" value={NUMBER.format(report.n || 0)} hint="used in the analysis" />
        <StatCard label="Research questions" value={report.sections?.length || 0} hint="sections with items" />
        <StatCard
          label="Reliable scales"
          value={`${reliabilitySections.filter((section) => section.alpha.meetsThreshold).length}/${reliabilitySections.length}`}
          hint="alpha of 0.70 or more"
        />
        <StatCard
          label="Hypotheses tested"
          value={(report.results || []).filter((result) => !result.error).length}
          hint={`of ${(report.results || []).length}`}
        />
      </div>

      {report.n === 0 && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-100">
          No responses yet. Share the questionnaire link, or import data you collected elsewhere.
        </div>
      )}

      <div className="flex flex-wrap gap-1 border-b border-neutral-200 dark:border-neutral-800">
        {[
          ['summary', 'Summary'],
          ['questions', 'Research questions'],
          ['tests', 'Hypothesis tests'],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`rounded-t-lg px-3 py-2 text-sm font-medium transition-colors ${
              tab === key
                ? 'border-b-2 border-primary-600 text-primary-700 dark:text-primary-300'
                : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'summary' && (
        <div className="space-y-4">
          {chartData.length > 0 && (
            <div className="rounded-2xl border border-neutral-200 p-3 dark:border-neutral-800">
              <p className="mb-2 text-sm font-medium text-neutral-800 dark:text-neutral-200">Section mean against criterion</p>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} />
                    <YAxis domain={[0, 5]} width={28} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <ReferenceLine y={chartData[0]?.criterion || 3} stroke="#b45309" strokeDasharray="4 4" />
                    <Bar dataKey="mean" radius={[6, 6, 0, 0]}>
                      {chartData.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={entry.mean >= entry.criterion ? '#0f766e' : '#b91c1c'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <p className="mt-1 text-[11px] text-neutral-500">
                The dashed line is each section's criterion mean. Green is a mean at or above it.
              </p>
            </div>
          )}

          {(report.demographics || []).filter((item) => item.table?.length).map((demographic) => (
            <div key={demographic.key} className="rounded-2xl border border-neutral-200 p-3 dark:border-neutral-800">
              <p className="mb-2 text-sm font-medium text-neutral-800 dark:text-neutral-200">{demographic.label}</p>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="text-neutral-500">
                    <tr>
                      <th className="py-1 pr-3 font-medium">Response</th>
                      <th className="py-1 pr-3 text-right font-medium">Frequency</th>
                      <th className="py-1 text-right font-medium">Percent</th>
                    </tr>
                  </thead>
                  <tbody>
                    {demographic.table.map((row) => (
                      <tr key={row.label} className="border-t border-neutral-100 dark:border-neutral-800">
                        <td className="py-1 pr-3 text-neutral-700 dark:text-neutral-200">{row.label}</td>
                        <td className="py-1 pr-3 text-right tabular-nums">{row.count}</td>
                        <td className="py-1 text-right tabular-nums">{row.percent}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}

          {reliabilitySections.length > 0 && (
            <div className="rounded-2xl border border-neutral-200 p-3 dark:border-neutral-800">
              <p className="mb-2 text-sm font-medium text-neutral-800 dark:text-neutral-200">Reliability (Cronbach's alpha)</p>
              <ul className="space-y-1 text-xs text-neutral-700 dark:text-neutral-200">
                {reliabilitySections.map((section) => (
                  <li key={section.title || section.section} className="flex items-center justify-between gap-2">
                    <span>{section.title || `Section ${section.section}`} · {section.itemCount} items</span>
                    <span className={section.alpha.meetsThreshold ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-700 dark:text-amber-300'}>
                      {section.alpha.alpha} ({section.alpha.interpretation})
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-[11px] text-neutral-500">
                Alpha below 0.70 means the items may not be measuring one construct consistently.
              </p>
            </div>
          )}

          {(report.warnings || []).length > 0 && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-100">
              <p className="mb-1 font-medium">Things to check</p>
              <ul className="list-disc space-y-1 pl-4">
                {report.warnings.map((warning) => <li key={warning}>{warning}</li>)}
              </ul>
            </div>
          )}

          <button type="button" className="btn btn-secondary btn-sm w-fit" onClick={copySummary} disabled={!report.prompt}>
            Copy analysis summary
          </button>
        </div>
      )}

      {tab === 'questions' && (
        <div className="space-y-3">
          {(report.sections || []).length === 0 && (
            <p className="text-sm text-neutral-500">No scored sections yet. Add scale items to the questionnaire first.</p>
          )}
          {(report.sections || []).map((section) => (
            <div key={section.title || section.section} className="rounded-2xl border border-neutral-200 p-3 dark:border-neutral-800">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                    {section.title || `Section ${section.section}`}
                  </p>
                  {section.researchQuestion && (
                    <p className="text-xs text-neutral-500">{section.researchQuestion}</p>
                  )}
                </div>
                <div className="text-right text-xs text-neutral-600 dark:text-neutral-300">
                  <p>
                    Mean <span className="font-semibold tabular-nums">{section.mean ?? '—'}</span>
                    {' '}· SD <span className="tabular-nums">{section.sd ?? '—'}</span>
                  </p>
                  <p className="text-neutral-500">
                    Criterion {section.criterion ?? '—'} · {section.decision || 'no decision'} · n={section.n}
                  </p>
                </div>
              </div>

              <div className="mt-2 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="text-neutral-500">
                    <tr>
                      <th className="py-1 pr-3 font-medium">Item</th>
                      <th className="py-1 pr-2 text-right font-medium">Mean</th>
                      <th className="py-1 pr-2 text-right font-medium">SD</th>
                      <th className="py-1 text-right font-medium">Decision</th>
                    </tr>
                  </thead>
                  <tbody>
                    {section.items.map((item) => (
                      <tr key={item.key} className="border-t border-neutral-100 dark:border-neutral-800">
                        <td className="py-1 pr-3 text-neutral-700 dark:text-neutral-200">{item.label}</td>
                        <td className="py-1 pr-2 text-right tabular-nums">{item.mean ?? '—'}</td>
                        <td className="py-1 pr-2 text-right tabular-nums">{item.sd ?? '—'}</td>
                        <td className="py-1 text-right">{item.decision || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'tests' && (
        <div className="space-y-4">
          <p className="text-xs text-neutral-500">
            Choose the test that answers each hypothesis. Every result is computed from the actual responses.
          </p>

          {config.map((row, index) => {
            const result = (report.results || [])[index];
            const needsTwoNumeric = row.test === 'pearson' || row.test === 'regression';
            const needsGroup = row.test === 't_test' || row.test === 'anova';
            const needsTwoCategorical = row.test === 'chi_square';
            const needsPredictors = row.test === 'multiple_regression';
            return (
              <div key={`test-${index}`} className="rounded-2xl border border-neutral-200 p-3 dark:border-neutral-800">
                <div className="flex items-start gap-2">
                  <input
                    value={row.hypothesis || ''}
                    onChange={(event) => updateRow(index, { hypothesis: event.target.value })}
                    placeholder={`Hypothesis ${index + 1} (optional)`}
                    className="min-w-0 flex-1 rounded-lg border border-neutral-200 bg-white px-2 py-1.5 text-sm text-neutral-800 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
                  />
                  <button
                    type="button"
                    onClick={() => removeRow(index)}
                    className="rounded-full px-2 py-1 text-xs text-neutral-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                    title="Remove this test"
                  >
                    ✕
                  </button>
                </div>

                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  <label className="text-xs text-neutral-500">
                    Test
                    <select
                      value={row.test}
                      onChange={(event) => updateRow(index, { test: event.target.value })}
                      className="mt-1 w-full rounded-lg border border-neutral-200 bg-white px-2 py-1.5 text-xs text-neutral-700 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
                    >
                      {TEST_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </select>
                    <span className="mt-1 block text-[11px] text-neutral-400">{TEST_HINTS[row.test]}</span>
                  </label>

                  {needsTwoNumeric && (
                    <>
                      <label className="text-xs text-neutral-500">
                        First variable
                        <select
                          value={row.first}
                          onChange={(event) => updateRow(index, { first: event.target.value })}
                          className="mt-1 w-full rounded-lg border border-neutral-200 bg-white px-2 py-1.5 text-xs text-neutral-700 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
                        >
                          <option value="">Select…</option>
                          {numericVariables.map((variable) => (
                            <option key={variable.key} value={variable.key}>{variable.label}</option>
                          ))}
                        </select>
                      </label>
                      <label className="text-xs text-neutral-500">
                        Second variable
                        <select
                          value={row.second}
                          onChange={(event) => updateRow(index, { second: event.target.value })}
                          className="mt-1 w-full rounded-lg border border-neutral-200 bg-white px-2 py-1.5 text-xs text-neutral-700 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
                        >
                          <option value="">Select…</option>
                          {numericVariables.map((variable) => (
                            <option key={variable.key} value={variable.key}>{variable.label}</option>
                          ))}
                        </select>
                      </label>
                    </>
                  )}

                  {needsTwoCategorical && (
                    <>
                      <label className="text-xs text-neutral-500">
                        First category
                        <select
                          value={row.first}
                          onChange={(event) => updateRow(index, { first: event.target.value })}
                          className="mt-1 w-full rounded-lg border border-neutral-200 bg-white px-2 py-1.5 text-xs text-neutral-700 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
                        >
                          <option value="">Select…</option>
                          {categoricalVariables.map((variable) => (
                            <option key={variable.key} value={variable.key}>{variable.label}</option>
                          ))}
                        </select>
                      </label>
                      <label className="text-xs text-neutral-500">
                        Second category
                        <select
                          value={row.second}
                          onChange={(event) => updateRow(index, { second: event.target.value })}
                          className="mt-1 w-full rounded-lg border border-neutral-200 bg-white px-2 py-1.5 text-xs text-neutral-700 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
                        >
                          <option value="">Select…</option>
                          {categoricalVariables.map((variable) => (
                            <option key={variable.key} value={variable.key}>{variable.label}</option>
                          ))}
                        </select>
                      </label>
                    </>
                  )}

                  {needsGroup && (
                    <>
                      <label className="text-xs text-neutral-500">
                        Grouping variable
                        <select
                          value={row.group}
                          onChange={(event) => updateRow(index, { group: event.target.value })}
                          className="mt-1 w-full rounded-lg border border-neutral-200 bg-white px-2 py-1.5 text-xs text-neutral-700 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
                        >
                          <option value="">Select…</option>
                          {categoricalVariables.map((variable) => (
                            <option key={variable.key} value={variable.key}>{variable.label}</option>
                          ))}
                        </select>
                      </label>
                      <label className="text-xs text-neutral-500">
                        Score variable
                        <select
                          value={row.value}
                          onChange={(event) => updateRow(index, { value: event.target.value })}
                          className="mt-1 w-full rounded-lg border border-neutral-200 bg-white px-2 py-1.5 text-xs text-neutral-700 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
                        >
                          <option value="">Select…</option>
                          {numericVariables.map((variable) => (
                            <option key={variable.key} value={variable.key}>{variable.label}</option>
                          ))}
                        </select>
                      </label>
                    </>
                  )}

                  {needsPredictors && (
                    <>
                      <label className="text-xs text-neutral-500">
                        Outcome variable
                        <select
                          value={row.value}
                          onChange={(event) => updateRow(index, { value: event.target.value })}
                          className="mt-1 w-full rounded-lg border border-neutral-200 bg-white px-2 py-1.5 text-xs text-neutral-700 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
                        >
                          <option value="">Select…</option>
                          {numericVariables
                            .filter((variable) => variable.key !== row.value)
                            .map((variable) => (
                              <option key={variable.key} value={variable.key}>{variable.label}</option>
                            ))}
                        </select>
                      </label>
                      <div className="text-xs text-neutral-500 sm:col-span-2">
                        <span>Predictors (choose two or more)</span>
                        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 rounded-lg border border-neutral-200 bg-white px-2 py-1.5 dark:border-neutral-700 dark:bg-neutral-900">
                          {numericVariables
                            .filter((variable) => variable.key !== row.value)
                            .map((variable) => {
                              const selected = (row.predictors || []).includes(variable.key);
                              return (
                                <label key={variable.key} className="flex items-center gap-1">
                                  <input
                                    type="checkbox"
                                    checked={selected}
                                    onChange={() => {
                                      const current = row.predictors || [];
                                      updateRow(index, {
                                        predictors: selected
                                          ? current.filter((key) => key !== variable.key)
                                          : [...current, variable.key],
                                      });
                                    }}
                                  />
                                  <span className="truncate">{variable.label}</span>
                                </label>
                              );
                            })}
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {result && (
                  <div className="mt-3 rounded-xl bg-neutral-50 px-3 py-2 text-xs text-neutral-700 dark:bg-neutral-900 dark:text-neutral-300">
                    {result.error ? (
                      <p className="text-amber-700 dark:text-amber-300">{result.error}</p>
                    ) : (
                      <>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                          <span>{result.label}</span>
                          <span>statistic <strong className="tabular-nums">{result.statistic ?? '—'}</strong></span>
                          <span>df <strong className="tabular-nums">{result.df ?? '—'}</strong></span>
                          <span>p <strong className="tabular-nums">{showP(result.p)}</strong></span>
                          <DecisionPill significant={result.significant} />
                        </div>
                        <p className="mt-1">{result.decision}</p>
                        {result.effect != null && (
                          <p className="mt-1 text-neutral-500">
                            {result.effectLabel}: {result.effect}
                          </p>
                        )}
                        {result.groups && (
                          <p className="mt-1 text-neutral-500">
                            {result.groups.map((group) => `${group.name}: n=${group.n}, mean ${group.mean}`).join(' · ')}
                          </p>
                        )}
                        {result.equation && (
                          <p className="mt-1 text-neutral-500">{result.equation} · R² {result.rSquared}</p>
                        )}
                        {result.adjustedRSquared != null && (
                          <p className="mt-1 text-neutral-500">
                            R² {result.rSquared} · adjusted R² {result.adjustedRSquared}
                          </p>
                        )}

                        {result.coefficients && result.coefficients.length > 0 && (
                          <div className="mt-2 overflow-x-auto">
                            <table className="w-full text-left text-[11px]">
                              <thead className="text-neutral-500">
                                <tr>
                                  <th className="py-1 pr-3 font-medium">Predictor</th>
                                  <th className="py-1 pr-3 text-right font-medium">B</th>
                                  <th className="py-1 pr-3 text-right font-medium">Beta</th>
                                  <th className="py-1 pr-3 text-right font-medium">t</th>
                                  <th className="py-1 text-right font-medium">p</th>
                                </tr>
                              </thead>
                              <tbody>
                                {result.coefficients.map((coefficient) => (
                                  <tr key={coefficient.key} className="border-t border-neutral-200 dark:border-neutral-800">
                                    <td className="py-1 pr-3">{coefficient.label}</td>
                                    <td className="py-1 pr-3 text-right tabular-nums">{coefficient.coefficient}</td>
                                    <td className="py-1 pr-3 text-right tabular-nums">{coefficient.standardized ?? '—'}</td>
                                    <td className="py-1 pr-3 text-right tabular-nums">{coefficient.t ?? '—'}</td>
                                    <td className={`py-1 text-right tabular-nums ${coefficient.significant ? 'font-semibold text-emerald-700 dark:text-emerald-300' : ''}`}>
                                      {showP(coefficient.p)}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}

                        {result.postHoc && result.postHoc.comparisons?.length > 0 && (
                          <div className="mt-2">
                            <p className="text-neutral-600 dark:text-neutral-300">
                              {result.postHoc.method}: {result.postHoc.summary}
                            </p>
                            <div className="mt-1 overflow-x-auto">
                              <table className="w-full text-left text-[11px]">
                                <thead className="text-neutral-500">
                                  <tr>
                                    <th className="py-1 pr-3 font-medium">Pair</th>
                                    <th className="py-1 pr-3 text-right font-medium">Difference</th>
                                    <th className="py-1 pr-3 text-right font-medium">q</th>
                                    <th className="py-1 text-right font-medium">p</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {result.postHoc.comparisons.map((comparison) => (
                                    <tr
                                      key={`${comparison.first}-${comparison.second}`}
                                      className="border-t border-neutral-200 dark:border-neutral-800"
                                    >
                                      <td className="py-1 pr-3">{comparison.first} vs {comparison.second}</td>
                                      <td className="py-1 pr-3 text-right tabular-nums">{comparison.difference}</td>
                                      <td className="py-1 pr-3 text-right tabular-nums">{comparison.q}</td>
                                      <td className={`py-1 text-right tabular-nums ${comparison.significant ? 'font-semibold text-emerald-700 dark:text-emerald-300' : ''}`}>
                                        {showP(comparison.p)}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        )}
                        {(result.warnings || []).map((warning) => (
                          <p key={warning} className="mt-1 text-amber-700 dark:text-amber-300">{warning}</p>
                        ))}
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-secondary btn-sm" onClick={addRow}>
              + Add test
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={saveAndRun}
              disabled={Boolean(busy) || !config.length}
            >
              {busy === 'save' ? 'Running…' : 'Save and run tests'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AnalysisPanel;
