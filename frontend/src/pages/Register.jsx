import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LuEye, LuEyeOff } from 'react-icons/lu';
import { useAuth } from '../context/AuthContext';
import { getUniversities, getFaculties, getDepartments } from '../constants/universities';
import PublicFooter from '../components/PublicFooter';
import ThemeToggle from '../components/ThemeToggle';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    university: '', // No default university - user must select
    faculty: '',
    department: ''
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
        navigate('/');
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
    <div className="relative flex h-screen w-full flex-col overflow-hidden bg-neutral-50 dark:bg-neutral-950">
      <div className="absolute right-4 top-4 z-10 sm:right-6">
        <ThemeToggle />
      </div>
      <main className="flex-1 min-h-0 overflow-y-auto overscroll-y-contain">
        <div className="flex justify-center py-12 px-4 pb-8 sm:px-6 lg:px-8">
          <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <Link
            to="/"
            className="avatar avatar-lg mx-auto bg-primary-900 dark:bg-neutral-100 inline-flex transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-600"
            aria-label="Go to FinalYearNG home"
          >
            <span className="text-white dark:text-neutral-900 font-bold text-xl">FY</span>
          </Link>
          <h2 className="mt-6 text-3xl font-extrabold text-neutral-900 dark:text-neutral-100">
            Create your account
          </h2>
          <p className="mt-2 text-center text-sm text-neutral-600 dark:text-neutral-400">
            Already have an account?{' '}
            <Link to="/signin" className="font-medium text-primary-600 hover:text-primary-500">
              Sign in here
            </Link>
          </p>
        </div>

        <form className="form-container mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="alert alert-error">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-neutral-700">
                Full Name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                className="input mt-1"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={handleChange}
              />
              <p className="mt-1 text-xs text-neutral-500">
                Your full name will be used for proper attribution in your academic project writing and reports.
              </p>
            </div>

            <div>
              <label htmlFor="university" className="block text-sm font-medium text-neutral-700">
                University
              </label>
              <select
                id="university"
                name="university"
                required
                className="input mt-1"
                value={formData.university}
                onChange={handleChange}
              >
                {getUniversities().map((university) => (
                  <option key={university} value={university}>
                    {university}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="faculty" className="block text-sm font-medium text-neutral-700">
                Faculty
              </label>
              <select
                id="faculty"
                name="faculty"
                required
                className="input mt-1"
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
              </select>
            </div>

            <div>
              <label htmlFor="department" className="block text-sm font-medium text-neutral-700">
                Department
              </label>
              <select
                id="department"
                name="department"
                required
                className="input mt-1"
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
              </select>
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-neutral-700">
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="input mt-1"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-neutral-700">
                Password
              </label>
              <div className="relative mt-1">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  className="input pr-10"
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={handleChange}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-neutral-500 hover:text-neutral-700"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <LuEyeOff className="w-5 h-5" /> : <LuEye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-neutral-700">
                Confirm Password
              </label>
              <div className="relative mt-1">
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  className="input pr-10"
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-neutral-500 hover:text-neutral-700"
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                >
                  {showConfirmPassword ? <LuEyeOff className="w-5 h-5" /> : <LuEye className="w-5 h-5" />}
                </button>
              </div>
            </div>
          </div>

          <div>
            <button
              type="submit"
              className="w-full btn btn-primary"
              disabled={loading}
            >
              {loading ? 'Creating account...' : 'Create account'}
            </button>
          </div>

          <div className="text-center">
            <Link to="/signin" className="text-sm text-primary-600 hover:text-primary-500">
              Already have an account? Sign in
            </Link>
          </div>
        </form>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
};

export default Register;
