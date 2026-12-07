import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSignInPrompt } from '../context/SignInPromptContext';
import {
  LuSettings,
  LuLogOut,
  LuChevronLeft,
  LuPlus,
  LuX,
  LuSave,
  LuInfo,
  LuClipboardList,
  LuFileText
} from 'react-icons/lu';
import { conversationAPI, projectAPI, surveyAPI } from '../api/api';
import { BrandLogo, BrandMark } from './brand/Logo';
import SocialMediaLinks from './SocialMediaLinks';
import ProjectInfoModal from './ProjectInfoModal';
import { needsEmailConfirmation, needsProfileSetup } from '../utils/profile';
import {
  acknowledgeProjectInfoReturn,
  dismissProjectInfoPrompt,
  projectInfoPromptDismissed,
  readProjectInfoReturn,
} from '../utils/projectInfoReturn';
import { titleCaseWords } from '../utils/titleCase';

const Sidebar = ({ collapsed = false, onToggle, isMobileOpen, onMobileClose }) => {
  const { user, logout } = useAuth();
  const { openSignIn } = useSignInPrompt();
  const navigate = useNavigate();
  const [conversations, setConversations] = useState([]);
  const [loadingConversations, setLoadingConversations] = useState(false);
  const [activeConversationMenuId, setActiveConversationMenuId] = useState(null);
  const [projectInfoOpen, setProjectInfoOpen] = useState(false);
  const [surveySummary, setSurveySummary] = useState(null);
  const [surveyBusy, setSurveyBusy] = useState(false);
  const [surveyMessage, setSurveyMessage] = useState('');
  const handleLogout = (e) => {
    e.stopPropagation();
    logout();
    navigate('/signin');
  };

  const closeMobileMenu = () => {
    if (isMobileOpen && onMobileClose) {
      onMobileClose();
    }
  };

  const handleGuardedNav = (event) => {
    closeMobileMenu();
    if (!user) {
      event.preventDefault();
      openSignIn();
    }
  };

  const handleProjectInfo = () => {
    closeMobileMenu();
    if (!user) {
      openSignIn();
      return;
    }
    setProjectInfoOpen(true);
  };

  const userInitials = user?.name
    ? user.name
        .split(' ')
        .map((part) => part.charAt(0))
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'U';

  const loadConversations = async () => {
    try {
      setLoadingConversations(true);
      const response = await conversationAPI.getConversations({ limit: 50 });
      setConversations(response.data.data || []);
    } catch (error) {
      console.error('Failed to load conversations in sidebar:', error);
    } finally {
      setLoadingConversations(false);
    }
  };

  const loadSurveySummary = async () => {
    if (!user || needsEmailConfirmation(user)) {
      setSurveySummary(null);
      return;
    }
    try {
      const projectsResponse = await projectAPI.getProjects();
      const project = projectsResponse.data?.data?.[0];
      if (!project?._id) {
        setSurveySummary(null);
        return;
      }
      const surveyResponse = await surveyAPI.getByProject(project._id);
      const payload = surveyResponse.data?.data;
      if (!payload?.survey) {
        setSurveySummary({
          projectId: project._id,
          survey: null,
          responseCount: 0,
          publicUrl: '',
        });
        return;
      }
      setSurveySummary({
        projectId: project._id,
        survey: payload.survey,
        responseCount: payload.responseCount || 0,
        publicUrl: payload.survey.isPublished
          ? `${window.location.origin}/s/${payload.survey.slug}`
          : '',
      });
    } catch (error) {
      console.error('Failed to load questionnaire in sidebar:', error);
    }
  };

  const handlePublishSurvey = async (event) => {
    event.stopPropagation();
    if (!surveySummary?.survey?._id || surveyBusy) return;
    setSurveyBusy(true);
    setSurveyMessage('');
    try {
      const response = await surveyAPI.publish(surveySummary.survey._id);
      const nextSurvey = { ...(response.data?.data?.survey || surveySummary.survey), isPublished: true };
      const publicUrl = nextSurvey.slug
        ? `${window.location.origin}/s/${nextSurvey.slug}`
        : '';
      setSurveySummary((current) => ({
        ...current,
        survey: nextSurvey,
        publicUrl,
      }));
      setSurveyMessage('Published');
      window.dispatchEvent(new CustomEvent('surveyStatusRefresh'));
    } catch (error) {
      setSurveyMessage(error.response?.data?.message || 'Publish failed');
    } finally {
      setSurveyBusy(false);
    }
  };

  const handleUnpublishSurvey = async (event) => {
    event.stopPropagation();
    if (!surveySummary?.survey?._id || surveyBusy) return;
    setSurveyBusy(true);
    setSurveyMessage('');
    try {
      const response = await surveyAPI.unpublish(surveySummary.survey._id);
      const nextSurvey = { ...(response.data?.data?.survey || surveySummary.survey), isPublished: false };
      setSurveySummary((current) => ({
        ...current,
        survey: nextSurvey,
        publicUrl: '',
      }));
      setSurveyMessage('Unpublished');
      window.dispatchEvent(new CustomEvent('surveyStatusRefresh'));
    } catch (error) {
      setSurveyMessage(error.response?.data?.message || 'Unpublish failed');
    } finally {
      setSurveyBusy(false);
    }
  };

  const handleAnswerSurvey = (event) => {
    event.stopPropagation();
    const slug = surveySummary?.survey?.slug;
    if (!slug) return;
    if (!surveySummary.survey.isPublished) {
      setSurveyMessage('Publish first to answer');
      return;
    }
    closeMobileMenu();
    window.open(`/s/${slug}`, '_blank', 'noopener,noreferrer');
  };

  const handleCopySurveyLink = async (event) => {
    event.stopPropagation();
    const slug = surveySummary?.survey?.slug;
    if (!slug || !surveySummary.survey.isPublished) {
      setSurveyMessage('Publish first to copy the link');
      return;
    }
    const url = `${window.location.origin}/s/${slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setSurveyMessage('Link copied');
    } catch {
      setSurveyMessage(url);
    }
  };

  const handleOpenQuestionnaire = () => {
    closeMobileMenu();
    if (!user) {
      openSignIn();
      return;
    }
    navigate('/questionnaire');
  };

  const closeProjectInfo = () => {
    acknowledgeProjectInfoReturn();
    if (needsProfileSetup(user)) dismissProjectInfoPrompt();
    setProjectInfoOpen(false);
  };

  useEffect(() => {
    if (user && readProjectInfoReturn()?.reopen) {
      setProjectInfoOpen(true);
      return;
    }
    if (needsProfileSetup(user) && !projectInfoPromptDismissed()) {
      setProjectInfoOpen(true);
    }
  }, [user]);

  useEffect(() => {
    if (!user || needsEmailConfirmation(user)) {
      setConversations([]);
      setLoadingConversations(false);
      setSurveySummary(null);
      return;
    }

    loadConversations();
    loadSurveySummary();

    const handleRefresh = () => {
      loadConversations();
    };
    const handleSurveyRefresh = () => {
      loadSurveySummary();
    };

    window.addEventListener('conversationListRefresh', handleRefresh);
    window.addEventListener('surveyStatusRefresh', handleSurveyRefresh);

    return () => {
      window.removeEventListener('conversationListRefresh', handleRefresh);
      window.removeEventListener('surveyStatusRefresh', handleSurveyRefresh);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleConversationClick = (conversationId) => {
    navigate('/conversations', { state: { conversationId } });
    if (isMobileOpen && onMobileClose) {
      onMobileClose();
    }
  };

  const handleMenuToggle = (event, conversationId) => {
    event.stopPropagation();
    setActiveConversationMenuId((prev) =>
      prev === conversationId ? null : conversationId
    );
  };

  const handleRenameConversation = async (event, conversation) => {
    event.stopPropagation();

    const currentTitle = conversation.title || '';
    const newTitle = window.prompt('Rename conversation', currentTitle);
    if (!newTitle || newTitle.trim() === '' || newTitle === currentTitle) {
      setActiveConversationMenuId(null);
      return;
    }

    const titled = titleCaseWords(newTitle);
    try {
      await conversationAPI.updateConversation(conversation._id, { title: titled });
      setConversations((prev) =>
        prev.map((conv) =>
          conv._id === conversation._id ? { ...conv, title: titled } : conv
        )
      );
    } catch (error) {
      console.error('Failed to rename conversation:', error);
    } finally {
      setActiveConversationMenuId(null);
    }
  };

  const handleDeleteConversation = async (event, conversationId) => {
    event.stopPropagation();

    const confirmed = window.confirm('Are you sure you want to delete this conversation?');
    if (!confirmed) return;

    try {
      await conversationAPI.deleteConversation(conversationId);
      setConversations((prev) => prev.filter((conv) => conv._id !== conversationId));
      setActiveConversationMenuId(null);

      // If user is currently viewing this conversation, send them back to dashboard
      if (window.location.pathname.startsWith('/conversations')) {
        navigate('/chat');
      }
    } catch (error) {
      console.error('Failed to delete conversation:', error);
    }
  };

  const baseNavItemClasses =
    'flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors';
  const navLayoutClasses = collapsed ? 'justify-center' : 'gap-3';

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 z-40 bg-neutral-950/40 md:hidden"
          onClick={onMobileClose}
        />
      )}

      <aside
        className={`fixed z-50 flex h-full flex-col border-r border-neutral-400/40 bg-white text-neutral-900 transition-all duration-300 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100 md:relative
        ${isMobileOpen ? 'translate-x-0 shadow-[8px_0_32px_-12px_rgba(0,0,0,0.35)]' : '-translate-x-full md:translate-x-0 md:shadow-none'}
        ${collapsed ? 'md:w-20' : 'md:w-64'} w-[90%]`}
      >
        {/* Brand + collapse */}
      <div
        className={`flex h-[4.5rem] shrink-0 items-center gap-2 border-b border-neutral-400/40 px-4 dark:border-neutral-800 ${
          collapsed && !isMobileOpen ? 'justify-center' : 'justify-between'
        }`}
      >
        {collapsed && !isMobileOpen ? (
          <button
            type="button"
            onClick={onToggle}
            className="hidden h-full w-full items-center justify-center rounded-full text-neutral-900 transition-colors hover:bg-neutral-100 dark:text-neutral-100 dark:hover:bg-neutral-900 md:flex"
            title="Expand sidebar – FinalYearNG"
            aria-label="Expand sidebar"
          >
            <BrandMark size={26} />
          </button>
        ) : (
          <Link
            to="/"
            className="flex items-center min-w-0 flex-1 text-neutral-900 dark:text-neutral-100"
            onClick={() => isMobileOpen && onMobileClose && onMobileClose()}
            aria-label="FinalYearNG home"
          >
            <BrandLogo size={28} />
          </Link>
        )}

        {(!collapsed || isMobileOpen) && (
          <button
            type="button"
            onClick={isMobileOpen ? onMobileClose : onToggle}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:hover:bg-neutral-900 dark:hover:text-white"
            aria-label={isMobileOpen ? 'Close sidebar' : 'Collapse sidebar'}
          >
            {isMobileOpen ? (
              <LuX className="w-4 h-4" />
            ) : (
              <LuChevronLeft className="w-4 h-4" />
            )}
          </button>
        )}
      </div>

        {/* Navigation Links */}
      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-2 py-4 text-sm">
        <NavLink
          to="/chat"
          state={{ resetChat: true }}
          onClick={handleGuardedNav}
          className={({ isActive }) =>
            `${baseNavItemClasses} ${navLayoutClasses} ${
              isActive
                ? 'bg-white text-neutral-950 ring-1 ring-neutral-200 dark:bg-neutral-900 dark:text-white dark:ring-neutral-800'
                : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 hover:text-neutral-950 dark:hover:bg-neutral-900 dark:hover:text-white'
            }`
          }
        >
          <LuPlus className="w-4 h-4" />
          {!collapsed && <span>New chat</span>}
        </NavLink>

        <NavLink
          to="/saved-content"
          onClick={handleGuardedNav}
          className={({ isActive }) =>
            `${baseNavItemClasses} ${navLayoutClasses} ${
              isActive
                ? 'bg-white text-neutral-950 ring-1 ring-neutral-200 dark:bg-neutral-900 dark:text-white dark:ring-neutral-800'
                : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 hover:text-neutral-950 dark:hover:bg-neutral-900 dark:hover:text-white'
            }`
          }
        >
          <LuSave className="w-4 h-4" />
          {!collapsed && <span>Saved Content</span>}
        </NavLink>

        <NavLink
          to="/edit-project"
          onClick={handleGuardedNav}
          title="Edit project"
          className={({ isActive }) =>
            `${baseNavItemClasses} ${navLayoutClasses} ${
              isActive
                ? 'bg-white text-neutral-950 ring-1 ring-neutral-200 dark:bg-neutral-900 dark:text-white dark:ring-neutral-800'
                : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 hover:text-neutral-950 dark:hover:bg-neutral-900 dark:hover:text-white'
            }`
          }
        >
          <LuFileText className="w-4 h-4" />
          {!collapsed && <span>Edit project</span>}
        </NavLink>

        <button
          type="button"
          onClick={handleProjectInfo}
          title="Project info"
          className={`${baseNavItemClasses} ${navLayoutClasses} text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-900 dark:hover:text-white`}
        >
          <LuInfo className="w-4 h-4" />
          {!collapsed && <span>Project info</span>}
        </button>

        <NavLink
          to="/questionnaire"
          onClick={handleGuardedNav}
          title="Questionnaire"
          className={({ isActive }) =>
            `${baseNavItemClasses} ${navLayoutClasses} ${
              isActive
                ? 'bg-white text-neutral-950 ring-1 ring-neutral-200 dark:bg-neutral-900 dark:text-white dark:ring-neutral-800'
                : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 hover:text-neutral-950 dark:hover:bg-neutral-900 dark:hover:text-white'
            }`
          }
        >
          <LuClipboardList className="w-4 h-4" />
          {!collapsed && <span>Questionnaire</span>}
        </NavLink>

        {!collapsed && surveySummary?.survey && (
          <div className="mx-1 mb-2 rounded-2xl border border-neutral-200 bg-neutral-50 p-3 dark:border-neutral-800 dark:bg-neutral-900/50">
            <p className="text-xs font-medium text-neutral-800 dark:text-neutral-200">
              {surveySummary.survey.title}
            </p>
            <p className="mt-1 text-[11px] text-neutral-500">
              {surveySummary.survey.isPublished ? 'Published' : 'Draft'}
              {' · '}
              {surveySummary.responseCount} answer{surveySummary.responseCount === 1 ? '' : 's'}
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={handleOpenQuestionnaire}
                className="rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-neutral-800 ring-1 ring-neutral-200 dark:bg-neutral-950 dark:text-neutral-100 dark:ring-neutral-700"
              >
                Open
              </button>
              {surveySummary.survey.isPublished ? (
                <>
                  <button
                    type="button"
                    onClick={handleCopySurveyLink}
                    className="rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-neutral-800 ring-1 ring-neutral-200 dark:bg-neutral-950 dark:text-neutral-100 dark:ring-neutral-700"
                  >
                    Copy link
                  </button>
                  <button
                    type="button"
                    onClick={handleAnswerSurvey}
                    className="rounded-full bg-neutral-950 px-2.5 py-1 text-[11px] font-medium text-white dark:bg-white dark:text-neutral-950"
                  >
                    Answer
                  </button>
                  <button
                    type="button"
                    onClick={handleUnpublishSurvey}
                    disabled={surveyBusy}
                    className="rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-neutral-800 ring-1 ring-neutral-200 disabled:opacity-60 dark:bg-neutral-950 dark:text-neutral-100 dark:ring-neutral-700"
                  >
                    Unpublish
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={handlePublishSurvey}
                  disabled={surveyBusy || !surveySummary.survey.questions?.length}
                  className="rounded-full bg-neutral-950 px-2.5 py-1 text-[11px] font-medium text-white disabled:opacity-60 dark:bg-white dark:text-neutral-950"
                >
                  Publish
                </button>
              )}
            </div>
            {surveyMessage && (
              <p className="mt-2 text-[11px] text-neutral-500">{surveyMessage}</p>
            )}
          </div>
        )}

        {/* Conversations list directly in main sidebar */}
        {!collapsed && (
          <div className="mt-8">
            <div className="mb-2 px-3 text-xs font-medium uppercase tracking-[0.14em] text-neutral-500">
              Conversations
            </div>
            {loadingConversations ? (
              <div className="px-3 text-xs text-neutral-400">Loading...</div>
            ) : conversations.length === 0 ? (
              <div className="px-3 text-xs text-neutral-400">No conversations yet</div>
            ) : (
              <div className="space-y-1">
                {conversations.map((conversation) => (
                  <div
                    key={conversation._id}
                    className="relative flex items-center gap-1 px-1"
                  >
                    <button
                      type="button"
                      onClick={() => handleConversationClick(conversation._id)}
                      className="flex-1 truncate rounded-lg px-2 py-2 text-left text-sm text-neutral-700 transition-colors hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-900"
                      title={titleCaseWords(conversation.title)}
                    >
                      {titleCaseWords(conversation.title)}
                    </button>
                    <button
                      type="button"
                      onClick={(event) => handleMenuToggle(event, conversation._id)}
                      className="rounded-full p-1 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-900"
                      title="Conversation menu"
                    >
                      <span className="inline-flex items-center justify-center w-4 h-4 text-lg leading-none">
                        ···
                      </span>
                    </button>

                    {activeConversationMenuId === conversation._id && (
                      <div className="absolute right-2 top-8 z-20 w-40 rounded-2xl border border-neutral-400/50 bg-white text-xs shadow-[0_16px_40px_-24px_rgba(0,0,0,0.45)] dark:border-neutral-700 dark:bg-neutral-900">
                        <button
                          type="button"
                          onClick={(event) => handleRenameConversation(event, conversation)}
                          className="block w-full px-3 py-2 text-left text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-900"
                        >
                          Rename
                        </button>
                        <button
                          type="button"
                          onClick={(event) => handleDeleteConversation(event, conversation._id)}
                          className="block w-full px-3 py-2 text-left text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <NavLink
          to="/settings"
          onClick={handleGuardedNav}
          className={({ isActive }) =>
            `${baseNavItemClasses} ${navLayoutClasses} ${
              isActive
                ? 'bg-white text-neutral-950 ring-1 ring-neutral-200 dark:bg-neutral-900 dark:text-white dark:ring-neutral-800'
                : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 hover:text-neutral-950 dark:hover:bg-neutral-900 dark:hover:text-white'
            }`
          }
        >
          <LuSettings className="w-4 h-4" />
          {!collapsed && <span>Settings</span>}
        </NavLink>
      </nav>

      <div
        className={`shrink-0 border-t border-neutral-400/40 px-3 py-3 dark:border-neutral-800 ${
          collapsed && !isMobileOpen ? 'flex justify-center' : ''
        }`}
      >
        <SocialMediaLinks size="sm" className={collapsed && !isMobileOpen ? 'flex-col' : ''} />
      </div>

      {/* User section / Logout */}
      <div className="border-t border-neutral-400/40 px-3 py-3 dark:border-neutral-800">
        {user ? (
          <div
            className={`-m-2 flex cursor-pointer items-center rounded-2xl p-2 transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-900 ${
              collapsed ? 'flex-col-reverse justify-center gap-4' : 'flex-row justify-between'
            }`}
            onClick={() => navigate('/settings')}
            title="Click to open settings"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-950 text-xs font-semibold text-white dark:bg-white dark:text-neutral-950">
                {userInitials}
              </div>
              {!collapsed && (
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{user.name}</p>
                  <p className="text-xs text-neutral-500 truncate">
                    {user.department || 'Student'}
                  </p>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={(e) => handleLogout(e)}
              className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:hover:bg-neutral-900 dark:hover:text-white"
            >
              <LuLogOut className="w-4 h-4" />
              {!collapsed && <span>Logout</span>}
            </button>
          </div>
        ) : (
          !collapsed && (
            <p className="text-xs text-neutral-500 px-2">
              Log in to save conversations and project data.
            </p>
          )
        )}
      </div>
    </aside>
    <ProjectInfoModal isOpen={projectInfoOpen} onClose={closeProjectInfo} />
    </>
  );
};

export default Sidebar;

