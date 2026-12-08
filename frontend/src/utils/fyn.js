/**
 * Small event bridge so any launcher (navbar, sidebar, floating robot) can
 * open the FYN helper without threading state through every page.
 */
export const FYN_OPEN_EVENT = 'fyn:open';

export const openFyn = (question = '') => {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent(FYN_OPEN_EVENT, { detail: { question } })
  );
};
