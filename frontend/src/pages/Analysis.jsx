import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { projectAPI, surveyAPI } from '../api/api';
import AnalysisPanel from '../components/AnalysisPanel';
import ExternalDataPanel from '../components/ExternalDataPanel';

const normalizeEntries = (payload) => {
  if (!payload) return [];
  if (Array.isArray(payload.surveys)) return payload.surveys;
  if (payload.survey) {
    return [{ survey: payload.survey, responseCount: payload.responseCount || 0 }];
  }
  return [];
};

const Analysis = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [project, setProject] = useState(null);
  const [entries, setEntries] = useState([]);
  const [entriesLoading, setEntriesLoading] = useState(false);
  const [tab, setTab] = useState('questionnaire');

  const requestedSurveyId = searchParams.get('survey') || '';

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await projectAPI.getProjects();
        const projects = response.data?.data || [];
        if (!active) return;
        setProject(projects[0] || null);
      } catch (requestError) {
        if (!active) return;
        setError(requestError.response?.data?.message || 'Could not load your project');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  // The questionnaire list only labels the picker; the analysis itself is
  // fetched by AnalysisPanel for the selected survey.
  useEffect(() => {
    if (!project?._id) return undefined;
    let active = true;
    setEntriesLoading(true);
    surveyAPI.getByProject(project._id)
      .then((response) => {
        if (!active) return;
        setEntries(normalizeEntries(response.data?.data));
      })
      .catch((requestError) => {
        console.error('Failed to load questionnaires for analysis:', requestError);
        if (active) setEntries([]);
      })
      .finally(() => {
        if (active) setEntriesLoading(false);
      });
    return () => {
      active = false;
    };
  }, [project?._id]);

  const surveys = useMemo(
    () => entries.filter((entry) => entry.survey?._id),
    [entries]
  );
  // Ignore a stale `?survey=` id (deleted or from another project) and fall
  // back to the first questionnaire so the page always analyses something.
  const activeSurveyId = useMemo(() => {
    const ids = new Set(surveys.map((entry) => entry.survey._id));
    if (requestedSurveyId && ids.has(requestedSurveyId)) return requestedSurveyId;
    return surveys[0]?.survey?._id || '';
  }, [surveys, requestedSurveyId]);

  const chooseSurvey = (surveyId) => {
    const next = new URLSearchParams(searchParams);
    if (surveyId) next.set('survey', surveyId);
    else next.delete('survey');
    setSearchParams(next, { replace: true });
    setTab('questionnaire');
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center p-6">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-b-2 border-primary-600" />
          <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-400">Loading analysis…</p>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="mx-auto max-w-2xl p-6">
        <div className="card space-y-3">
          <h1 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">Analysis</h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            {error || 'Create a project and generate a questionnaire first. The analysis reads the responses linked to your project.'}
          </p>
          <Link to="/chat" className="btn btn-primary w-fit">
            Go to workspace
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 overflow-y-auto p-4 sm:p-6">
      <div>
        <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">Analysis</h1>
        <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
          Analyse the responses to{' '}
          <span className="font-medium text-neutral-800 dark:text-neutral-200">{project.topic}</span>, or import
          data you collected elsewhere. Results feed Chapter 4.
        </p>
        {project._id && (
          <Link
            to={`/project/${project._id}`}
            className="mt-2 inline-block text-sm font-medium text-primary-700 dark:text-primary-300"
          >
            Open project editor
          </Link>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="flex flex-wrap gap-1 border-b border-neutral-200 dark:border-neutral-800">
        {[
          ['questionnaire', 'Questionnaire responses'],
          ['imported', 'Imported data'],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            aria-current={tab === key ? 'page' : undefined}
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

      {tab === 'questionnaire' && (
        <div className="card space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <label className="text-xs text-neutral-500">
              Questionnaire
              <select
                value={activeSurveyId}
                onChange={(event) => chooseSurvey(event.target.value)}
                className="mt-1 block w-full min-w-[16rem] rounded-lg border border-neutral-200 bg-white px-2 py-1.5 text-sm text-neutral-800 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
              >
                {surveys.length === 0 && <option value="">Select a questionnaire…</option>}
                {surveys.map((entry) => (
                  <option key={entry.survey._id} value={entry.survey._id}>
                    {entry.survey.title || 'Questionnaire'} · {entry.responseCount} response
                    {entry.responseCount === 1 ? '' : 's'}
                  </option>
                ))}
              </select>
            </label>
            <Link to="/questionnaire" className="btn btn-secondary btn-sm">
              Manage questionnaires
            </Link>
          </div>

          {entriesLoading ? (
            <p className="text-sm text-neutral-600 dark:text-neutral-400">Loading questionnaires…</p>
          ) : surveys.length === 0 ? (
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              No questionnaire yet. Generate one on the Questionnaire page, then come back here to analyse it.
            </p>
          ) : activeSurveyId ? (
            <AnalysisPanel target="survey" targetId={activeSurveyId} />
          ) : (
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              Choose a questionnaire above to see its analysis.
            </p>
          )}
        </div>
      )}

      {tab === 'imported' && <ExternalDataPanel projectId={project._id} />}
    </div>
  );
};

export default Analysis;
