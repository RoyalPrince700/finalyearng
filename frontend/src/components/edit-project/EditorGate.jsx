const EditorGate = ({ loading, emailLocked }) => {
  if (loading) {
    return (
      <div className="flex h-full items-center justify-center bg-white dark:bg-neutral-950">
        <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-neutral-950 dark:border-white" />
      </div>
    );
  }

  if (emailLocked) {
    return (
      <div className="flex h-full items-center justify-center bg-white px-6 text-center text-sm text-neutral-600 dark:bg-neutral-950 dark:text-neutral-300">
        Confirm your email to upload and edit your existing project chapters.
      </div>
    );
  }

  return null;
};

export default EditorGate;
