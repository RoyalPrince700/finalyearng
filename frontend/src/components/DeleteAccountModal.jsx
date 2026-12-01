import { LuTriangleAlert, LuX } from 'react-icons/lu';

const DeleteAccountModal = ({ isOpen, onClose, onConfirm, isDeleting }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay backdrop-blur-sm p-4">
      <div className="modal-content w-full max-w-md overflow-hidden shadow-xl">
        <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-800 p-4">
          <h3 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">Delete Account</h3>
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="rounded-full p-1 text-neutral-400 transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-neutral-600 dark:hover:text-neutral-200 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <LuX className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-6">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/40">
              <LuTriangleAlert className="h-5 w-5 text-red-600" />
            </div>
            <div className="space-y-2">
              <p className="text-sm text-neutral-700 dark:text-neutral-300">
                This will permanently delete your account and remove your projects,
                saved content, and conversations.
              </p>
              <p className="text-sm font-medium text-red-600">
                This action cannot be undone.
              </p>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t border-neutral-100 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/80 p-4">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="btn btn-secondary px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="rounded-2xl bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isDeleting ? 'Deleting...' : 'Delete Account'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteAccountModal;
