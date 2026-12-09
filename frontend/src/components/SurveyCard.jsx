import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { LuChartColumn } from 'react-icons/lu';
import { surveyAPI } from '../api/api';
import { useNotify } from '../context/NotificationContext';
import { readQuotaError } from '../utils/aiQuota';
import SurveyAnswersTable from './SurveyAnswersTable';

const TYPE_OPTIONS = [
  { value: 'single_choice', label: 'Multiple choice' },
  { value: 'likert', label: 'Scale (Likert)' },
  { value: 'text', label: 'Short answer' },
];

const LIKERT_OPTIONS = [
  'Strongly Disagree',
  'Disagree',
  'Neutral',
  'Agree',
  'Strongly Agree',
];

const DEFAULT_CHOICES = ['Option 1', 'Option 2'];

const maxOptions = (type) => (type === 'likert' ? 7 : 8);
const minOptions = (type) => (type === 'likert' ? 3 : 2);

const randomId = () => `q_${Math.random().toString(36).slice(2, 9)}`;

const cloneQuestions = (questions = []) => (Array.isArray(questions) ? questions : []).map((question, index) => ({
  id: question.id || `q_${index + 1}_${Math.random().toString(36).slice(2, 6)}`,
  section: question.section || 'A',
  objectiveRef: question.objectiveRef || '',
  text: question.text || '',
  type: question.type || 'single_choice',
  options: [...(question.options || [])],
  required: question.required !== false,
}));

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

const surveyStateFrom = (entry) => {
  const survey = entry?.survey || null;
  return {
    survey,
    responseCount: entry?.responseCount || 0,
    publicUrl: shareUrlFor(survey?.slug, survey?.isPublished),
  };
};

