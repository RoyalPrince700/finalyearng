import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { projectAPI } from '../api/api';
import { getUniversities, getFaculties, getDepartments } from '../constants/universities';
import { buildGeoContext } from '../utils/geoContext';
import { isPlaceholderProfileValue } from '../utils/profile';
import { AuthError, AuthField, AuthInput, AuthSelect, AuthSubmit } from './AuthPage';

const realValue = (value) => (isPlaceholderProfileValue(value) ? '' : value || '');

const CompleteProfile = () => {
  const { user, updateProfile } = useAuth();
  const [formData, setFormData] = useState({
    name: user?.name || '',
    university: realValue(user?.university),
    faculty: realValue(user?.faculty),
    department: realValue(user?.department),
    projectTopic: '',
  });
  const [availableFaculties, setAvailableFaculties] = useState([]);
  const [availableDepartments, setAvailableDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const faculties = getFaculties(formData.university);
    setAvailableFaculties(faculties);
    if (!faculties.includes(formData.faculty)) {
      setFormData((prev) => ({ ...prev, faculty: '', department: '' }));
    }
  }, [formData.university]);

  useEffect(() => {
    const departments = getDepartments(formData.university, formData.faculty);
    setAvailableDepartments(departments);
    if (!departments.includes(formData.department)) {
      setFormData((prev) => ({ ...prev, department: '' }));
    }
  }, [formData.university, formData.faculty]);

  const handleChange = (event) => {
    setFormData((prev) => ({
      ...prev,
      [event.target.name]: event.target.value,
    }));
  };

  const saveProjectTopic = async (topic, department, university) => {
    const response = await projectAPI.getProjects();
    const projects = response.data.data || [];
    const geoContext = buildGeoContext(university);
    const payload = {
      title: topic,
      topic,
      department,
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

    if (!name || !formData.university || !formData.faculty || !formData.department) {
      setError('Name, university, faculty and department are required');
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
          Google created the account. Add the same details as the signup form so topics and drafts match your university, faculty and department.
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

          <AuthField id="complete-university" label="University">
            <AuthSelect
              id="complete-university"
              name="university"
              required
              value={formData.university}
              onChange={handleChange}
            >
              <option value="">Select your university</option>
              {getUniversities().map((university) => (
                <option key={university} value={university}>
                  {university}
                </option>
              ))}
            </AuthSelect>
          </AuthField>

          <AuthField id="complete-faculty" label="Faculty">
            <AuthSelect
              id="complete-faculty"
              name="faculty"
              required
              value={formData.faculty}
              onChange={handleChange}
              disabled={!formData.university}
            >
              <option value="">Select your faculty</option>
              {availableFaculties.map((faculty) => (
                <option key={faculty} value={faculty}>
                  {faculty}
                </option>
              ))}
            </AuthSelect>
          </AuthField>

          <AuthField id="complete-department" label="Department">
            <AuthSelect
              id="complete-department"
              name="department"
              required
              value={formData.department}
              onChange={handleChange}
              disabled={!formData.faculty}
            >
              <option value="">Select your department</option>
              {availableDepartments.map((department) => (
                <option key={department} value={department}>
                  {department}
                </option>
              ))}
            </AuthSelect>
          </AuthField>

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
