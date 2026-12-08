import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import NotificationModal from '../components/NotificationModal';

const NotificationContext = createContext(null);

/**
 * App-wide replacement for window.alert / window.confirm / window.prompt.
 *
 *   const notify = useNotify();
 *
 *   notify.success('Profile saved.');
 *   await notify.error('Failed to update profile');
 *   if (!(await notify.confirm('Delete this item?', { danger: true }))) return;
 *   const name = await notify.prompt('Rename conversation', currentTitle);
 */
export const NotificationProvider = ({ children }) => {
  const [queue, setQueue] = useState([]);
  const idRef = useRef(0);
  const queueRef = useRef(queue);
  queueRef.current = queue;

  const open = useCallback(
    (config) =>
      new Promise((resolve) => {
        idRef.current += 1;
        setQueue((current) => [...current, { ...config, id: idRef.current, resolve }]);
      }),
    []
  );

  // Every request is queued so overlapping calls (e.g. a confirm inside a
  // loop) each resolve exactly once and only one dialog is visible at a time.
  const closeCurrent = useCallback((result) => {
    const pending = queueRef.current;
    if (!pending.length) return;
    setQueue(pending.slice(1));
    pending[0].resolve(result);
  }, []);

  const api = useMemo(() => {
    const notify = (message, options = {}, defaults = {}) =>
      open({
        kind: 'alert',
        tone: 'info',
        title: 'Notice',
        ...defaults,
        ...options,
        message,
      }).then(() => undefined);

    return {
      alert: (message, options = {}) => notify(message, options),
      info: (message, options = {}) =>
        notify(message, options, { tone: 'info', title: 'Heads up' }),
      success: (message, options = {}) =>
        notify(message, options, { tone: 'success', title: 'Success' }),
      error: (message, options = {}) =>
        notify(message, options, { tone: 'danger', title: 'Something went wrong' }),
      warning: (message, options = {}) =>
        notify(message, options, { tone: 'warning', title: 'Please note' }),
      confirm: (message, options = {}) =>
        open({
          kind: 'confirm',
          title: 'Please confirm',
          cancelText: 'Cancel',
          ...options,
          message,
          tone: options.danger ? 'danger' : options.tone || 'warning',
          confirmText: options.confirmText || (options.danger ? 'Delete' : 'Confirm'),
        }).then(Boolean),
      prompt: (message, defaultValue = '', options = {}) =>
        open({
          kind: 'prompt',
          tone: 'prompt',
          title: 'Enter a value',
          confirmText: 'Save',
          cancelText: 'Cancel',
          required: true,
          ...options,
          message,
          defaultValue,
        }).then((value) => (typeof value === 'string' ? value : null)),
      // Low-level escape hatch: pass a full config object.
      show: (config) => open(config),
    };
  }, [open]);

  const current = queue[0];

  const handleConfirm = useCallback(
    (value) => {
      const active = queueRef.current[0];
      if (!active) return;
      let result;
      if (active.kind === 'prompt') {
        result = typeof value === 'string' ? value : active.defaultValue ?? '';
      } else if (active.kind === 'confirm') {
        result = true;
      }
      closeCurrent(result);
    },
    [closeCurrent]
  );

  const handleCancel = useCallback(() => {
    const active = queueRef.current[0];
    if (!active) return;
    closeCurrent(active.kind === 'alert' ? undefined : active.kind === 'prompt' ? null : false);
  }, [closeCurrent]);

  // Resolve any pending dialogs if the provider ever unmounts.
  useEffect(
    () => () => {
      queueRef.current.forEach((item) => item.resolve(undefined));
    },
    []
  );

  return (
    <NotificationContext.Provider value={api}>
      {children}
      {current ? (
        <NotificationModal
          key={current.id}
          notification={current}
          onConfirm={handleConfirm}
          onCancel={handleCancel}
        />
      ) : null}
    </NotificationContext.Provider>
  );
};

export const useNotify = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotify must be used inside a NotificationProvider');
  }
  return context;
};

export default NotificationContext;
