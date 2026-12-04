const KEY = 'fyng-project-info-return';

const emptyForm = {
  projectTopic: '',
  name: '',
  supervisorName: '',
  university: '',
  faculty: '',
  department: '',
};

const read = () => {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object') return null;
    return data;
  } catch {
    return null;
  }
};

const write = (data) => {
  sessionStorage.setItem(KEY, JSON.stringify(data));
};

export const PROJECT_INFO_RETURN_PATH = '/chat';

export const readProjectInfoReturn = () => read();

export const isAwaitingTopicPick = () => Boolean(read()?.active);

export const stashProjectInfoDraft = (form) => {
  write({
    active: true,
    reopen: false,
    picked: false,
    form: {
      projectTopic: form.projectTopic || '',
      name: form.name || '',
      supervisorName: form.supervisorName || '',
      university: form.university || '',
      faculty: form.faculty || '',
      department: form.department || '',
    },
  });
};

export const selectTopicForProjectInfo = ({ title, university, faculty, department }) => {
  const current = read() || {};
  const form = { ...emptyForm, ...(current.form || {}) };
  if (title) form.projectTopic = title;
  if (university) form.university = university;
  if (faculty) form.faculty = faculty;
  if (department) form.department = department;
  write({
    active: true,
    reopen: true,
    picked: true,
    form,
  });
};

export const reopenProjectInfo = () => {
  const current = read();
  if (!current) {
    write({ active: false, reopen: true, picked: false, form: { ...emptyForm } });
    return;
  }
  write({ ...current, reopen: true });
};

export const acknowledgeProjectInfoReturn = () => {
  const current = read();
  if (!current?.reopen) return;
  write({ ...current, active: false, reopen: false });
};

export const clearProjectInfoReturn = () => {
  sessionStorage.removeItem(KEY);
};

const DISMISS_KEY = 'fyng-project-info-dismissed';

export const dismissProjectInfoPrompt = () => {
  sessionStorage.setItem(DISMISS_KEY, '1');
};

export const projectInfoPromptDismissed = () => sessionStorage.getItem(DISMISS_KEY) === '1';
