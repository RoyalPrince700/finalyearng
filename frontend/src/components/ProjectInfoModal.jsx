import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { LuSparkles, LuX } from 'react-icons/lu';
import { useAuth } from '../context/AuthContext';
import { projectAPI } from '../api/api';
import { generatedTopicPath } from '../constants/generatedTopicPages';
import { TOPIC_INDEX_PATH } from '../constants/projectTopics';
import { departmentsFor, facultiesFor, institutionOptionsFor } from '../constants/topicBank/institutions';
import { buildGeoContext } from '../utils/geoContext';
import { fetchProjectsShared, invalidateProjectCache } from '../utils/projectCache';
import { clearProjectInfoReturn, readProjectInfoReturn, stashProjectInfoDraft } from '../utils/projectInfoReturn';
import { isPlaceholderProfileValue, needsProfileSetup } from '../utils/profile';
import { AuthCombobox, AuthError, AuthField, AuthInput, AuthSubmit, AuthTextarea } from './AuthPage';

const present = (value) => {
  const text = String(value || '').trim();
  if (!text || isPlaceholderProfileValue(text)) return '';
  return text;
};

const withCurrent = (options, current) => {
  if (current && !options.includes(current)) return [current, ...options];
  return options;
};

const emptyForm = {
  projectTopic: '',
  name: '',
  supervisorName: '',
  university: '',
  faculty: '',
  department: '',
};

