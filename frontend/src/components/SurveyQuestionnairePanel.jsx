import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { surveyAPI } from '../api/api';
import { readQuotaError } from '../utils/aiQuota';

const groupQuestions = (questions = []) => {
  const map = new Map();
  questions.forEach((question) => {
    const key = question.section || 'A';
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(question);
  });
  return [...map.entries()].sort((left, right) => left[0].localeCompare(right[0]));
};

const shareUrlFor = (slug, published) => (
  slug && published ? `${window.location.origin}/s/${slug}` : ''
);

const SurveyQuestionnairePanel = ({ projectId, chapter1Ready = false, chapter3Ready = false, onSurveyChange }) => {
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [importing, setImporting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [survey, setSurvey] = useState(null);
  const [responseCount, setResponseCount] = useState(0);
  const [publicUrl, setPublicUrl] = useState('');
  const [results, setResults] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [draftText, setDraftText] = useState('');

  const notifyChange = useCallback((nextSurvey, nextCount, nextUrl) => {
    if (typeof onSurveyChange !== 'function') return;
    onSurveyChange({
      survey: nextSurvey || null,
      responseCount: nextCount || 0,
      publicUrl: nextUrl || '',
    });
  }, [onSurveyChange]);

  const load = useCallback(async ({ silent = false } = {}) => {
    if (!projectId) return;
    if (!silent) {
      setLoading(true);
      setError('');
    }
    try {
      const response = await surveyAPI.getByProject(projectId);
      const payload = response.data?.data;
      const nextSurvey = payload?.survey || null;
      const nextCount = payload?.responseCount || 0;
      const nextUrl = shareUrlFor(nextSurvey?.slug, nextSurvey?.isPublished);
      setSurvey(nextSurvey);
      setResponseCount(nextCount);
      setPublicUrl(nextUrl);

      if (nextSurvey?._id) {
        const resultsResponse = await surveyAPI.results(nextSurvey._id);
        const total = resultsResponse.data?.data?.totalResponses || nextCount;
        setResults(resultsResponse.data?.data || null);
        setResponseCount(total);
        notifyChange(nextSurvey, total, nextUrl);
      } else {
        setResults(null);
        notifyChange(null, 0, '');
      }
    } catch (requestError) {
      console.error('Failed to load survey panel:', requestError);
      setError(requestError.response?.data?.message || 'Could not load questionnaire');
    } finally {
      if (!silent) setLoading(false);
    }
  }, [projectId, notifyChange]);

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

  const sections = useMemo(() => groupQuestions(survey?.questions || []), [survey]);

  const handleImportFromChapter = async () => {
    if (!projectId || importing) return;
    setImporting(true);
    setError('');
    setNotice('');
    try {
      const response = await surveyAPI.importFromChapter(projectId);
      const synced = response.data?.questionnaire?.synced;
      if (synced) {
        setNotice(response.data?.questionnaire?.unchanged
          ? 'Questionnaire already matches your Chapter 1 objectives.'
          : 'Questions were built from your Chapter 1 objectives. Publish to share the link.');
      } else {
        setNotice(response.data?.message || 'Chapter 3 does not use a questionnaire.');
      }
      window.dispatchEvent(new CustomEvent('surveyStatusRefresh'));
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not copy questions from Chapter 3');
    } finally {
      setImporting(false);
    }
  };

  const handleGenerate = async () => {
    if (!projectId || generating) return;
    setGenerating(true);
    setError('');
    setNotice('');
    try {
      const response = await surveyAPI.generate(projectId);
      setSurvey(response.data?.data?.survey || null);
      setResponseCount(0);
      setResults(null);
      setPublicUrl('');
      setNotice(response.data?.data?.source === 'fallback'
        ? 'Questionnaire ready (local template used). Review before publishing.'
        : 'Questionnaire generated from your Chapter 1 objectives.');
      window.dispatchEvent(new CustomEvent('surveyStatusRefresh'));
      await load();
    } catch (requestError) {
      const quota = readQuotaError(requestError);
      setError(quota?.message || requestError.response?.data?.message || 'Failed to generate questionnaire');
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveQuestion = async (questionId) => {
    if (!survey?._id || responseCount > 0) return;
    const text = draftText.trim();
    if (text.length < 8) {
      setError('Question text is too short');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const questions = (survey.questions || []).map((question) => (
        question.id === questionId ? { ...question, text } : question
      ));
      const response = await surveyAPI.update(survey._id, { questions });
      setSurvey(response.data?.data?.survey || { ...survey, questions });
      setEditingId(null);
      setDraftText('');
      setNotice('Question updated');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Failed to save question');
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!survey?._id || publishing) return;
    setPublishing(true);
    setError('');
    try {
      const response = await surveyAPI.publish(survey._id);
      const nextSurvey = { ...(response.data?.data?.survey || survey), isPublished: true };
      const url = shareUrlFor(response.data?.data?.slug || nextSurvey.slug, true);
      setSurvey(nextSurvey);
      setPublicUrl(url);
      notifyChange(nextSurvey, responseCount, url);
      setNotice('Questionnaire published. Share the link with respondents.');
      window.dispatchEvent(new CustomEvent('surveyStatusRefresh'));
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Failed to publish questionnaire');
    } finally {
      setPublishing(false);
    }
  };

  const handleUnpublish = async () => {
    if (!survey?._id || publishing) return;
    setPublishing(true);
    setError('');
    try {
      const response = await surveyAPI.unpublish(survey._id);
      const nextSurvey = { ...(response.data?.data?.survey || survey), isPublished: false };
      setSurvey(nextSurvey);
      setPublicUrl('');
      notifyChange(nextSurvey, responseCount, '');
      setNotice('Questionnaire unpublished. The public link no longer accepts answers.');
      window.dispatchEvent(new CustomEvent('surveyStatusRefresh'));
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Failed to unpublish questionnaire');
    } finally {
      setPublishing(false);
    }
  };

  const handleCopyLink = async () => {
    if (!publicUrl) return;
    try {
      await navigator.clipboard.writeText(publicUrl);
      setNotice('Link copied');
    } catch {
      setNotice(publicUrl);
    }
  };

  const handleAnswerQuestionnaire = () => {
    if (!survey?.slug) return;
    window.open(`/s/${survey.slug}`, '_blank', 'noopener,noreferrer');
  };

  const chartQuestions = useMemo(() => (
    (results?.questions || [])
      .filter((question) => question.type !== 'text' && question.answered > 0)
      .slice(0, 4)
  ), [results]);

  if (loading) {
    return (
      <div className="card">
        <p className="text-sm text-neutral-600 dark:text-neutral-400">Loading questionnaire…</p>
      </div>
    );
  }

  return (
    <div className="card space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
            Create &amp; Share Questionnaire
          </h3>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
            When Chapter 3 uses a questionnaire, its questions and options are copied here. Publish the form, copy the link, and share it for people to fill.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleImportFromChapter}
            disabled={importing || generating || !chapter3Ready}
          >
            {importing ? 'Loading…' : survey ? 'Reload from Chapter 3' : 'Load from Chapter 3'}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleGenerate}
            disabled={generating || importing || !chapter1Ready}
          >
            {generating ? 'Generating…' : 'Generate from objectives'}
          </button>
        </div>
      </div>

      {!chapter3Ready && (
        <p className="rounded-2xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-100">
          Generate Chapter 3 first. If the study uses a questionnaire, the questions and options in that chapter are added here.
        </p>
      )}

      {error && <div className="alert alert-error">{error}</div>}
      {notice && (
        <div className="rounded-2xl border border-accent-200 bg-accent-50 px-3 py-2 text-sm text-accent-900 dark:border-accent-900/40 dark:bg-accent-950/30 dark:text-accent-100">
          {notice}
        </div>
      )}

      {survey && (
        <>
          <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-3 dark:border-neutral-700 dark:bg-neutral-900/60">
            <p className="font-medium text-neutral-900 dark:text-neutral-100">{survey.title}</p>
            {survey.description && (
              <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">{survey.description}</p>
            )}
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-neutral-600 dark:text-neutral-400">
              <span className="rounded-full bg-white px-2.5 py-1 dark:bg-neutral-800">
                {survey.questions?.length || 0} questions
              </span>
              <span className="rounded-full bg-white px-2.5 py-1 dark:bg-neutral-800">
                {responseCount} response{responseCount === 1 ? '' : 's'}
              </span>
              <span className="rounded-full bg-white px-2.5 py-1 dark:bg-neutral-800">
                {survey.isPublished ? 'Published' : 'Draft'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {survey.isPublished ? (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleUnpublish}
                disabled={publishing}
              >
                {publishing ? 'Updating…' : 'Unpublish'}
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary"
                onClick={handlePublish}
                disabled={publishing || !survey.questions?.length}
              >
                {publishing ? 'Publishing…' : 'Publish link'}
              </button>
            )}
            {survey.isPublished && (
              <>
                <button type="button" className="btn btn-secondary" onClick={handleCopyLink}>
                  Copy link
                </button>
                <button type="button" className="btn btn-secondary" onClick={handleAnswerQuestionnaire}>
                  Open form
                </button>
              </>
            )}
            <button type="button" className="btn btn-secondary" onClick={load}>
              Refresh answers
            </button>
          </div>

          {publicUrl && (
            <div className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-wide text-neutral-500">
                Share this link
              </p>
              <input
                readOnly
                value={publicUrl}
                onFocus={(event) => event.target.select()}
                className="w-full rounded-2xl border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-800 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100"
              />
            </div>
          )}

          <div className="space-y-4">
            {sections.map(([section, questions]) => (
              <div key={section}>
                <h4 className="mb-2 text-sm font-semibold text-neutral-800 dark:text-neutral-200">
                  Section {section}
                  {questions[0]?.objectiveRef && questions[0].objectiveRef !== 'demographics' ? (
                    <span className="ml-2 font-normal text-neutral-500">
                      · {questions[0].objectiveRef}
                    </span>
                  ) : section === 'A' ? (
                    <span className="ml-2 font-normal text-neutral-500">· Demographics</span>
                  ) : null}
                </h4>
                <div className="space-y-2">
                  {questions.map((question) => (
                    <div
                      key={question.id}
                      className="rounded-2xl border border-neutral-200 px-3 py-2 dark:border-neutral-700"
                    >
                      {editingId === question.id ? (
                        <div className="space-y-2">
                          <textarea
                            className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm dark:border-neutral-600 dark:bg-neutral-950"
                            rows={3}
                            value={draftText}
                            onChange={(event) => setDraftText(event.target.value)}
                          />
                          <div className="flex gap-2">
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              disabled={saving}
                              onClick={() => handleSaveQuestion(question.id)}
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => {
                                setEditingId(null);
                                setDraftText('');
                              }}
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm text-neutral-900 dark:text-neutral-100">{question.text}</p>
                            <p className="mt-1 text-xs text-neutral-500">
                              {question.type.replace('_', ' ')}
                              {question.options?.length ? ` · ${question.options.join(' / ')}` : ''}
                            </p>
                          </div>
                          {responseCount === 0 && (
                            <button
                              type="button"
                              className="text-xs font-medium text-primary-700 dark:text-primary-300"
                              onClick={() => {
                                setEditingId(question.id);
                                setDraftText(question.text);
                              }}
                            >
                              Edit
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {chartQuestions.length > 0 && (
            <div className="space-y-4 border-t border-neutral-200 pt-4 dark:border-neutral-700">
              <h4 className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">
                Live response charts
              </h4>
              {chartQuestions.map((question) => (
                <div key={question.id} className="rounded-2xl border border-neutral-200 p-3 dark:border-neutral-700">
                  <p className="mb-2 text-sm font-medium text-neutral-800 dark:text-neutral-200">
                    {question.text}
                  </p>
                  <div className="h-44 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={question.distribution || []}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="option" tick={{ fontSize: 11 }} interval={0} angle={-15} textAnchor="end" height={50} />
                        <YAxis allowDecimals={false} width={28} />
                        <Tooltip
                          formatter={(value, _name, item) => [
                            `${value} (${item?.payload?.percent || 0}%)`,
                            'Responses',
                          ]}
                        />
                        <Bar dataKey="count" fill="#0f766e" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              ))}
              <p className="text-xs text-neutral-500">
                These aggregates are passed into Chapter 4 generation so findings use your real percentages.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default SurveyQuestionnairePanel;
