import { useState, useEffect } from 'react';
import { savedContentAPI } from '../api/api';
import { useNotify } from '../context/NotificationContext';
import { LuX, LuInfo, LuCheck } from 'react-icons/lu';
import {
  SAVED_CATEGORIES,
  REFERENCE_CATEGORY,
  PRELIMINARY_CATEGORY,
} from '../constants/savedContent';

const SaveContentModal = ({ isOpen, onClose, projectId, contentToSave, preliminaryPage = '' }) => {
  const [selectedCategory, setSelectedCategory] = useState('');
  const [existingContents, setExistingContents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showOverwriteWarning, setShowOverwriteWarning] = useState(false);
  const notify = useNotify();

  useEffect(() => {
    if (isOpen) {
      loadSavedContents();
      setSelectedCategory('');
      setShowOverwriteWarning(false);
    }
  }, [isOpen, projectId]);

  const loadSavedContents = async () => {
    try {
      setLoading(true);
      // Pass the project when there is one so "Existing" reflects that project's
      // copy rather than an unrelated project's section.
      const response = await savedContentAPI.getSavedContents({ projectId });
      setExistingContents(response.data.data || []);
    } catch (error) {
      console.error('Failed to load saved contents:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCategorySelect = (category) => {
    setSelectedCategory(category);
    const exists = existingContents.some(item => item.category === category);
    setShowOverwriteWarning(exists);
  };

  const handleSave = async () => {
    if (!selectedCategory) return;

    try {
      setSaving(true);
      await savedContentAPI.saveContent({
        category: selectedCategory,
        content: contentToSave,
        projectId, // Optional: undefined/null is fine now
        // Tells the backend which preliminary page this text belongs to, so the
        // editor can pull it into the matching page.
        preliminaryPage: selectedCategory === PRELIMINARY_CATEGORY ? preliminaryPage : undefined
      });
      // Let an editor that is already open pull the new section in immediately.
      window.dispatchEvent(new CustomEvent('savedContentChanged'));
      onClose();
      notify.success('Content saved successfully!');
    } catch (error) {
      console.error('Failed to save content:', error);
      notify.error('Failed to save content. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay backdrop-blur-sm p-4">
      <div className="modal-content w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200 flex flex-col max-h-[90vh] shadow-xl">
        <div className="flex items-center justify-between p-4 border-b border-neutral-100 dark:border-neutral-800 flex-shrink-0">
          <h3 className="font-semibold text-lg text-neutral-900 dark:text-neutral-100">Save Content</h3>
          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 p-1 rounded-full transition-colors"
          >
            <LuX className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-4">
            Select a category to save this content to. It opens in the matching chapter or preliminary page of your project.
          </p>

          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            </div>
          ) : (
            <div className="space-y-2">
              {SAVED_CATEGORIES.map((category) => {
                const exists = existingContents.some(item => item.category === category);
                return (
                  <button
                    key={category}
                    onClick={() => handleCategorySelect(category)}
                    className={`w-full flex items-center justify-between py-2 px-3 rounded-2xl border text-left transition-all ${
                      selectedCategory === category
                        ? 'border-primary-500 bg-primary-50 dark:bg-neutral-800 ring-1 ring-primary-500 dark:ring-neutral-500'
                        : 'border-neutral-200 dark:border-neutral-700 hover:border-primary-200 dark:hover:border-neutral-600 hover:bg-neutral-50 dark:hover:bg-neutral-800'
                    }`}
                  >
                    <span className={`text-sm font-medium ${selectedCategory === category ? 'text-primary-900 dark:text-neutral-100' : 'text-neutral-700 dark:text-neutral-300'}`}>
                      {category}
                    </span>
                    {exists && (
                      <span className="text-xs bg-neutral-100 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400 px-2 py-1 rounded border border-neutral-200 dark:border-neutral-600">
                        Existing
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {selectedCategory === REFERENCE_CATEGORY ? (
            <p className="mt-3 text-xs text-neutral-500 dark:text-neutral-400">
              References are stored here only; they are not part of a chapter in the editor.
            </p>
          ) : null}

          {showOverwriteWarning && (
            <div className="mt-4 p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-2xl flex items-start gap-2 text-amber-800 dark:text-amber-200 text-xs">
              <LuInfo className="w-4 h-4 shrink-0 mt-0.5" />
              <p>
                Warning: Content for <strong>{selectedCategory}</strong> already exists. Saving will overwrite the existing content.
              </p>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-neutral-100 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/80 flex justify-end gap-3 flex-shrink-0">
          <button
            onClick={onClose}
            className="btn btn-ghost px-4 py-2 text-sm"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!selectedCategory || saving}
            className="btn btn-primary flex items-center gap-2 px-4 py-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? 'Saving...' : 'Save'}
            {!saving && <LuCheck className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SaveContentModal;
