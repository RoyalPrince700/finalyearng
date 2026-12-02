import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LuEye, LuEyeOff } from 'react-icons/lu';
import { useAuth } from '../context/AuthContext';
import { projectAPI } from '../api/api';
import { getUniversities, getFaculties, getDepartments } from '../constants/universities';
import { AuthError, AuthField, AuthInput, AuthPage, AuthSelect, AuthSubmit, AuthSwitch } from '../components/AuthPage';
import GoogleAuthButton from '../components/GoogleAuthButton';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    university: '', // No default university - user must select
    faculty: '',
    department: '',
    projectTopic: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [availableFaculties, setAvailableFaculties] = useState([]);
  const [availableDepartments, setAvailableDepartments] = useState([]);

  const { register } = useAuth();
  const navigate = useNavigate();

  // Populate faculties when university changes
  useEffect(() => {
    const faculties = getFaculties(formData.university);
    setAvailableFaculties(faculties);
    // Reset faculty and department when university changes
    if (!faculties.includes(formData.faculty)) {
      setFormData(prev => ({ ...prev, faculty: '', department: '' }));
    }
  }, [formData.university]);

  // Populate departments when faculty changes
  useEffect(() => {
    const departments = getDepartments(formData.university, formData.faculty);
    setAvailableDepartments(departments);
    // Reset department when faculty changes
    if (!departments.includes(formData.department)) {
      setFormData(prev => ({ ...prev, department: '' }));
    }
  }, [formData.university, formData.faculty]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      setLoading(false);
      return;
    }

    try {
      const result = await register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        university: formData.university,
        faculty: formData.faculty,
        department: formData.department
      });

      if (result.success) {
        const projectTopic = formData.projectTopic.trim().slice(0, 200);
        if (projectTopic) {
          try {
            await projectAPI.createProject({
              title: projectTopic,
              topic: projectTopic,
              department: formData.department,
            });
          } catch (topicError) {
            console.error('Failed to save project topic during signup:', topicError);
          }
        }
        navigate('/chat');
      } else {
        setError(result.message);
      }
    } catch (error) {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthPage
      eyebrow="Get started"
      title="Create your FinalYearNG account."
      description="Pick your institution, faculty and department so topics and drafts match your academic context."
      points={[
        { title: 'Department-aware topics', copy: 'Research ideas are filtered by your university, faculty and department.' },
        { title: 'Five-chapter drafts', copy: 'Structure Chapter 1 to 5 in the format Nigerian universities expect.' },
        { title: 'Free to start', copy: 'Create an account and begin generating topics, outlines and chapter drafts.' },
      ]}
    >
      <form className="space-y-5" onSubmit={handleSubmit}>
        <AuthError>{error}</AuthError>

        <GoogleAuthButton
          label="Sign up with Google"
          loadingLabel="Signing up with Google..."
          disabled={loading}
          onError={setError}
        />

        <div className="relative py-1">
          <div className="absolute inset-0 flex items-center" aria-hidden="true">
            <div className="w-full border-t border-neutral-400/50 dark:border-neutral-700" />
          </div>
          <div className="relative flex justify-center">
            <span className="bg-neutral-100 px-3 text-sm text-neutral-500 dark:bg-neutral-900 dark:text-neutral-400">Or sign up with email</span>
          </div>
        </div>

        <AuthField
          id="name"
          label="Full name"
          hint="Used for attribution in your project writing and reports."
        >
          <AuthInput
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            required
            placeholder="Enter your full name"
            maxLength={120}
            value={formData.name}
            onChange={handleChange}
          />
        </AuthField>

        <AuthField id="university" label="University">
          <AuthSelect
            id="university"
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

        <AuthField id="faculty" label="Faculty">
          <AuthSelect
            id="faculty"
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

        <AuthField id="department" label="Department">
          <AuthSelect
            id="department"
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
          id="projectTopic"
          label="Project topic (optional)"
          hint="Optional. If you already have a topic, it shows in the project topic bar."
        >
          <AuthInput
            id="projectTopic"
            name="projectTopic"
            type="text"
            maxLength={200}
            placeholder="Design and implementation of an online library system"
            value={formData.projectTopic}
            onChange={handleChange}
          />
        </AuthField>

        <AuthField id="email" label="Email address">
          <AuthInput
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@university.edu.ng"
            value={formData.email}
            onChange={handleChange}
          />
        </AuthField>

        <AuthField id="password" label="Password">
          <div className="relative">
            <AuthInput
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              required
              className="pr-12"
              placeholder="Create a password"
              value={formData.password}
              onChange={handleChange}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute inset-y-0 right-0 flex items-center rounded-full px-4 text-neutral-500 hover:text-neutral-950 dark:hover:text-white"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <LuEyeOff className="h-5 w-5" /> : <LuEye className="h-5 w-5" />}
            </button>
          </div>
        </AuthField>

        <AuthField id="confirmPassword" label="Confirm password">
          <div className="relative">
            <AuthInput
              id="confirmPassword"
              name="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              autoComplete="new-password"
              required
              className="pr-12"
              placeholder="Confirm your password"
              value={formData.confirmPassword}
              onChange={handleChange}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              className="absolute inset-y-0 right-0 flex items-center rounded-full px-4 text-neutral-500 hover:text-neutral-950 dark:hover:text-white"
              aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
            >
              {showConfirmPassword ? <LuEyeOff className="h-5 w-5" /> : <LuEye className="h-5 w-5" />}
            </button>
          </div>
        </AuthField>

        <AuthSubmit loading={loading} loadingLabel="Creating account...">
          Create account
        </AuthSubmit>

        <AuthSwitch to="/signin">Already have an account? Sign in</AuthSwitch>
      </form>
    </AuthPage>
  );
};

export default Register;
