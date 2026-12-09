import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { projectAPI } from '../api/api';
import SurveyQuestionnairePanel from '../components/SurveyQuestionnairePanel';

const Questionnaire = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [project, setProject] = useState(null);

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

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center p-6">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-b-2 border-primary-600" />
          <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-400">Loading questionnaire…</p>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="mx-auto max-w-2xl p-6">
        <div className="card space-y-3">
          <h1 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">Questionnaire</h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            {error || 'Create a project first. The questionnaire is generated from your Chapter 1 objectives, and Chapter 1 is created for you if it is missing.'}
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
        <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">Questionnaire</h1>
        <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
          Questions for <span className="font-medium text-neutral-800 dark:text-neutral-200">{project.topic}</span>
        </p>
        {project._id && (
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
            <Link
              to={`/project/${project._id}`}
              className="inline-block text-sm font-medium text-primary-700 dark:text-primary-300"
            >
              Open project editor
            </Link>
            <Link
              to="/analysis"
              className="inline-block text-sm font-medium text-primary-700 dark:text-primary-300"
            >
              Open analysis
            </Link>
          </div>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <SurveyQuestionnairePanel projectId={project._id} />
    </div>
  );
};

export default Questionnaire;
