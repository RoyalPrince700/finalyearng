import { useCallback, useEffect, useRef, useState } from 'react';
import { surveyAPI } from '../api/api';

const cellText = (value) => {
  if (value == null || value === '') return '—';
  return String(value);
};

const toCsvCell = (value) => {
  const text = String(value ?? '');
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

const SurveyAnswersTable = ({ surveyId, responseCount = 0 }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const loadedFor = useRef(null);

  const load = useCallback(async () => {
    if (!surveyId) return;
    setLoading(true);
    setError('');
    try {
      const response = await surveyAPI.responses(surveyId);
      setData(response.data?.data || null);
      loadedFor.current = surveyId;
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not load the answers');
    } finally {
      setLoading(false);
    }
  }, [surveyId]);

  useEffect(() => {
    if (!surveyId) return;
    if (loadedFor.current === surveyId && data) return;
    load();
  }, [surveyId, load, data]);

  const exportCsv = () => {
    if (!data?.questions?.length) return;
    const header = ['Submitted', ...data.questions.map((question) => `[${question.section}] ${question.text}`)];
    const lines = [header.map(toCsvCell).join(',')];
    data.rows.forEach((row) => {
      const cells = [
        new Date(row.submittedAt).toLocaleString(),
        ...data.questions.map((question) => row.values?.[question.id]),
      ];
      lines.push(cells.map(toCsvCell).join(','));
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `responses-${surveyId}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return <p className="text-sm text-neutral-600 dark:text-neutral-400">Loading answers…</p>;
  }

  if (error) {
    return (
      <div className="space-y-2">
        <div className="alert alert-error">{error}</div>
        <button type="button" className="btn btn-secondary btn-sm w-fit" onClick={load}>Retry</button>
      </div>
    );
  }

  if (!data?.rows?.length) {
    return (
      <div className="rounded-2xl border border-dashed border-neutral-300 px-4 py-6 text-center dark:border-neutral-700">
        <p className="text-sm text-neutral-500">
          No answers yet. Share the questionnaire link, or import responses you collected elsewhere.
        </p>
      </div>
    );
  }

  const shown = data.rows.length;
  const total = data.total ?? responseCount;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-neutral-500">
          Showing {shown} of {total} answer{total === 1 ? '' : 's'}
          {total > shown ? ' (newest first)' : ''}.
        </p>
        <button type="button" className="btn btn-secondary btn-sm" onClick={exportCsv}>
          Export CSV
        </button>
      </div>

      <div className="max-h-[420px] overflow-auto rounded-2xl border border-neutral-200 dark:border-neutral-800">
        <table className="w-full min-w-[640px] text-left text-xs">
          <thead className="sticky top-0 bg-neutral-50 text-neutral-600 dark:bg-neutral-900 dark:text-neutral-300">
            <tr>
              <th className="whitespace-nowrap px-3 py-2 font-medium">Submitted</th>
              {data.questions.map((question) => (
                <th key={question.id} className="min-w-[140px] px-3 py-2 font-medium">
                  <span className="block text-[10px] uppercase tracking-wide text-neutral-400">
                    Section {question.section}
                  </span>
                  {question.text}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.rows.map((row, rowIndex) => (
              <tr
                key={`${row.submittedAt}-${rowIndex}`}
                className="border-t border-neutral-100 odd:bg-white even:bg-neutral-50/50 dark:border-neutral-800 dark:odd:bg-neutral-950 dark:even:bg-neutral-900/40"
              >
                <td className="whitespace-nowrap px-3 py-2 text-neutral-500">
                  {new Date(row.submittedAt).toLocaleDateString()}
                </td>
                {data.questions.map((question) => (
                  <td key={question.id} className="px-3 py-2 text-neutral-700 dark:text-neutral-200">
                    {cellText(row.values?.[question.id])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SurveyAnswersTable;