const ProjectInfoModal = ({ isOpen, onClose }) => {
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();
  const setupRequired = needsProfileSetup(user);
  const [form, setForm] = useState(emptyForm);
  const [projectId, setProjectId] = useState(null);
  const [projectsLoaded, setProjectsLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [broughtBack, setBroughtBack] = useState(false);

  const universities = useMemo(() => institutionOptionsFor(form.university), [form.university]);
  const faculties = useMemo(
    () => withCurrent(facultiesFor(form.university), form.faculty),
    [form.university, form.faculty]
  );
  const departments = useMemo(
    () => withCurrent(departmentsFor(form.university, form.faculty), form.department),
    [form.university, form.faculty, form.department]
  );

  useEffect(() => {
    if (!isOpen) return undefined;

    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !saving) onClose();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose, saving]);

  useEffect(() => {
    if (!isOpen || !user) return undefined;

    let cancelled = false;

    const pending = readProjectInfoReturn();
    const draft = pending?.form;

    setError('');
    setSaving(false);
    setProjectsLoaded(false);
    setProjectId(null);
    setBroughtBack(Boolean(pending?.reopen && pending?.picked && present(draft?.projectTopic)));
    setLoading(true);
    setForm({
      projectTopic: present(draft?.projectTopic),
      name: present(draft?.name) || present(user.name),
      supervisorName: present(draft?.supervisorName) || present(user.supervisorName),
      university: present(draft?.university) || present(user.university),
      faculty: present(draft?.faculty) || present(user.faculty),
      department: present(draft?.department) || present(user.department),
    });

    const loadTopic = async () => {
      try {
        const response = await fetchProjectsShared();
        const latest = (response.data.data || [])[0];
        if (cancelled) return;
        setProjectId(latest?._id || null);
        setForm((prev) => ({
          ...prev,
          projectTopic: present(draft?.projectTopic) || present(latest?.topic || latest?.title),
        }));
        setProjectsLoaded(true);
      } catch (loadError) {
        console.error('Failed to load project info:', loadError);
        if (!cancelled) {
          setError('Could not load your project topic. Close this and try again.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadTopic();

    return () => {
      cancelled = true;
    };
    // Load once each time the modal opens for this account.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, user?._id]);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleUniversity = (value) => {
    setForm((prev) => {
      const nextFaculties = facultiesFor(value);
      const faculty = nextFaculties.includes(prev.faculty) ? prev.faculty : '';
      const nextDepartments = departmentsFor(value, faculty);
      const department = nextDepartments.includes(prev.department) ? prev.department : '';
      return { ...prev, university: value, faculty, department };
    });
  };

  const handleFaculty = (value) => {
    setForm((prev) => {
      const nextDepartments = departmentsFor(prev.university, value);
      const department = nextDepartments.includes(prev.department) ? prev.department : '';
      return { ...prev, faculty: value, department };
    });
  };

  const handleSave = async (event) => {
    event.preventDefault();
    if (!projectsLoaded) {
      setError('Project info is still loading.');
      return;
    }

    const name = form.name.trim();
    const university = form.university.trim();
    const faculty = form.faculty.trim();
    const department = form.department.trim();
    const supervisorName = form.supervisorName.trim();
    const projectTopic = form.projectTopic.trim();

    if (!name) {
      setError('Add your name before saving.');
      return;
    }

    if (projectId && !projectTopic) {
      setError('Project topic cannot be empty.');
      return;
    }

    setSaving(true);
    setError('');

    const profileResult = await updateProfile({
      name,
      university,
      faculty,
      department,
      supervisorName,
    });

    if (!profileResult.success) {
      setError(profileResult.message || 'Could not save your project info.');
      setSaving(false);
      return;
    }

    try {
      if (projectTopic) {
        const geoContext = buildGeoContext(university);
        const projectPayload = {
          topic: projectTopic,
          title: projectTopic.slice(0, 200),
          department: department || 'Not provided',
          ...(geoContext ? { geoContext } : {}),
        };
        if (projectId) {
          await projectAPI.updateProject(projectId, projectPayload);
        } else {
          await projectAPI.createProject(projectPayload);
        }
        invalidateProjectCache();
        window.dispatchEvent(new CustomEvent('projectTopicRefresh'));
      }
      clearProjectInfoReturn();
      onClose();
    } catch (saveError) {
      console.error('Failed to save project topic:', saveError);
      setError(saveError.response?.data?.message || 'Your profile was saved, but the project topic could not be updated.');
    } finally {
      setSaving(false);
    }
  };

  const openGenerator = () => {
    stashProjectInfoDraft(form);
    let path = TOPIC_INDEX_PATH;
    if (form.university && form.faculty && form.department) {
      try {
        path = generatedTopicPath(form.university, form.department, { faculty: form.faculty });
      } catch {
        path = TOPIC_INDEX_PATH;
      }
    }
    navigate(path);
  };

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-neutral-950/40 p-4 dark:bg-black/55"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-info-dialog-title"
        className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-[2rem] border border-neutral-400/50 bg-neutral-100 p-5 shadow-2xl sm:p-8 dark:border-neutral-800 dark:bg-neutral-900"
      >
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h2 id="project-info-dialog-title" className="text-lg font-medium tracking-tight text-neutral-950 dark:text-white">
              Project info
            </h2>
            {broughtBack ? (
              <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                This topic is in the form. Add anything still missing, then save.
              </p>
            ) : setupRequired ? (
              <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                Add your name, university, faculty and department so topics and drafts match your course.
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-full p-2 text-neutral-500 hover:bg-neutral-200 hover:text-neutral-950 disabled:opacity-50 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
            aria-label="Close project info"
          >
            <LuX className="h-5 w-5" />
          </button>
        </div>

        {loading ? (
          <p className="text-sm italic text-neutral-400">Loading...</p>
        ) : (
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={openGenerator}
                  disabled={saving || !projectsLoaded}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-neutral-400/60 px-3 py-1.5 text-xs font-medium text-neutral-950 transition-colors hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-50 dark:border-neutral-700 dark:text-white dark:hover:bg-neutral-800"
                >
                  <LuSparkles className="h-3.5 w-3.5" aria-hidden />
                  Generate topic
                </button>
                <label htmlFor="project-info-topic" className="block text-sm font-medium text-neutral-950 dark:text-white">
                  Project topic
                </label>
              </div>
              <div className="mt-2">
                <AuthTextarea
                  id="project-info-topic"
                  rows={3}
                  value={form.projectTopic}
                  onChange={(event) => updateField('projectTopic', event.target.value)}
                  placeholder="Design and implementation of an online library system"
                  disabled={!projectsLoaded || saving}
                />
              </div>
            </div>

            <AuthField id="project-info-student" label="Student name">
              <AuthInput
                id="project-info-student"
                value={form.name}
                onChange={(event) => updateField('name', event.target.value)}
                maxLength={120}
                autoComplete="name"
                placeholder="Your full name"
                disabled={saving}
                required
              />
            </AuthField>

            <AuthField id="project-info-supervisor" label="Supervisor name">
              <AuthInput
                id="project-info-supervisor"
                value={form.supervisorName}
                onChange={(event) => updateField('supervisorName', event.target.value)}
                maxLength={120}
                placeholder="Dr. Ada Okafor"
                disabled={saving}
              />
            </AuthField>

            <AuthField
              id="project-info-university"
              label="University (optional)"
              hint="Search by name or acronym (e.g. UNILORIN), or type a name and choose Add if yours is missing."
            >
              <AuthCombobox
                id="project-info-university"
                value={form.university}
                options={universities}
                onChange={handleUniversity}
                placeholder="Search or add your university"
                disabled={saving}
                allowCustom
                customLabel="Add university"
              />
            </AuthField>

            <AuthField
              id="project-info-faculty"
              label="Faculty (optional)"
              hint="Search or type your faculty if it is not listed."
            >
              <AuthCombobox
                id="project-info-faculty"
                value={form.faculty}
                options={faculties}
                onChange={handleFaculty}
                placeholder={form.university ? 'Search or add your faculty' : 'Select university first'}
                disabled={saving || !form.university}
                allowCustom
                customLabel="Add faculty"
              />
            </AuthField>

            <AuthField
              id="project-info-department"
              label="Department (optional)"
              hint="Search or type your department if it is not listed."
            >
              <AuthCombobox
                id="project-info-department"
                value={form.department}
                options={departments}
                onChange={(next) => updateField('department', next)}
                placeholder={form.faculty ? 'Search or add your department' : 'Select faculty first'}
                disabled={saving || !form.faculty}
                allowCustom
                customLabel="Add department"
              />
            </AuthField>

            <AuthError>{error}</AuthError>
            <AuthSubmit loading={saving} disabled={!projectsLoaded} loadingLabel="Saving...">
              Save
            </AuthSubmit>
          </form>
        )}
      </div>
    </div>,
    document.body
  );
};

export default ProjectInfoModal;