const SurveyCard = ({
  projectId,
  entry,
  expanded,
  onToggle,
  onRefresh,
  onDeleted,
}) => {
  const [{ survey, responseCount, publicUrl }, setState] = useState(() => surveyStateFrom(entry));
  const notify = useNotify();
  const [title, setTitle] = useState(entry?.survey?.title || '');
  const [description, setDescription] = useState(entry?.survey?.description || '');
  const [draft, setDraft] = useState(() => cloneQuestions(entry?.survey?.questions));
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [results, setResults] = useState(null);
  const loadedResultsFor = useRef(null);
  const [view, setView] = useState('questions');

  useEffect(() => {
    const next = surveyStateFrom(entry);
    setState(next);
    setTitle(next.survey?.title || '');
    setDescription(next.survey?.description || '');
    setDraft(cloneQuestions(next.survey?.questions));
    setDirty(false);
  }, [entry]);

  useEffect(() => {
    if (!survey?._id) return;
    setNotice('');
    setError('');
    setResults(null);
    loadedResultsFor.current = null;
  }, [survey?._id]);

  useEffect(() => {
    if (!expanded || !survey?._id || responseCount === 0) return;
    if (loadedResultsFor.current === survey._id) return;
    loadedResultsFor.current = survey._id;
    let active = true;
    surveyAPI.results(survey._id)
      .then((response) => {
        if (active) setResults(response.data?.data || null);
      })
      .catch((requestError) => {
        if (active) console.error('Failed to load questionnaire results:', requestError);
      });
    return () => {
      active = false;
      loadedResultsFor.current = null;
    };
  }, [expanded, survey?._id, responseCount]);

  const locked = responseCount > 0;
  const sections = useMemo(() => groupQuestions(draft), [draft]);
  const lastSection = sections.length ? sections[sections.length - 1][0] : 'A';

  const applySurvey = (nextSurvey, nextCount, nextUrl) => {
    setState({
      survey: nextSurvey,
      responseCount: nextCount ?? responseCount,
      publicUrl: nextUrl ?? shareUrlFor(nextSurvey?.slug, nextSurvey?.isPublished),
    });
    setTitle(nextSurvey?.title || '');
    setDescription(nextSurvey?.description || '');
    setDraft(cloneQuestions(nextSurvey?.questions));
    setDirty(false);
  };

  const updateQuestion = (questionId, patch) => {
    setDraft((current) => current.map((question) => (
      question.id === questionId ? { ...question, ...patch } : question
    )));
    setDirty(true);
  };

  const removeQuestion = (questionId) => {
    setDraft((current) => current.filter((question) => question.id !== questionId));
    setDirty(true);
  };

  const addQuestion = (section) => {
    setDraft((current) => [
      ...current,
      {
        id: randomId(),
        section: section || 'A',
        objectiveRef: '',
        text: '',
        type: 'single_choice',
        options: [...DEFAULT_CHOICES],
        required: true,
      },
    ]);
    setDirty(true);
  };

  const changeType = (questionId, type) => {
    setDraft((current) => current.map((question) => {
      if (question.id !== questionId) return question;
      if (type === 'text') return { ...question, type, options: [] };
      if (type === 'likert') {
        return {
          ...question,
          type,
          options: question.options?.length >= 3 ? question.options : [...LIKERT_OPTIONS],
        };
      }
      return {
        ...question,
        type,
        options: question.options?.length >= 2 ? question.options : [...DEFAULT_CHOICES],
      };
    }));
    setDirty(true);
  };

  const updateOption = (questionId, optionIndex, value) => {
    setDraft((current) => current.map((question) => {
      if (question.id !== questionId) return question;
      const options = [...(question.options || [])];
      options[optionIndex] = value;
      return { ...question, options };
    }));
    setDirty(true);
  };

  const addOption = (questionId) => {
    setDraft((current) => current.map((question) => {
      if (question.id !== questionId) return question;
      const options = [...(question.options || [])];
      if (options.length >= maxOptions(question.type)) return question;
      options.push(`Option ${options.length + 1}`);
      return { ...question, options };
    }));
    setDirty(true);
  };

  const removeOption = (questionId, optionIndex) => {
    setDraft((current) => current.map((question) => {
      if (question.id !== questionId) return question;
      const options = [...(question.options || [])];
      if (options.length <= minOptions(question.type)) return question;
      options.splice(optionIndex, 1);
      return { ...question, options };
    }));
    setDirty(true);
  };

  const saveChanges = async () => {
    if (!survey?._id || busy) return;
    const cleaned = draft.map((question) => ({
      ...question,
      text: question.text.trim(),
      section: (question.section || 'A').trim().toUpperCase().slice(0, 8) || 'A',
      options: question.type === 'text'
        ? []
        : (question.options || []).map((option) => option.trim()).filter(Boolean),
    }));

    if (cleaned.length < 3) {
      setError('Keep at least three questions in the questionnaire.');
      return;
    }
    if (cleaned.some((question) => question.text.length < 8)) {
      setError('Every question needs at least eight characters.');
      return;
    }
    if (cleaned.some((question) => question.type !== 'text' && question.options.length < minOptions(question.type))) {
      setError('Each choice question needs at least two options (three for a scale).');
      return;
    }

    setBusy('save');
    setError('');
    setNotice('');
    try {
      const response = await surveyAPI.update(survey._id, {
        title: title.trim() || survey.title,
        description: description.trim(),
        questions: cleaned,
      });
      const nextSurvey = response.data?.data?.survey || survey;
      applySurvey(nextSurvey, responseCount);
      setNotice('Changes saved');
      window.dispatchEvent(new CustomEvent('surveyStatusRefresh'));
      onRefresh?.();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Failed to save questionnaire');
    } finally {
      setBusy('');
    }
  };

  const runAction = async (kind, task) => {
    if (busy) return;
    setBusy(kind);
    setError('');
    setNotice('');
    try {
      await task();
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || 'Something went wrong');
    } finally {
      setBusy('');
    }
  };

  const handleGenerate = () => runAction('generate', async () => {
    try {
      const response = await surveyAPI.generate(projectId, { surveyId: survey._id });
      const payload = response.data?.data;
      const nextSurvey = payload?.survey;
      if (nextSurvey) applySurvey(nextSurvey, 0);
      setNotice(payload?.chapter1Created
        ? 'Chapter 1 was created and the questionnaire was generated from its objectives.'
        : payload?.source === 'fallback'
          ? 'Generated a local template. Review it before publishing.'
          : 'Generated from your Chapter 1 objectives.');
    } catch (requestError) {
      const quota = readQuotaError(requestError);
      throw quota?.message ? new Error(quota.message) : requestError;
    }
    window.dispatchEvent(new CustomEvent('surveyStatusRefresh'));
    onRefresh?.();
  });

  const handlePublish = () => runAction('publish', async () => {
    const response = await surveyAPI.publish(survey._id);
    const nextSurvey = { ...(response.data?.data?.survey || survey), isPublished: true };
    applySurvey(nextSurvey, responseCount);
    setNotice('Published');
    window.dispatchEvent(new CustomEvent('surveyStatusRefresh'));
    onRefresh?.();
  });

  const handleUnpublish = () => runAction('unpublish', async () => {
    const response = await surveyAPI.unpublish(survey._id);
    const nextSurvey = { ...(response.data?.data?.survey || survey), isPublished: false };
    applySurvey(nextSurvey, responseCount);
    setNotice('Unpublished');
    window.dispatchEvent(new CustomEvent('surveyStatusRefresh'));
    onRefresh?.();
  });

  const handleDelete = async () => {
    if (!survey?._id) return;
    const confirmed = await notify.confirm('Delete this questionnaire and its responses?', {
      title: 'Delete questionnaire',
      danger: true,
      confirmText: 'Delete',
    });
    if (!confirmed) return;
    runAction('delete', async () => {
      await surveyAPI.remove(survey._id);
      window.dispatchEvent(new CustomEvent('surveyStatusRefresh'));
      onDeleted?.(survey._id);
    });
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

  const questionCount = dirty ? draft.length : survey?.questions?.length || 0;

  if (!survey) return null;

  return (
    <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800">
      <div className="flex w-full items-center gap-3 px-4 py-3">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={expanded}
          className="flex min-w-0 flex-1 items-center gap-3 text-left"
        >
          <span
            className={`text-xs text-neutral-400 transition-transform ${expanded ? 'rotate-90' : ''}`}
            aria-hidden="true"
          >
            ▶
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-neutral-900 dark:text-neutral-100">
              {survey?.title || 'Questionnaire'}
            </span>
            <span className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-neutral-500">
              <span>{questionCount} questions</span>
              <span>·</span>
              <span>{responseCount} response{responseCount === 1 ? '' : 's'}</span>
              <span>·</span>
              <span>{survey?.isPublished ? 'Published' : 'Draft'}</span>
            </span>
          </span>
        </button>
        <Link
          to={`/analysis?survey=${survey._id}`}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-neutral-200 px-3 py-1.5 text-xs font-medium text-primary-700 transition-colors hover:border-neutral-300 hover:bg-neutral-50 dark:border-neutral-700 dark:text-primary-300 dark:hover:bg-neutral-900"
          title="Open this questionnaire in the Analysis page"
        >
          <LuChartColumn className="h-3.5 w-3.5" />
          Analyse
        </Link>
      </div>

      {expanded && (
        <div className="space-y-4 border-t border-neutral-200 px-4 py-4 dark:border-neutral-800">
          <div className="flex flex-wrap gap-1 border-b border-neutral-200 dark:border-neutral-800">
            {[['questions', 'Questions'], ['answers', 'Answers']].map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setView(key)}
                aria-current={view === key ? 'page' : undefined}
                className={`rounded-t-lg px-3 py-2 text-sm font-medium transition-colors ${
                  view === key
                    ? 'border-b-2 border-primary-600 text-primary-700 dark:text-primary-300'
                    : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {view === 'questions' && (
            <>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleGenerate}
              disabled={Boolean(busy) || locked}
              title="Build the questionnaire from your Chapter 1 objectives"
            >
              {busy === 'generate' ? 'Generating…' : 'Generate'}
            </button>
            {survey?.isPublished ? (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleUnpublish}
                disabled={Boolean(busy)}
              >
                {busy === 'unpublish' ? 'Updating…' : 'Unpublish'}
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={handlePublish}
                disabled={Boolean(busy) || !(survey?.questions?.length)}
              >
                {busy === 'publish' ? 'Publishing…' : 'Publish'}
              </button>
            )}
            {publicUrl && (
              <>
                <button type="button" className="btn btn-secondary btn-sm" onClick={handleCopyLink}>
                  Copy link
                </button>
                <a
                  href={publicUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary btn-sm"
                >
                  Open form
                </a>
              </>
            )}
          </div>

          {publicUrl && (
            <input
              readOnly
              value={publicUrl}
              onFocus={(event) => event.target.select()}
              className="w-full rounded-2xl border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-700 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-300"
            />
          )}

          {error && <div className="alert alert-error">{error}</div>}
          {notice && (
            <div className="rounded-2xl border border-accent-200 bg-accent-50 px-3 py-2 text-sm text-accent-900 dark:border-accent-900/40 dark:bg-accent-950/30 dark:text-accent-100">
              {notice}
            </div>
          )}

          {locked && (
            <p className="rounded-2xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-100">
              {responseCount} response{responseCount === 1 ? '' : 's'} collected, so the questions are locked.
            </p>
          )}

          <div className="space-y-2">
            <input
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                setDirty(true);
              }}
              disabled={locked}
              placeholder="Questionnaire title"
              className="w-full rounded-xl border border-transparent bg-transparent px-2 py-1.5 text-lg font-semibold text-neutral-900 outline-none focus:border-neutral-300 focus:bg-white dark:text-neutral-100 dark:focus:border-neutral-700 dark:focus:bg-neutral-950"
            />
            <textarea
              value={description}
              onChange={(event) => {
                setDescription(event.target.value);
                setDirty(true);
              }}
              disabled={locked}
              rows={2}
              placeholder="Add a description (optional)"
              className="w-full rounded-xl border border-transparent bg-transparent px-2 py-1.5 text-sm text-neutral-600 outline-none focus:border-neutral-300 focus:bg-white dark:text-neutral-400 dark:focus:border-neutral-700 dark:focus:bg-neutral-950"
            />
          </div>

          <div className="space-y-5">
            {sections.map(([section, questions]) => (
              <div key={section} className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">
                    Section {section}
                    {questions[0]?.objectiveRef && questions[0].objectiveRef !== 'demographics' && (
                      <span className="ml-2 font-normal text-neutral-500">· {questions[0].objectiveRef}</span>
                    )}
                    {(!questions[0]?.objectiveRef || questions[0].objectiveRef === 'demographics') && section === 'A' && (
                      <span className="ml-2 font-normal text-neutral-500">· Demographics</span>
                    )}
                  </h4>
                </div>

                {questions.map((question) => (
                  <div
                    key={question.id}
                    className="rounded-2xl border border-neutral-200 bg-white p-3 dark:border-neutral-800 dark:bg-neutral-950"
                  >
                    <div className="flex items-start gap-2">
                      <input
                        value={question.text}
                        onChange={(event) => updateQuestion(question.id, { text: event.target.value })}
                        disabled={locked}
                        placeholder="Question"
                        className="min-w-0 flex-1 rounded-lg border border-transparent bg-transparent px-2 py-1.5 text-sm text-neutral-900 outline-none focus:border-neutral-300 dark:text-neutral-100 dark:focus:border-neutral-700"
                      />
                      {!locked && (
                        <button
                          type="button"
                          onClick={() => removeQuestion(question.id)}
                          className="rounded-full px-2 py-1 text-xs text-neutral-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                          title="Delete question"
                        >
                          ✕
                        </button>
                      )}
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <select
                        value={question.type}
                        onChange={(event) => changeType(question.id, event.target.value)}
                        disabled={locked}
                        className="rounded-lg border border-neutral-200 bg-white px-2 py-1 text-xs text-neutral-700 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
                      >
                        {TYPE_OPTIONS.map((option) => (
                          <option key={option.value} value={option.value}>{option.label}</option>
                        ))}
                      </select>
                      <label className="flex items-center gap-1 text-xs text-neutral-500">
                        Section
                        <input
                          value={question.section}
                          onChange={(event) => updateQuestion(question.id, { section: event.target.value })}
                          disabled={locked}
                          maxLength={2}
                          className="w-12 rounded-lg border border-neutral-200 bg-white px-2 py-1 text-center text-xs uppercase text-neutral-700 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
                        />
                      </label>
                    </div>

                    {question.type === 'text' ? (
                      <p className="mt-2 px-1 text-xs text-neutral-500">Respondents type a short answer.</p>
                    ) : (
                      <div className="mt-2 space-y-1.5">
                        {(question.options || []).map((option, optionIndex) => (
                          <div key={`${question.id}-opt-${optionIndex}`} className="flex items-center gap-2">
                            <span className="w-4 text-right text-xs text-neutral-400">{optionIndex + 1}.</span>
                            <input
                              value={option}
                              onChange={(event) => updateOption(question.id, optionIndex, event.target.value)}
                              disabled={locked}
                              placeholder={`Option ${optionIndex + 1}`}
                              className="min-w-0 flex-1 rounded-lg border border-neutral-200 bg-white px-2 py-1.5 text-sm text-neutral-800 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
                            />
                            {!locked && (
                              <button
                                type="button"
                                onClick={() => removeOption(question.id, optionIndex)}
                                disabled={(question.options || []).length <= minOptions(question.type)}
                                className="rounded-full px-2 py-1 text-xs text-neutral-400 transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-40 dark:hover:bg-red-950/40"
                                title="Remove option"
                              >
                                ✕
                              </button>
                            )}
                          </div>
                        ))}
                        {!locked && (
                          <button
                            type="button"
                            onClick={() => addOption(question.id)}
                            disabled={(question.options || []).length >= maxOptions(question.type)}
                            className="ml-6 text-xs font-medium text-primary-700 disabled:opacity-40 dark:text-primary-300"
                          >
                            + Add option
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))}

                {!locked && (
                  <button
                    type="button"
                    onClick={() => addQuestion(section)}
                    className="w-full rounded-2xl border border-dashed border-neutral-300 px-3 py-2 text-xs font-medium text-neutral-500 transition-colors hover:border-neutral-400 hover:text-neutral-700 dark:border-neutral-700 dark:hover:text-neutral-300"
                  >
                    + Add question to Section {section}
                  </button>
                )}
              </div>
            ))}
          </div>

          {!locked && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={saveChanges}
                disabled={Boolean(busy) || !dirty}
              >
                {busy === 'save' ? 'Saving…' : 'Save changes'}
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => addQuestion(lastSection)}
              >
                + Add question
              </button>
              {dirty && (
                <button
                  type="button"
                  className="text-xs font-medium text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200"
                  onClick={() => {
                    setTitle(survey?.title || '');
                    setDescription(survey?.description || '');
                    setDraft(cloneQuestions(survey?.questions));
                    setDirty(false);
                    setError('');
                  }}
                >
                  Discard
                </button>
              )}
            </div>
          )}

          {results?.questions?.length > 0 && (
            <div className="space-y-4 border-t border-neutral-200 pt-4 dark:border-neutral-800">
              <h4 className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">
                Responses
              </h4>
              {results.questions
                .filter((question) => question.type !== 'text' && question.answered > 0)
                .slice(0, 4)
                .map((question) => (
                  <div key={question.id} className="rounded-2xl border border-neutral-200 p-3 dark:border-neutral-800">
                    <p className="mb-2 text-sm font-medium text-neutral-800 dark:text-neutral-200">
                      {question.text}
                    </p>
                    <div className="h-40 w-full">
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
              <p className="text-xs text-neutral-500">Chapter 4 uses these percentages.</p>
            </div>
          )}
            </>
          )}

          {view === 'answers' && (
            <SurveyAnswersTable surveyId={survey._id} responseCount={responseCount} />
          )}

          <div className="flex justify-end border-t border-neutral-200 pt-3 dark:border-neutral-800">
            <button
              type="button"
              onClick={handleDelete}
              disabled={Boolean(busy)}
              className="text-xs font-medium text-red-600 hover:text-red-700 dark:text-red-400"
            >
              {busy === 'delete' ? 'Deleting…' : 'Delete questionnaire'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SurveyCard;
