import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LuPenLine, LuCheck, LuX } from 'react-icons/lu';
import { useAuth } from '../context/AuthContext';
import { projectAPI } from '../api/api';

const ProjectTopicBar = ({ className = '' }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [projectTopic, setProjectTopic] = useState('');
  const [isEditingTopic, setIsEditingTopic] = useState(false);
  const [tempTopic, setTempTopic] = useState('');
  const [projectId, setProjectId] = useState(null);
  const [loadingTopic, setLoadingTopic] = useState(false);

  const loadProjectTopic = async () => {
    try {
      setLoadingTopic(true);
      const response = await projectAPI.getProjects();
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
    if (!user) {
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
      if (projectId) {
        await projectAPI.updateProject(projectId, { topic: tempTopic });
        setProjectTopic(tempTopic);
      } else {
        const response = await projectAPI.createProject({
          title: tempTopic,
          topic: tempTopic,
          department: user.department || 'General',
        });
        setProjectId(response.data.data._id);
        setProjectTopic(tempTopic);
        window.dispatchEvent(new CustomEvent('projectTopicRefresh'));
      }
    } catch (error) {
      console.error('Failed to save topic:', error);
      alert('Failed to save topic. Please try again.');
    } finally {
      setIsEditingTopic(false);
    }
  };

  const startEditingTopic = () => {
    if (!user) {
      navigate('/signin', { state: { from: '/chat' } });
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
      <span className="text-[11px] font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400 shrink-0 hidden sm:inline">
        Project topic
      </span>

      {isEditingTopic ? (
        <>
          <input
            type="text"
            value={tempTopic}
            onChange={(e) => setTempTopic(e.target.value)}
            className="input flex-1 min-w-0 text-sm py-1.5 px-2"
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
            className="p-1.5 text-neutral-500 hover:text-red-600 hover:bg-red-50 rounded-2xl shrink-0"
            title="Cancel"
          >
            <LuX className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleSaveTopic}
            className="p-1.5 text-primary-600 hover:text-primary-700 hover:bg-primary-50 rounded-2xl shrink-0"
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
            className="text-neutral-400 hover:text-primary-600 transition-colors shrink-0"
            title="Edit topic"
          >
            <LuPenLine className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={startEditingTopic}
            className="text-left text-sm font-medium text-neutral-800 dark:text-neutral-200 truncate min-w-0 flex-1 hover:text-primary-700 dark:hover:text-primary-400 transition-colors"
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