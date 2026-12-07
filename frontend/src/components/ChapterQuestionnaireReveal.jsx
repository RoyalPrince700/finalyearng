import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { surveyAPI } from '../api/api';

const groupQuestions = (questions = []) => {
  const map = new Map();
  questions.forEach((question) => {
    const key = question.section || 'A';
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(question);
  });
  return [...map.entries()];
};

const ChapterQuestionnaireReveal = ({ questionnaire }) => {
  const navigate = useNavigate();
  const [phase, setPhase] = useState('writing');
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState('');
  const sections = useMemo(() => groupQuestions(questionnaire?.questions), [questionnaire]);

  useEffect(() => {
    setPhase('writing');
    setError('');
    const timer = window.setTimeout(() => setPhase('ready'), 1400);
    return () => window.clearTimeout(timer);
  }, [questionnaire?.surveyId]);

  if (!questionnaire?.questions?.length) return null;

  const openQuestionnaire = () => {
    navigate('/questionnaire');
  };

  const handlePublish = async () => {
    if (publishing) return;
    setPublishing(true);
    setError('');
    try {
      if (questionnaire.surveyId && !questionnaire.isPublished) {
        await surveyAPI.publish(questionnaire.surveyId);
        window.dispatchEvent(new CustomEvent('surveyStatusRefresh'));
      }
      openQuestionnaire();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not publish the questionnaire');
      setPublishing(false);
    }
  };

  if (phase === 'writing') {
    return (
      <div className="mt-4 flex items-center gap-3 rounded-2xl border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm text-neutral-700 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
        <span>Writing questionnaire</span>
      </div>
    );
  }

  return (
    <div className="mt-4 space-y-4 rounded-2xl border border-neutral-200 bg-white p-4 dark:border-neutral-700 dark:bg-neutral-950">
      <div>
        <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">Questionnaire</p>
        <p className="mt-1 text-xs text-neutral-500">
          Built from your Chapter 1 objectives. Publish or edit it in the Questionnaire tab.
        </p>
      </div>
      <div className="max-h-96 space-y-4 overflow-y-auto pr-1">
        {sections.map(([section, questions]) => (
          <div key={section}>
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-neutral-500">
              Section {section}
            </h4>
            <div className="space-y-2">
              {questions.map((question) => (
                <div key={question.id} className="rounded-xl border border-neutral-200 px-3 py-2 dark:border-neutral-700">
                  <p className="text-sm text-neutral-900 dark:text-neutral-100">{question.text}</p>
                  {question.options?.length > 0 && (
                    <p className="mt-1 text-xs text-neutral-500">{question.options.join(' / ')}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      {error && <p className="text-sm text-red-700 dark:text-red-300">{error}</p>}
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-primary" onClick={handlePublish} disabled={publishing}>
          {publishing ? 'Publishing…' : 'Publish'}
        </button>
        <button type="button" className="btn btn-secondary" onClick={openQuestionnaire}>
          Edit
        </button>
      </div>
    </div>
  );
};

export default ChapterQuestionnaireReveal;
