import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { surveyAPI } from '../api/api';
import { BrandLogo } from '../components/brand/Logo';

const PublicSurvey = () => {
  const { slug } = useParams();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [survey, setSurvey] = useState(null);
  const [answers, setAnswers] = useState({});

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await surveyAPI.getPublic(slug);
        if (!active) return;
        setSurvey(response.data?.data || null);
      } catch (requestError) {
        if (!active) return;
        setSurvey(null);
        setError(requestError.response?.data?.message || 'This questionnaire is not available');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [slug]);

  const sections = useMemo(() => {
    const map = new Map();
    (survey?.questions || []).forEach((question) => {
      const key = question.section || 'A';
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(question);
    });
    return [...map.entries()].sort((left, right) => left[0].localeCompare(right[0]));
  }, [survey]);

  const setAnswer = (questionId, value) => {
    setAnswers((current) => ({ ...current, [questionId]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!survey || submitting) return;
    setSubmitting(true);
    setError('');
    try {
      await surveyAPI.submitPublic(slug, answers);
      setDone(true);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not submit your answers');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="h-full overflow-y-auto bg-neutral-50 px-4 py-10 dark:bg-neutral-950">
        <div className="mx-auto max-w-xl text-center text-neutral-600 dark:text-neutral-400">
          Loading questionnaire…
        </div>
      </div>
    );
  }

  if (!survey) {
    return (
      <div className="h-full overflow-y-auto bg-neutral-50 px-4 py-10 dark:bg-neutral-950">
        <div className="mx-auto max-w-xl rounded-[2rem] border border-neutral-200 bg-white p-6 text-center dark:border-neutral-800 dark:bg-neutral-900">
          <p className="text-neutral-800 dark:text-neutral-100">{error || 'Questionnaire not found'}</p>
          <Link to="/" className="mt-4 inline-block text-sm font-medium text-primary-700 dark:text-primary-300">
            Back to FinalYearNG
          </Link>
        </div>
      </div>
    );
  }

  if (done) {
    return (
      <div className="h-full overflow-y-auto bg-neutral-50 px-4 py-10 dark:bg-neutral-950">
        <div className="mx-auto max-w-xl rounded-[2rem] border border-neutral-200 bg-white p-6 text-center dark:border-neutral-800 dark:bg-neutral-900">
          <div className="mb-4 flex justify-center">
            <BrandLogo size={32} />
          </div>
          <h1 className="text-xl font-semibold text-neutral-900 dark:text-neutral-50">Thank you</h1>
          <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
            Your response was submitted. You can close this page.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto bg-gradient-to-b from-teal-50 via-neutral-50 to-neutral-100 px-4 py-8 dark:from-neutral-950 dark:via-neutral-950 dark:to-neutral-900">
      <form
        onSubmit={handleSubmit}
        className="mx-auto w-full max-w-xl space-y-5 rounded-[2rem] border border-neutral-200/80 bg-white/95 p-5 shadow-sm backdrop-blur sm:p-7 dark:border-neutral-800 dark:bg-neutral-900/95"
      >
        <div className="space-y-2">
          <BrandLogo size={28} />
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-950 dark:text-white">
            {survey.title}
          </h1>
          {survey.description && (
            <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
              {survey.description}
            </p>
          )}
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            {survey.questions?.length || 0} questions. No account is needed. Submit once when you are done.
          </p>
        </div>

        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-100">
            {error}
          </div>
        )}

        {sections.map(([section, questions]) => (
          <section key={section} className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-teal-800 dark:text-teal-300">
              Section {section}
            </h2>
            {questions.map((question) => (
              <div
                key={question.id}
                role="group"
                aria-labelledby={`survey-question-${question.id}`}
                className="rounded-2xl border border-neutral-200 bg-neutral-50/60 p-4 dark:border-neutral-700 dark:bg-neutral-950/40"
              >
                <p
                  id={`survey-question-${question.id}`}
                  className="text-sm font-medium leading-relaxed text-neutral-900 dark:text-neutral-100"
                >
                  {question.text}
                  {question.required !== false && <span className="text-red-600"> *</span>}
                </p>

                {question.type === 'text' ? (
                  <textarea
                    className="mt-3 w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-base text-neutral-900 dark:border-neutral-600 dark:bg-neutral-950 dark:text-neutral-100"
                    rows={3}
                    required={question.required !== false}
                    value={answers[question.id] || ''}
                    onChange={(event) => setAnswer(question.id, event.target.value)}
                  />
                ) : (
                  <div className="mt-3 space-y-1.5">
                    {(question.options || []).map((option) => {
                      const checked = answers[question.id] === option;
                      return (
                        <label
                          key={option}
                          className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border px-3 py-2 transition ${
                            checked
                              ? 'border-teal-600 bg-teal-50/80 dark:border-teal-500 dark:bg-teal-950/40'
                              : 'border-transparent hover:bg-white dark:hover:bg-neutral-900'
                          }`}
                        >
                          <input
                            type="radio"
                            className="h-4 w-4 shrink-0 accent-teal-700"
                            name={question.id}
                            value={option}
                            required={question.required !== false}
                            checked={checked}
                            onChange={() => setAnswer(question.id, option)}
                          />
                          <span className="text-sm text-neutral-800 dark:text-neutral-200">{option}</span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </section>
        ))}

        <button
          type="submit"
          className="btn btn-primary w-full min-h-12 text-base"
          disabled={submitting}
        >
          {submitting ? 'Submitting…' : 'Submit response'}
        </button>
      </form>
    </div>
  );
};

export default PublicSurvey;
