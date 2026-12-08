import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { savedContentAPI } from '../api/api';
import { useNotify } from '../context/NotificationContext';
import { handleDownloadDocx } from '../utils/downloadUtils';
import {
  LuFileText,
  LuDownload,
  LuChevronDown,
  LuChevronRight,
  LuExternalLink,
  LuTrash2,
} from 'react-icons/lu';
import {
  REFERENCE_CATEGORY,
  categoryOrder,
  editorPathForCategory,
  isProjectLinkedCategory,
} from '../constants/savedContent';

const wordCountOf = (text) =>
  String(text || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

// Older documents only have savedAt; newer ones store lastModified.
const formatSavedAt = (item) => {
  const raw = item?.lastModified || item?.savedAt || item?.createdAt;
  const date = raw ? new Date(raw) : null;
  if (!date || Number.isNaN(date.getTime())) return 'just now';
  return `${date.toLocaleDateString()} ${date.toLocaleTimeString()}`;
};

const SavedContent = () => {
  const notify = useNotify();
  const [contents, setContents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState('');
  const [expandedItems, setExpandedItems] = useState({});
  const [deletingCategory, setDeletingCategory] = useState('');

  useEffect(() => {
    loadProjectAndContents();
  }, []);

  // The editor mirrors every save here, and the chat can save a section too, so
  // refresh when either side reports a change instead of showing a stale list.
  useEffect(() => {
    const refresh = () => {
      loadProjectAndContents({ silent: true });
    };
    window.addEventListener('projectContentChanged', refresh);
    window.addEventListener('savedContentChanged', refresh);
    return () => {
      window.removeEventListener('projectContentChanged', refresh);
      window.removeEventListener('savedContentChanged', refresh);
    };
  }, []);

  const loadProjectAndContents = async ({ silent = false } = {}) => {
    try {
      if (!silent) setLoading(true);
      setError(null);

      // Fetch all saved contents for the user, regardless of project
      const contentRes = await savedContentAPI.getSavedContents();
      setContents(contentRes.data.data || []);
    } catch (err) {
      console.error('Failed to load saved content:', err);
      setError('Failed to load saved content.');
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const toggleExpand = (category) => {
    setExpandedItems(prev => ({
      ...prev,
      [category]: !prev[category]
    }));
  };

  const handleDelete = async (item) => {
    const label = item.category;
    const confirmed = await notify.confirm(
      `Remove the saved ${label}? This deletes the saved copy, not the chapter in your project.`,
      { title: 'Remove saved content', danger: true, confirmText: 'Remove' }
    );
    if (!confirmed) return;

    try {
      setDeletingCategory(item.category);
      setError(null);
      await savedContentAPI.deleteSavedContent(item._id);
      setContents((prev) => prev.filter((entry) => entry.category !== item.category));
      setNotice(`${label} removed from saved content.`);
      // The editor may be open in another tab; let it refresh.
      window.dispatchEvent(new CustomEvent('savedContentChanged'));
    } catch (err) {
      console.error('Failed to delete saved content:', err);
      setError('Could not remove that section. Please try again.');
    } finally {
      setDeletingCategory('');
    }
  };

  const sortedContents = [...contents].sort((a, b) => {
    return categoryOrder(a.category) - categoryOrder(b.category);
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full bg-neutral-50 dark:bg-neutral-950">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error && !sortedContents.length) {
    return (
      <div className="flex items-center justify-center h-full bg-neutral-50 dark:bg-neutral-950 text-neutral-500">
        {error}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-neutral-50 dark:bg-neutral-950 overflow-hidden">
      <header className="bg-white dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-700 px-6 py-4">
        <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">Saved Content</h1>
        <p className="text-sm text-neutral-500">
          Your saved sections stay in sync with the project editor — open <strong>Edit project</strong> and they load automatically.
        </p>
      </header>

      <main className="flex-1 overflow-y-auto p-6">
        <div className="max-w-4xl mx-auto space-y-4">
          {notice ? (
            <div className="rounded-2xl bg-emerald-50 px-4 py-2 text-sm text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
              {notice}
            </div>
          ) : null}
          {error ? (
            <div className="rounded-2xl bg-red-50 px-4 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-200">
              {error}
            </div>
          ) : null}

          {sortedContents.length === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-700">
              <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <LuFileText className="w-8 h-8 text-neutral-400" />
              </div>
              <h3 className="text-lg font-medium text-neutral-900 dark:text-neutral-100 mb-2">No saved content yet</h3>
              <p className="text-neutral-500 max-w-sm mx-auto">
                When you're chatting with the AI, use the "Save" button to save specific sections here.
                Chapters and pages you edit in <strong>Edit project</strong> also appear here automatically.
              </p>
            </div>
          ) : (
            sortedContents.map((item) => {
              const editorPath = editorPathForCategory(item.category);
              return (
                <div
                  key={item._id || item.category}
                  className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-700 overflow-hidden transition-all hover:shadow-md"
                >
                  <div
                    className="flex items-center justify-between p-4 cursor-pointer bg-white dark:bg-neutral-900 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
                    onClick={() => toggleExpand(item.category)}
                  >
                    <div className="flex items-center gap-3">
                      <button className="text-neutral-400" aria-label={`Toggle ${item.category}`}>
                        {expandedItems[item.category] ? (
                          <LuChevronDown className="w-5 h-5" />
                        ) : (
                          <LuChevronRight className="w-5 h-5" />
                        )}
                      </button>
                      <div>
                        <h3 className="font-semibold text-neutral-900 dark:text-neutral-100">
                          {item.category}
                        </h3>
                        <p className="text-xs text-neutral-500">
                          Last saved: {formatSavedAt(item)} · {wordCountOf(item.content)} words
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2" onClick={e => e.stopPropagation()}>
                      {!isProjectLinkedCategory(item.category) ? (
                        <span
                          className="rounded-full border border-neutral-200 px-2 py-1 text-[11px] text-neutral-500 dark:border-neutral-700 dark:text-neutral-400"
                          title={`${REFERENCE_CATEGORY} is saved here only; it does not have a project editor page.`}
                        >
                          Saved only
                        </span>
                      ) : null}
                      {editorPath ? (
                        <Link
                          to={editorPath}
                          title={`Open ${item.category} in the editor`}
                          className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-neutral-600 hover:text-primary-600 hover:bg-primary-50 rounded-2xl transition-colors border border-neutral-200 dark:border-neutral-700"
                        >
                          <LuExternalLink className="w-3 h-3" />
                          Open
                        </Link>
                      ) : null}
                      <button
                        onClick={() => handleDownloadDocx(item.content, item.category)}
                        title={`Download ${item.category} as Word (.docx)`}
                        className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-neutral-600 hover:text-primary-600 hover:bg-primary-50 rounded-2xl transition-colors border border-neutral-200 dark:border-neutral-700"
                      >
                        <LuDownload className="w-3 h-3" />
                        DOCX
                      </button>
                      <button
                        onClick={() => handleDelete(item)}
                        disabled={deletingCategory === item.category}
                        title={`Remove the saved ${item.category}`}
                        className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 rounded-2xl transition-colors border border-neutral-200 disabled:opacity-50 dark:border-neutral-700 dark:hover:bg-red-950/30"
                      >
                        <LuTrash2 className="w-3 h-3" />
                        {deletingCategory === item.category ? 'Removing…' : 'Remove'}
                      </button>
                    </div>
                  </div>

                  {expandedItems[item.category] && (
                    <div className="border-t border-neutral-100 p-4 bg-neutral-50 dark:bg-neutral-950/50">
                      <div className="prose prose-sm max-w-none font-serif text-neutral-700 whitespace-pre-wrap">
                        {item.content}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </main>
    </div>
  );
};

export default SavedContent;
