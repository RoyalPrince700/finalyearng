import { useCallback, useEffect, useState } from 'react';
import { surveyAPI } from '../api/api';
import { readQuotaError } from '../utils/aiQuota';
import SurveyCard from './SurveyCard';

const normalizeEntries = (payload) => {
  if (!payload) return [];
  if (Array.isArray(payload.surveys)) return payload.surveys;
  if (payload.survey) {
    return [{
      survey: payload.survey,
      responseCount: payload.responseCount || 0,
      publicUrl: payload.publicUrl || null,
    }];
  }
  return [];
};

const SurveyQuestionnairePanel = ({ projectId, chapter1Ready = false, chapter3Ready = false, onSurveyChange }) => {
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState('');
  const [error, setError] = useState('');
  const [entries, setEntries] = useState([]);
  const [expandedId, setExpandedId] = useState(null);

  const load = useCallback(async ({ silent = false } = {}) => {
    if (!projectId) return;
    if (!silent) {
      setLoading(true);
      setError('');
    }
    try {
      const response = await surveyAPI.getByProject(projectId);
      const list = normalizeEntries(response.data?.data);
      setEntries(list);
      if (typeof onSurveyChange === 'function') {
        const first = list[0];
        onSurveyChange({
          survey: first?.survey || null,
          responseCount: first?.responseCount || 0,
          publicUrl: first?.survey?.isPublished
            ? `${window.location.origin}/s/${first.survey.slug}`
            : '',
        });
      }
    } catch (requestError) {
      console.error('Failed to load questionnaires:', requestError);
      setError(requestError.response?.data?.message || 'Could not load questionnaires');
    } finally {
      if (!silent) setLoading(false);
    }
  }, [projectId, onSurveyChange]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const refresh = () => {
      load({ silent: true });
    };
    window.addEventListener('surveyStatusRefresh', refresh);
    return () => window.removeEventListener('surveyStatusRefresh', refresh);
  }, [load]);

  const startFrom = async (kind) => {
    if (!projectId || creating) return;
    if (kind !== 'blank' && entries.length > 0) return;
    setCreating(kind);
    setError('');
    try {
      const response = kind === 'blank'
        ? await surveyAPI.create(projectId)
        : kind === 'chapter'
          ? await surveyAPI.importFromChapter(projectId)
          : await surveyAPI.generate(projectId);
      const created = response.data?.data?.survey;
      await load({ silent: true });
      if (created?._id) setExpandedId(created._id);
      window.dispatchEvent(new CustomEvent('surveyStatusRefresh'));
    } catch (requestError) {
      const quota = readQuotaError(requestError);
      setError(quota?.message
        || requestError.response?.data?.message
        || 'Could not create questionnaire');
    } finally {
      setCreating('');
    }
  };

  const handleCreate = () => startFrom('blank');

  if (loading) {
    return (
      <div className="card">
        <p className="text-sm text-neutral-600 dark:text-neutral-400">Loading questionnaires…</p>
      </div>
    );
  }

  return (
    <div className="card space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
          Questionnaires
        </h3>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={handleCreate}
          disabled={Boolean(creating)}
        >
          {creating === 'blank' ? 'Creating…' : '+ New questionnaire'}
        </button>
      </div>

      {!chapter3Ready && (
        <p className="rounded-2xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-100">
          Generate Chapter 3 first to load its questionnaire.
        </p>
      )}

      {error && <div className="alert alert-error">{error}</div>}

      {entries.length === 0 ? (
        <div className="space-y-3 rounded-2xl border border-dashed border-neutral-300 px-4 py-6 text-center dark:border-neutral-700">
          <p className="text-sm text-neutral-500">No questionnaire yet.</p>
          <div className="flex flex-wrap justify-center gap-2">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => startFrom('blank')}
              disabled={Boolean(creating)}
            >
              {creating === 'blank' ? 'Creating…' : 'Create blank'}
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => startFrom('chapter')}
              disabled={Boolean(creating) || !chapter3Ready}
            >
              {creating === 'chapter' ? 'Loading…' : 'Load from Chapter 3'}
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => startFrom('generate')}
              disabled={Boolean(creating) || !chapter1Ready}
            >
              {creating === 'generate' ? 'Generating…' : 'Generate from objectives'}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          {entries.map((entry) => (
            <SurveyCard
              key={entry.survey?._id}
              projectId={projectId}
              entry={entry}
              expanded={expandedId === entry.survey?._id}
              onToggle={() => setExpandedId((current) => (
                current === entry.survey?._id ? null : entry.survey?._id
              ))}
              onRefresh={() => load({ silent: true })}
              onDeleted={() => {
                setExpandedId(null);
                load({ silent: true });
              }}
              chapter1Ready={chapter1Ready}
              chapter3Ready={chapter3Ready}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default SurveyQuestionnairePanel;
