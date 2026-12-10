import { useMemo, useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { facultiesFor, departmentsFor, institutionOptionsFor } from '../constants/topicBank/institutions';
import { AuthCombobox } from '../components/AuthPage';
import { isPlaceholderProfileValue } from '../utils/profile';
import { LuSave, LuUser, LuMail, LuBuilding, LuBookOpen, LuGraduationCap, LuTriangleAlert, LuTrash2, LuEye, LuEyeOff, LuSun, LuMoon, LuMonitor, LuX, LuShieldCheck } from 'react-icons/lu';
import { useTheme } from '../context/ThemeContext';
import SuccessModal from '../components/SuccessModal';
import DeleteAccountModal from '../components/DeleteAccountModal';
import { useNotify } from '../context/NotificationContext';

const displayAcademic = (value) => (isPlaceholderProfileValue(value) ? '' : value || '');

const withCurrent = (options, current) => {
  if (current && !options.includes(current)) return [current, ...options];
  return options;
};

const Settings = () => {
  const navigate = useNavigate();
  const { user, updateProfile, updatePassword, updatePrivacyPreference, deleteAccount } = useAuth();
  const { preference, setTheme } = useTheme();
  const notify = useNotify();
  const [loading, setLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [successModalContent, setSuccessModalContent] = useState({
    title: 'Profile Updated!',
    message: 'Your university, faculty, and department changes have been saved successfully.'
  });
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    university: displayAcademic(user?.university),
    faculty: displayAcademic(user?.faculty),
    department: displayAcademic(user?.department)
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  // Content-improvement preference. Kept in local state so the switch responds
  // immediately, and rolled back if the server rejects the change.
  const [improvementOptOut, setImprovementOptOut] = useState(Boolean(user?.contentImprovementOptOut));
  const [privacySaving, setPrivacySaving] = useState(false);
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });

  const universityOptions = useMemo(
    () => institutionOptionsFor(formData.university),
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

  useEffect(() => {
    setFormData({
      name: user?.name || '',
      email: user?.email || '',
      university: displayAcademic(user?.university),
      faculty: displayAcademic(user?.faculty),
      department: displayAcademic(user?.department)
    });
  }, [user]);

  // Keep the toggle in step when the cached user is refreshed elsewhere.
  useEffect(() => {
    setImprovementOptOut(Boolean(user?.contentImprovementOptOut));
  }, [user?.contentImprovementOptOut]);

  const handleImprovementToggle = async () => {
    if (privacySaving) return;

    const nextOptOut = !improvementOptOut;
    setImprovementOptOut(nextOptOut);
    setPrivacySaving(true);

    const result = await updatePrivacyPreference({ contentImprovementOptOut: nextOptOut });

    if (result.success) {
      notify.success(result.message, {
        title: nextOptOut ? 'Opted out' : 'Preference saved'
      });
    } else {
      // Put the switch back where it was; the server did not record the change.
      setImprovementOptOut(!nextOptOut);
      notify.error(result.message || 'Could not save your privacy preference');
    }

    setPrivacySaving(false);
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleUniversityChange = (value) => {
    setFormData(prev => {
      const nextFaculties = facultiesFor(value);
      const faculty = nextFaculties.includes(prev.faculty) ? prev.faculty : '';
      const nextDepartments = departmentsFor(value, faculty);
      const department = nextDepartments.includes(prev.department) ? prev.department : '';
      return { ...prev, university: value, faculty, department };
    });
  };

  const handleFacultyChange = (value) => {
    setFormData(prev => {
      const nextDepartments = departmentsFor(prev.university, value);
      const department = nextDepartments.includes(prev.department) ? prev.department : '';
      return { ...prev, faculty: value, department };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const result = await updateProfile({
      name: formData.name,
      department: formData.department,
      faculty: formData.faculty,
      university: formData.university
    });

    if (result.success) {
      setSuccessModalContent({
        title: 'Profile Updated!',
        message: 'Your university, faculty, and department changes have been saved successfully.'
      });
      setIsSuccessModalOpen(true);
    } else {
      notify.error(result.message || 'Failed to update profile');
    }

    setLoading(false);
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();

    if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
      notify.warning('Please fill in all password fields');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      notify.warning('New password must be at least 6 characters long');
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      notify.warning('New password and confirm password do not match');
      return;
    }

    setPasswordLoading(true);

    const result = await updatePassword({
      currentPassword: passwordData.currentPassword,
      newPassword: passwordData.newPassword
    });

    if (result.success) {
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
      setSuccessModalContent({
        title: 'Password Updated!',
        message: 'Your password has been changed successfully.'
      });
      setIsSuccessModalOpen(true);
    } else {
      notify.error(result.message || 'Failed to update password');
    }

    setPasswordLoading(false);
  };

  const handleDeleteAccount = async () => {
    setDeleteLoading(true);

    const result = await deleteAccount();

    if (result.success) {
      setIsDeleteModalOpen(false);
      notify.success('Your account has been deleted successfully.', {
        title: 'Account deleted'
      });
      navigate('/signin', { replace: true });
    } else {
      notify.error(result.message || 'Failed to delete account');
    }

    setDeleteLoading(false);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-4xl mx-auto p-6">
        <div className="mb-8 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-neutral-900 dark:text-neutral-100 mb-2">Settings</h1>
            <p className="text-neutral-600 dark:text-neutral-400">Manage your account settings and preferences</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/chat')}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white transition-colors"
            aria-label="Close settings and return to chat"
            title="Close"
          >
            <LuX className="h-5 w-5" />
          </button>
        </div>

        <div className="card mb-8">
          <h2 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100 mb-4">Appearance</h2>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-4">
            Choose how FinalYearNG looks on this device. Your choice is saved in your browser.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { id: 'light', label: 'Light', icon: LuSun },
              { id: 'dark', label: 'Dark', icon: LuMoon },
              { id: 'system', label: 'System', icon: LuMonitor },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setTheme(id)}
                className={`flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm font-medium transition-colors ${
                  preference === id
                    ? 'border-primary-500 bg-primary-50 text-primary-900 dark:border-neutral-400 dark:bg-neutral-800 dark:text-white'
                    : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden />
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="card mb-8">
          <h2 className="mb-4 flex items-center gap-2 text-xl font-semibold text-neutral-900 dark:text-neutral-100">
            <LuShieldCheck className="h-5 w-5" aria-hidden />
            Data and privacy
          </h2>
          <p className="mb-5 text-sm text-neutral-600 dark:text-neutral-400">
            We review topics, drafts and chats to make the workspace better: clearer topic
            framing, stronger prompts, and fewer drafts that need rewriting. Before any of
            that, your name, email, matric number and supervisor name are removed.
            Survey answers from your respondents are never used this way.
          </p>

          <div className="flex items-start justify-between gap-6 rounded-2xl border border-neutral-200 p-4 dark:border-neutral-700">
            <div>
              <p id="improvement-label" className="font-medium text-neutral-900 dark:text-neutral-100">
                Use my writing to improve FinalYearNG
              </p>
              <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                Turn this off and your projects, drafts and chats are excluded from that
                review. You keep every feature; only the improvement use stops.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={!improvementOptOut}
              aria-labelledby="improvement-label"
              onClick={handleImprovementToggle}
              disabled={privacySaving}
              className={`relative mt-1 inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-neutral-950 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:focus:ring-white dark:focus:ring-offset-neutral-900 ${
                improvementOptOut ? 'bg-neutral-300 dark:bg-neutral-700' : 'bg-neutral-950 dark:bg-white'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full shadow-sm transition-transform ${
                  improvementOptOut
                    ? 'translate-x-1 bg-white dark:bg-neutral-900'
                    : 'translate-x-6 bg-white dark:bg-neutral-950'
                }`}
              />
            </button>
          </div>

          <p className="mt-4 text-sm text-neutral-500 dark:text-neutral-400">
            {improvementOptOut
              ? 'You are opted out. Your work will not be reviewed to improve the product.'
              : 'You are opted in. Your work may be reviewed to improve the product.'}
            {' '}
            The details are in the{' '}
            <Link
              to="/privacy-policy"
              className="font-medium text-neutral-900 underline decoration-neutral-400 underline-offset-4 hover:decoration-neutral-900 dark:text-white dark:decoration-neutral-600 dark:hover:decoration-white"
            >
              Privacy Policy
            </Link>
            .
          </p>
        </div>

        <div className="card">
          <h2 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100 mb-6 flex items-center gap-2">
            <LuUser className="w-5 h-5" />
            Profile Information
          </h2>

          <form onSubmit={handleSubmit} className="space-y-6">
          {/* Name Field */}
          <div>
            <label htmlFor="name" className="label mb-2">
              Full Name *
            </label>
            <div className="relative">
              <LuUser className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-400" />
              <input
                type="text"
                id="name"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                className="input w-full pl-10 pr-4"
                placeholder="Enter your full name"
                required
              />
            </div>
          </div>

          {/* Email Field (Read-only) */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-neutral-700 mb-2">
              Email Address
            </label>
            <div className="relative">
              <LuMail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-400" />
              <input
                type="email"
                id="email"
                value={formData.email}
                className="input w-full pl-10 pr-4 bg-neutral-50 dark:bg-neutral-800 text-neutral-500 cursor-not-allowed"
                readOnly
              />
            </div>
            <p className="mt-1 text-sm text-neutral-500">Email cannot be changed</p>
          </div>

          {/* University Field */}
          <div>
            <label htmlFor="university" className="mb-2 flex items-center gap-2 text-sm font-medium text-neutral-700 dark:text-neutral-300">
              <LuBuilding className="h-5 w-5 text-neutral-400" aria-hidden />
              University (optional)
            </label>
            <AuthCombobox
              id="university"
              value={formData.university}
              options={universityOptions}
              onChange={handleUniversityChange}
              placeholder="Search or type your university"
              allowCustom
              customLabel="Add university"
            />
            <p className="mt-1 text-sm text-neutral-500">Search, type a name that is missing, or leave it blank.</p>
          </div>

          {/* Faculty Field */}
          <div>
            <label htmlFor="faculty" className="mb-2 flex items-center gap-2 text-sm font-medium text-neutral-700 dark:text-neutral-300">
              <LuBookOpen className="h-5 w-5 text-neutral-400" aria-hidden />
              Faculty (optional)
            </label>
            <AuthCombobox
              id="faculty"
              value={formData.faculty}
              options={facultyOptions}
              onChange={handleFacultyChange}
              placeholder={formData.university ? 'Search or type your faculty' : 'Select university first'}
              disabled={!formData.university}
              allowCustom
              customLabel="Add faculty"
            />
          </div>

          {/* Department Field */}
          <div>
            <label htmlFor="department" className="mb-2 flex items-center gap-2 text-sm font-medium text-neutral-700 dark:text-neutral-300">
              <LuGraduationCap className="h-5 w-5 text-neutral-400" aria-hidden />
              Department (optional)
            </label>
            <AuthCombobox
              id="department"
              value={formData.department}
              options={departmentOptions}
              onChange={(next) => handleInputChange('department', next)}
              placeholder={formData.faculty ? 'Search or type your department' : 'Select faculty first'}
              disabled={!formData.faculty}
              allowCustom
              customLabel="Add department"
            />
          </div>

          {/* Submit Button */}
          <div className="pt-4 border-t border-neutral-200">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 text-white font-medium rounded-2xl hover:bg-primary-700 focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Saving...
                </>
              ) : (
                <>
                  <LuSave className="w-4 h-4" />
                  Save Changes
                </>
              )}
            </button>
          </div>
          </form>
        </div>

        <div className="mt-8 card">
          <h2 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100 mb-6">
            Change Password
          </h2>

          <form onSubmit={handlePasswordChange} className="space-y-6">
            <div>
              <label htmlFor="currentPassword" className="block text-sm font-medium text-neutral-700 mb-2">
                Current Password
              </label>
              <div className="relative">
                <input
                  type={showPasswords.current ? 'text' : 'password'}
                  id="currentPassword"
                  value={passwordData.currentPassword}
                  onChange={(e) => setPasswordData((prev) => ({ ...prev, currentPassword: e.target.value }))}
                  className="w-full pl-4 pr-11 py-3 border border-neutral-300 rounded-3xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-colors"
                  placeholder="Enter your current password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPasswords((prev) => ({ ...prev, current: !prev.current }))}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-neutral-500 hover:text-neutral-700"
                  aria-label={showPasswords.current ? 'Hide current password' : 'Show current password'}
                >
                  {showPasswords.current ? <LuEyeOff className="w-5 h-5" /> : <LuEye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="newPassword" className="block text-sm font-medium text-neutral-700 mb-2">
                New Password
              </label>
              <div className="relative">
                <input
                  type={showPasswords.new ? 'text' : 'password'}
                  id="newPassword"
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData((prev) => ({ ...prev, newPassword: e.target.value }))}
                  className="w-full pl-4 pr-11 py-3 border border-neutral-300 rounded-3xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-colors"
                  placeholder="Enter your new password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPasswords((prev) => ({ ...prev, new: !prev.new }))}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-neutral-500 hover:text-neutral-700"
                  aria-label={showPasswords.new ? 'Hide new password' : 'Show new password'}
                >
                  {showPasswords.new ? <LuEyeOff className="w-5 h-5" /> : <LuEye className="w-5 h-5" />}
                </button>
              </div>
              <p className="mt-1 text-sm text-neutral-500">Password must be at least 6 characters long</p>
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-neutral-700 mb-2">
                Confirm New Password
              </label>
              <div className="relative">
                <input
                  type={showPasswords.confirm ? 'text' : 'password'}
                  id="confirmPassword"
                  value={passwordData.confirmPassword}
                  onChange={(e) => setPasswordData((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                  className="w-full pl-4 pr-11 py-3 border border-neutral-300 rounded-3xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-colors"
                  placeholder="Confirm your new password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPasswords((prev) => ({ ...prev, confirm: !prev.confirm }))}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-neutral-500 hover:text-neutral-700"
                  aria-label={showPasswords.confirm ? 'Hide confirm new password' : 'Show confirm new password'}
                >
                  {showPasswords.confirm ? <LuEyeOff className="w-5 h-5" /> : <LuEye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-neutral-200">
              <button
                type="submit"
                disabled={passwordLoading}
                className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 text-white font-medium rounded-2xl hover:bg-primary-700 focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {passwordLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Updating Password...
                  </>
                ) : (
                  <>
                    <LuSave className="w-4 h-4" />
                    Update Password
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/40 p-6">
          <h2 className="mb-3 flex items-center gap-2 text-xl font-semibold text-red-700">
            <LuTriangleAlert className="h-5 w-5" />
            Danger Zone
          </h2>
          <p className="mb-4 text-sm text-red-700">
            Deleting your account will permanently remove your profile, projects,
            saved content, and conversations from the platform.
          </p>
          <button
            type="button"
            onClick={() => setIsDeleteModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-2xl bg-red-600 px-5 py-3 font-medium text-white transition-colors hover:bg-red-700"
          >
            <LuTrash2 className="h-4 w-4" />
            Delete Account
          </button>
        </div>

        <SuccessModal
          isOpen={isSuccessModalOpen}
          onClose={() => setIsSuccessModalOpen(false)}
          title={successModalContent.title}
          message={successModalContent.message}
        />
        <DeleteAccountModal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          onConfirm={handleDeleteAccount}
          isDeleting={deleteLoading}
        />
      </div>
    </div>
  );
};

export default Settings;
