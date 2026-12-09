import { useCallback, useEffect, useRef, useState } from 'react';
import { analysisAPI } from '../api/api';
import { useNotify } from '../context/NotificationContext';
import AnalysisPanel from './AnalysisPanel';

const MAX_FILE_BYTES = 5 * 1024 * 1024;

const ExternalDataPanel = ({ projectId }) => {
  const notify = useNotify();
  const [datasets, setDatasets] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [name, setName] = useState('');
  const [csv, setCsv] = useState('');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);
  const fileRef = useRef(null);

  const load = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    try {
      const response = await analysisAPI.listForProject(projectId);
      const list = response.data?.data?.datasets || [];
      setDatasets(list);
      setActiveId((current) => current || list[0]?.id || null);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not load imported datasets');
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    load();
  }, [load]);

  const readFile = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) {
      setError(`That file is ${(file.size / 1024 / 1024).toFixed(1)} MB. The limit is 5 MB.`);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setCsv(String(reader.result || ''));
      setName((current) => current || file.name.replace(/\.csv$/i, ''));
      setError('');
    };
    reader.onerror = () => setError('Could not read that file.');
    reader.readAsText(file);
  };

  const importData = async () => {
    if (busy) return;
    if (!csv.trim()) {
      setError('Paste your data or choose a CSV file first.');
      return;
    }
    setBusy('import');
    setError('');
    setNotice('');
    try {
      const response = await analysisAPI.importDataset(projectId, { name: name.trim() || undefined, csv });
      const data = response.data?.data;
      setNotice(response.data?.message || 'Data imported.');
      setCsv('');
      setName('');
      await load();
      if (data?.datasetId) setActiveId(data.datasetId);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not import that data');
    } finally {
      setBusy('');
    }
  };

  const deleteDataset = async (datasetId) => {
    const confirmed = await notify.confirm('Delete this imported dataset? The source file is not affected.', {
      title: 'Delete dataset',
      danger: true,
      confirmText: 'Delete',
    });
    if (!confirmed) return;
    setBusy('delete');
    try {
      await analysisAPI.removeDataset(datasetId);
      if (activeId === datasetId) setActiveId(null);
      await load();
      setNotice('Dataset deleted.');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not delete that dataset');
    } finally {
      setBusy('');
    }
  };

  return (
    <div className="card space-y-4">
      <div>
        <h3 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
          Analyse data you collected elsewhere
        </h3>
        <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
          Already have responses in Excel or SPSS? Import them as CSV and run the same analysis,
          which then feeds Chapter 4.
        </p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {notice && (
        <div className="rounded-2xl border border-accent-200 bg-accent-50 px-3 py-2 text-sm text-accent-900 dark:border-accent-900/40 dark:bg-accent-950/30 dark:text-accent-100">
          {notice}
        </div>
      )}

      <div className="space-y-2 rounded-2xl border border-dashed border-neutral-300 p-3 dark:border-neutral-700">
        <div className="flex flex-wrap items-center gap-2">
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Dataset name (optional)"
            className="min-w-0 flex-1 rounded-lg border border-neutral-200 bg-white px-2 py-1.5 text-sm text-neutral-800 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
          />
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => fileRef.current?.click()}>
            Choose CSV
          </button>
          <input ref={fileRef} type="file" accept=".csv,text/csv" className="hidden" onChange={readFile} />
        </div>
        <textarea
          value={csv}
          onChange={(event) => setCsv(event.target.value)}
          rows={4}
          placeholder="Or paste CSV here, including the header row. Example:&#10;Gender,Age group,Score&#10;Male,20-24,4"
          className="w-full rounded-lg border border-neutral-200 bg-white px-2 py-1.5 font-mono text-xs text-neutral-800 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
        />
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={importData}
            disabled={Boolean(busy) || !csv.trim()}
          >
            {busy === 'import' ? 'Importing…' : 'Import and analyse'}
          </button>
          <span className="text-[11px] text-neutral-500">
            CSV only, up to 5 MB. The first row must contain column names.
          </span>
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-neutral-500">Loading datasets…</p>
      ) : datasets.length > 0 && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1">
            {datasets.map((dataset) => (
              <button
                key={dataset.id}
                type="button"
                onClick={() => setActiveId(dataset.id)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  activeId === dataset.id
                    ? 'bg-primary-600 text-white'
                    : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300'
                }`}
              >
                {dataset.name} · {dataset.rowCount} rows
              </button>
            ))}
          </div>

          {activeId && (
            <>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => deleteDataset(activeId)}
                  disabled={Boolean(busy)}
                  className="text-xs font-medium text-red-600 hover:text-red-700 dark:text-red-400"
                >
                  {busy === 'delete' ? 'Deleting…' : 'Delete this dataset'}
                </button>
              </div>
              <AnalysisPanel target="dataset" targetId={activeId} />
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default ExternalDataPanel;
