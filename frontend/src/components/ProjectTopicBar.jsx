import { useEffect, useState } from 'react';
import { LuPenLine, LuCheck, LuX } from 'react-icons/lu';
import { useAuth } from '../context/AuthContext';
import { useNotify } from '../context/NotificationContext';
import { useSignInPrompt } from '../context/SignInPromptContext';
import { projectAPI } from '../api/api';
import { fetchProjectsShared, invalidateProjectCache } from '../utils/projectCache';
import { buildGeoContext } from '../utils/geoContext';
import { needsEmailConfirmation } from '../utils/profile';

const ProjectTopicBar = ({ className = '' }) => {
  const { user } = useAuth();
  const { openSignIn } = useSignInPrompt();
  const notify = useNotify();
  const [projectTopic, setProjectTopic] = useState('');
  const [isEditingTopic, setIsEditingTopic] = useState(false);
  const [tempTopic, setTempTopic] = useState('');
  const [projectId, setProjectId] = useState(null);
  const [loadingTopic, setLoadingTopic] = useState(false);

  const loadProjectTopic = async () => {
    try {
      setLoadingTopic(true);
      const response = await fetchProjectsShared();
      const projects = response.data.data || [];
      if (projects.length > 0) {
        const latestProject = projects[0];
        setProjectTopic(latestProject.topic);
        setProjectId(latestProject._id);
      } else {
        setProjectTopic('');
        setProjectId(null);
      }
    } catch (error) {
      console.error('Failed to load project topic:', error);
    } finally {
      setLoadingTopic(false);
    }
  };

  useEffect(() => {
    if (!user || needsEmailConfirmation(user)) {
      setProjectTopic('');
      setProjectId(null);
      setLoadingTopic(false);
      return;
    }

    loadProjectTopic();

    const handleTopicRefresh = () => {
      loadProjectTopic();
    };

    window.addEventListener('projectTopicRefresh', handleTopicRefresh);
    return () => window.removeEventListener('projectTopicRefresh', handleTopicRefresh);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleSaveTopic = async () => {
    if (!tempTopic.trim()) {
      setIsEditingTopic(false);
      return;
    }

    try {
      const geoContext = buildGeoContext(user?.university);
      if (projectId) {
        await projectAPI.updateProject(projectId, {
          topic: tempTopic,
          ...(geoContext ? { geoContext } : {}),
        });
        invalidateProjectCache();
        setProjectTopic(tempTopic);
      } else {
        const response = await projectAPI.createProject({
          title: tempTopic,
          topic: tempTopic,
          department: user.department || 'General',
          ...(geoContext ? { geoContext } : {}),
        });
        invalidateProjectCache();
        setProjectId(response.data.data._id);
        setProjectTopic(tempTopic);
        window.dispatchEvent(new CustomEvent('projectTopicRefresh'));
      }
    } catch (error) {
      console.error('Failed to save topic:', error);
      notify.error('Failed to save topic. Please try again.');
    } finally {
      setIsEditingTopic(false);
    }
  };

  const startEditingTopic = () => {
    if (!user) {
      openSignIn();
      return;
    }
    setTempTopic(projectTopic);
    setIsEditingTopic(true);
  };

  const cancelEditingTopic = () => {
    setTempTopic('');
    setIsEditingTopic(false);
  };

  return (
    <div className={`flex items-center gap-2 min-w-0 flex-1 ${className}`}>
      <span className="hidden shrink-0 text-xs font-medium uppercase tracking-[0.14em] text-neutral-500 dark:text-neutral-400 sm:inline">
        Project topic
      </span>

      {isEditingTopic ? (
        <>
          <input
            type="text"
            value={tempTopic}
            onChange={(e) => setTempTopic(e.target.value)}
            className="min-w-0 flex-1 rounded-full border border-neutral-400/50 bg-neutral-100 px-3 py-1.5 text-sm text-neutral-950 placeholder:text-neutral-400 focus:border-neutral-400 focus:bg-white focus:outline-none focus:ring-0 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
            placeholder="Enter your project topic..."
            autoFocus
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSaveTopic();
              if (e.key === 'Escape') cancelEditingTopic();
            }}
          />
          <button
            type="button"
            onClick={cancelEditingTopic}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-neutral-500 transition-colors hover:bg-red-50 hover:text-red-600"
            title="Cancel"
          >
            <LuX className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleSaveTopic}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-neutral-950 transition-colors hover:bg-neutral-100 dark:text-white dark:hover:bg-neutral-800"
            title="Save"
          >
            <LuCheck className="w-4 h-4" />
          </button>
        </>
      ) : (
        <>
          <button
            type="button"
            onClick={startEditingTopic}
            className="shrink-0 text-neutral-400 transition-colors hover:text-neutral-950 dark:hover:text-white"
            title="Edit topic"
          >
            <LuPenLine className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={startEditingTopic}
            className="min-w-0 flex-1 truncate text-left text-sm font-medium text-neutral-800 transition-colors hover:text-neutral-950 dark:text-neutral-200 dark:hover:text-white"
            title={projectTopic || 'Click to add a project topic'}
          >
            {loadingTopic ? (
              <span className="text-neutral-400 italic">Loading...</span>
            ) : (
              projectTopic || (
                <span className="text-neutral-400 italic font-normal">
                  No topic set — click to add one
                </span>
              )
            )}
          </button>
        </>
      )}
    </div>
  );
};

export default ProjectTopicBar;