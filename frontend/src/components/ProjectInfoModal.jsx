import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { LuSparkles, LuX } from 'react-icons/lu';
import { useAuth } from '../context/AuthContext';
import { projectAPI } from '../api/api';
import { generatedTopicPath } from '../constants/generatedTopicPages';
import { TOPIC_INDEX_PATH } from '../constants/projectTopics';
import { getDepartments, getFaculties, getUniversities } from '../constants/universities';
import { buildGeoContext } from '../utils/geoContext';
import { clearProjectInfoReturn, readProjectInfoReturn, stashProjectInfoDraft } from '../utils/projectInfoReturn';
import { isPlaceholderProfileValue, needsProfileSetup } from '../utils/profile';
import { AuthError, AuthField, AuthInput, AuthSelect, AuthSubmit, AuthTextarea } from './AuthPage';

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

  const universities = useMemo(() => withCurrent(getUniversities(), form.university), [form.university]);
  const faculties = useMemo(
    () => withCurrent(getFaculties(form.university), form.faculty),
    [form.university, form.faculty]
  );
  const departments = useMemo(
    () => withCurrent(getDepartments(form.university, form.faculty), form.department),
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
        const response = await projectAPI.getProjects();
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
      const nextFaculties = getFaculties(value);
      const faculty = nextFaculties.includes(prev.faculty) ? prev.faculty : '';
      const nextDepartments = getDepartments(value, faculty);
      const department = nextDepartments.includes(prev.department) ? prev.department : '';
      return { ...prev, university: value, faculty, department };
    });
  };

  const handleFaculty = (value) => {
    setForm((prev) => {
      const nextDepartments = getDepartments(prev.university, value);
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

    if (!name || !university || !faculty || !department) {
      setError('Add your name, university, faculty and department before saving.');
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
          department,
          ...(geoContext ? { geoContext } : {}),
        };
        if (projectId) {
          await projectAPI.updateProject(projectId, projectPayload);
        } else {
          await projectAPI.createProject(projectPayload);
        }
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
                Add your university, faculty and department when you can. Close this if you want to finish it later.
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

            <AuthField id="project-info-university" label="University">
              <AuthSelect
                id="project-info-university"
                value={form.university}
                onChange={(event) => handleUniversity(event.target.value)}
                disabled={saving}
                required
              >
                <option value="">Select your university</option>
                {universities.map((university) => (
                  <option key={university} value={university}>
                    {university}
                  </option>
                ))}
              </AuthSelect>
            </AuthField>

            <AuthField id="project-info-faculty" label="Faculty">
              <AuthSelect
                id="project-info-faculty"
                value={form.faculty}
                onChange={(event) => handleFaculty(event.target.value)}
                disabled={saving || !form.university}
                required
              >
                <option value="">{form.university ? 'Select your faculty' : 'Select university first'}</option>
                {faculties.map((faculty) => (
                  <option key={faculty} value={faculty}>
                    {faculty}
                  </option>
                ))}
              </AuthSelect>
            </AuthField>

            <AuthField id="project-info-department" label="Department">
              <AuthSelect
                id="project-info-department"
                value={form.department}
                onChange={(event) => updateField('department', event.target.value)}
                disabled={saving || !form.faculty}
                required
              >
                <option value="">{form.faculty ? 'Select your department' : 'Select faculty first'}</option>
                {departments.map((department) => (
                  <option key={department} value={department}>
                    {department}
                  </option>
                ))}
              </AuthSelect>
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
