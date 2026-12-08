import { useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { projectAPI } from '../api/api';
import { INSTITUTIONS, facultiesFor, departmentsFor } from '../constants/topicBank/institutions';
import { buildGeoContext } from '../utils/geoContext';
import { isPlaceholderProfileValue } from '../utils/profile';
import { AuthCombobox, AuthError, AuthField, AuthInput, AuthSubmit } from './AuthPage';

const realValue = (value) => (isPlaceholderProfileValue(value) ? '' : value || '');
const UNIVERSITY_NAMES = INSTITUTIONS.map((institution) => institution.name);

const withCurrent = (options, current) => {
  if (current && !options.includes(current)) return [current, ...options];
  return options;
};

const CompleteProfile = () => {
  const { user, updateProfile } = useAuth();
  const [formData, setFormData] = useState({
    name: user?.name || '',
    university: realValue(user?.university),
    faculty: realValue(user?.faculty),
    department: realValue(user?.department),
    projectTopic: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [academicSkipped, setAcademicSkipped] = useState(false);

  const universityOptions = useMemo(
    () => withCurrent(UNIVERSITY_NAMES, formData.university),
    [formData.university]
  );
  const facultyOptions = useMemo(
    () => withCurrent(facultiesFor(formData.university), formData.faculty),
    [formData.university, formData.faculty]
  );
  const departmentOptions = useMemo(
    () => withCurrent(departmentsFor(formData.university, formData.faculty), formData.department),
    [formData.university, formData.faculty, formData.department]
  );

  const handleChange = (event) => {
    setFormData((prev) => ({
      ...prev,
      [event.target.name]: event.target.value,
    }));
  };

  const handleUniversity = (value) => {
    setAcademicSkipped(false);
    setFormData((prev) => {
      const nextFaculties = facultiesFor(value);
      const faculty = nextFaculties.includes(prev.faculty) ? prev.faculty : '';
      const nextDepartments = departmentsFor(value, faculty);
      const department = nextDepartments.includes(prev.department) ? prev.department : '';
      return { ...prev, university: value, faculty, department };
    });
  };

  const handleFaculty = (value) => {
    setAcademicSkipped(false);
    setFormData((prev) => {
      const nextDepartments = departmentsFor(prev.university, value);
      const department = nextDepartments.includes(prev.department) ? prev.department : '';
      return { ...prev, faculty: value, department };
    });
  };

  const skipAcademic = () => {
    setAcademicSkipped(true);
    setFormData((prev) => ({ ...prev, university: '', faculty: '', department: '' }));
  };

  const saveProjectTopic = async (topic, department, university) => {
    const response = await projectAPI.getProjects();
    const projects = response.data.data || [];
    const geoContext = buildGeoContext(university);
    const payload = {
      title: topic,
      topic,
      department: department || 'Not provided',
      ...(geoContext ? { geoContext } : {}),
    };

    if (projects.length > 0) {
      await projectAPI.updateProject(projects[0]._id, payload);
    } else {
      await projectAPI.createProject(payload);
    }

    window.dispatchEvent(new CustomEvent('projectTopicRefresh'));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    const name = formData.name.trim();
    const projectTopic = formData.projectTopic.trim();

    if (!name) {
      setError('Please add your name');
      setLoading(false);
      return;
    }

    if (name.length > 120) {
      setError('Name cannot be more than 120 characters');
      setLoading(false);
      return;
    }

    try {
      if (projectTopic) {
        await saveProjectTopic(projectTopic.slice(0, 200), formData.department, formData.university);
      }

      const result = await updateProfile({
        name,
        university: formData.university,
        faculty: formData.faculty,
        department: formData.department,
      });

      if (!result.success) {
        setError(result.message);
      }
    } catch (submitError) {
      setError(submitError.response?.data?.message || 'Could not save your details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full overflow-y-auto bg-white px-4 py-8 dark:bg-neutral-950 sm:px-6">
      <div className="mx-auto w-full max-w-xl">
        <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">Almost there</p>
        <h1 className="mt-2 text-3xl font-medium tracking-tight text-neutral-950 dark:text-white sm:text-4xl">
          Finish your account details.
        </h1>
        <p className="mt-3 text-sm leading-6 text-neutral-600 dark:text-neutral-300 sm:text-base">
          Google created the account. Add your name, and your university, faculty and department if you have them — you can search, type your own, or skip and add them later.
        </p>

        <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
          <AuthError>{error}</AuthError>

          <AuthField id="complete-email" label="Email address">
            <AuthInput id="complete-email" type="email" value={user?.email || ''} readOnly disabled />
          </AuthField>

          <AuthField
            id="complete-name"
            label="Full name"
            hint="Used for attribution in your project writing and reports."
          >
            <AuthInput
              id="complete-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              maxLength={120}
              placeholder="Enter your full name"
              value={formData.name}
              onChange={handleChange}
            />
          </AuthField>

          <AuthField
            id="complete-university"
            label="University (optional)"
            hint="Search the list or type your school name if it is missing."
          >
            <AuthCombobox
              id="complete-university"
              value={formData.university}
              options={universityOptions}
              onChange={handleUniversity}
              placeholder="Search or type your university"
              allowCustom
              customLabel="Add university"
            />
          </AuthField>

          <AuthField
            id="complete-faculty"
            label="Faculty (optional)"
            hint="Search or type your faculty if it is not listed."
          >
            <AuthCombobox
              id="complete-faculty"
              value={formData.faculty}
              options={facultyOptions}
              onChange={handleFaculty}
              placeholder={formData.university ? 'Search or type your faculty' : 'Select university first'}
              disabled={!formData.university}
              allowCustom
              customLabel="Add faculty"
            />
          </AuthField>

          <AuthField
            id="complete-department"
            label="Department (optional)"
            hint="Search or type your department if it is not listed."
          >
            <AuthCombobox
              id="complete-department"
              value={formData.department}
              options={departmentOptions}
              onChange={(next) => {
                setAcademicSkipped(false);
                setFormData((prev) => ({ ...prev, department: next }));
              }}
              placeholder={formData.faculty ? 'Search or type your department' : 'Select faculty first'}
              disabled={!formData.faculty}
              allowCustom
              customLabel="Add department"
            />
          </AuthField>

          <div className="-mt-1 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              {academicSkipped
                ? 'Skipped — you can add these later in Project info.'
                : 'You can skip these and add them later in Project info.'}
            </p>
            <button
              type="button"
              onClick={skipAcademic}
              className="rounded-full border border-neutral-400/60 px-3 py-1 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-200 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
            >
              Skip for now
            </button>
          </div>

          <AuthField
            id="complete-topic"
            label="Project topic (optional)"
            hint="Optional. If you already have a topic, it shows in the project topic bar."
          >
            <AuthInput
              id="complete-topic"
              name="projectTopic"
              type="text"
              maxLength={200}
              placeholder="Design and implementation of an online library system"
              value={formData.projectTopic}
              onChange={handleChange}
            />
          </AuthField>

          <AuthSubmit loading={loading} loadingLabel="Saving details...">
            Continue to chat
          </AuthSubmit>
        </form>
      </div>
    </div>
  );
};

export default CompleteProfile;
