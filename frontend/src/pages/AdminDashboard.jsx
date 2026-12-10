import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AdminSidebar from '../components/AdminSidebar';
import { AdminDirectoryCharts, AdminOverviewCharts } from '../components/admin/AdminCharts';
import { AdminUsageCharts, formatCompact, formatUsd } from '../components/admin/AdminUsageCharts';
import AdminTopicGeneratorStats from '../components/admin/AdminTopicGeneratorStats';
import AdminSocialPosts from '../components/admin/AdminSocialPosts';
import { adminAPI, helpAPI } from '../api/api';
import { useNotify } from '../context/NotificationContext';
import { knownDepartmentNames, knownFacultyNames, knownInstitutionNames } from '../constants/topicBank/institutions';
import {
  departmentDirectory,
  facultyDirectory,
  isPlaceholderAcademicValue,
  universityDirectory,
} from '../utils/adminStats';
import { LuSearch, LuBookOpen, LuBuilding2, LuGraduationCap, LuTrash2, LuCircleCheck, LuCircleAlert, LuBot, LuThumbsUp, LuThumbsDown } from 'react-icons/lu';

const USAGE_RANGES = [
  { id: 1, label: 'Today' },
  { id: 7, label: '7 days' },
  { id: 30, label: '30 days' },
  { id: 90, label: '90 days' },
];

const HELP_RANGES = [
  { id: 1, label: 'Today' },
  { id: 7, label: '7 days' },
  { id: 30, label: '30 days' },
  { id: 90, label: '90 days' },
  { id: 0, label: 'All time' },
];

const TOPIC_RANGES = [
  { id: 7, label: '7 days' },
  { id: 30, label: '30 days' },
  { id: 90, label: '90 days' },
];

const AdminDashboard = () => {
  const { user, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();
  const notify = useNotify();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  
  // Data States
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [usage, setUsage] = useState(null);
  const [usageDays, setUsageDays] = useState(7);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [isLoadingUsage, setIsLoadingUsage] = useState(false);
  const [usageError, setUsageError] = useState('');
  const [deletingUserId, setDeletingUserId] = useState(null);
  const [userQuery, setUserQuery] = useState('');

  // FYN help analytics
  const [helpStats, setHelpStats] = useState(null);
  const [helpDays, setHelpDays] = useState(30);
  const [helpFilter, setHelpFilter] = useState('all');
  const [isLoadingHelp, setIsLoadingHelp] = useState(false);
  const [helpError, setHelpError] = useState('');

  // Topic generator analytics
  const [topicStats, setTopicStats] = useState(null);
  const [topicDays, setTopicDays] = useState(30);
  const [isLoadingTopics, setIsLoadingTopics] = useState(false);
  const [topicError, setTopicError] = useState('');

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate('/signin');
    } else if (!loading && user?.role !== 'admin') {
      navigate('/chat');
    }
  }, [loading, isAuthenticated, user, navigate]);

  useEffect(() => {
    if (activeTab === 'usage') {
      loadUsage(usageDays);
      return;
    }
    if (activeTab === 'help') {
      loadHelp(helpDays);
      return;
    }
    if (activeTab === 'topics') {
      loadTopicStats(topicDays);
      return;
    }
    // Social is a static copy bank; it needs no request.
    if (activeTab === 'social') return;
    loadData();
  }, [activeTab]);

  useEffect(() => {
    if (activeTab !== 'usage') return;
    loadUsage(usageDays);
  }, [usageDays]);

  useEffect(() => {
    if (activeTab !== 'help') return;
    loadHelp(helpDays);
  }, [helpDays]);

  useEffect(() => {
    if (activeTab !== 'topics') return;
    loadTopicStats(topicDays);
  }, [topicDays]);

  const loadData = async () => {
    setIsLoadingData(true);
    try {
      const [usersRes, projectsRes] = await Promise.all([
        adminAPI.getAllUsers(),
        adminAPI.getAllProjects(),
      ]);
      setUsers(usersRes.data.data || []);
      setProjects(projectsRes.data.data || []);
    } catch (error) {
      console.error('Failed to load admin data:', error);
    } finally {
      setIsLoadingData(false);
    }
  };

  const loadUsage = async (days) => {
    setIsLoadingUsage(true);
    setUsageError('');
    try {
      const response = await adminAPI.getAiUsage(days);
      setUsage(response.data);
    } catch (error) {
      console.error('Failed to load AI usage:', error);
      setUsageError(error.response?.data?.message || 'Failed to load AI usage stats');
    } finally {
      setIsLoadingUsage(false);
    }
  };

  const loadHelp = async (days) => {
    setIsLoadingHelp(true);
    setHelpError('');
    try {
      const response = await helpAPI.getAnalytics(days);
      setHelpStats(response.data.data || null);
    } catch (error) {
      console.error('Failed to load FYN analytics:', error);
      setHelpError(error.response?.data?.message || 'Failed to load FYN analytics');
    } finally {
      setIsLoadingHelp(false);
    }
  };

  const loadTopicStats = async (days) => {
    setIsLoadingTopics(true);
    setTopicError('');
    try {
      const response = await adminAPI.getTopicGeneratorUsage(days);
      setTopicStats(response.data || null);
    } catch (error) {
      console.error('Failed to load topic generator usage:', error);
      setTopicError(error.response?.data?.message || 'Failed to load topic generator stats');
    } finally {
      setIsLoadingTopics(false);
    }
  };

  const updateUserRole = async (userId, newRole) => {
    try {
      await adminAPI.updateUserRole(userId, newRole);
      // Refresh user list
      const usersRes = await adminAPI.getAllUsers();
      setUsers(usersRes.data.data);
      notify.success('User role updated successfully');
    } catch (error) {
      console.error('Failed to update role:', error);
      notify.error('Failed to update user role');
    }
  };

  const deleteUser = async (target) => {
    if (target._id === user._id) return;

    const confirmed = await notify.confirm(
      `Delete ${target.name}? This permanently removes their account, projects, saved content, and conversations.`,
      { title: 'Delete user', danger: true, confirmText: 'Delete user' }
    );
    if (!confirmed) return;

    setDeletingUserId(target._id);
    try {
      await adminAPI.deleteUser(target._id);
      setUsers((current) => current.filter((u) => u._id !== target._id));
      setProjects((current) => current.filter((p) => p.user?._id !== target._id && p.user !== target._id));
    } catch (error) {
      console.error('Failed to delete user:', error);
      notify.error(error.response?.data?.message || 'Failed to delete user');
    } finally {
      setDeletingUserId(null);
    }
  };

  // Derived Data
  const knownFaculties = useMemo(() => knownFacultyNames(), []);
  const knownDepartments = useMemo(() => knownDepartmentNames(), []);
  const facultyRows = useMemo(() => facultyDirectory(users, knownFaculties), [users, knownFaculties]);
  const universityRows = useMemo(
    () => universityDirectory(users, knownInstitutionNames()),
    [users]
  );
  const customUniversityCount = universityRows.filter((row) => row.custom).length;
  const customFacultyCount = facultyRows.filter((row) => row.custom).length;
  const departmentRows = useMemo(
    () => departmentDirectory(users, projects, knownDepartments),
    [users, projects, knownDepartments]
  );
  const customDepartmentCount = departmentRows.filter((row) => row.custom).length;
  const academicLabel = (value) => (isPlaceholderAcademicValue(value) ? 'Not set' : value);
  const normalizedUserQuery = userQuery.trim().toLowerCase();
  const projectsByUserId = projects.reduce((map, project) => {
    const ownerId = project.user?._id || project.user;
    if (!ownerId) return map;
    const key = String(ownerId);
    const list = map.get(key) || [];
    list.push(project);
    map.set(key, list);
    return map;
  }, new Map());
  const filteredUsers = users.filter((account) => {
    if (!normalizedUserQuery) return true;
    if ((account.name || '').toLowerCase().includes(normalizedUserQuery)) return true;
    if ((account.email || '').toLowerCase().includes(normalizedUserQuery)) return true;
    const ownedProjects = projectsByUserId.get(String(account._id)) || [];
    return ownedProjects.some((project) => (project.topic || '').toLowerCase().includes(normalizedUserQuery));
  });

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#f5f5f7] text-[#6e6e73] dark:bg-neutral-950 dark:text-neutral-400">
        <p className="text-[15px]">Loading…</p>
      </div>
    );
  }

  const renderOverview = () => (
    <div className="space-y-10">
      <header>
        <p className="admin-eyebrow">Overview</p>
        <h1 className="admin-page-title mt-1">Dashboard</h1>
        <p className="admin-page-subtitle">
          Accounts, projects, and where students are signing up from.
        </p>
      </header>
      <AdminOverviewCharts users={users} projects={projects} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="admin-surface-flush">
          <div className="border-b border-black/[0.06] px-5 py-4 dark:border-white/[0.08]">
            <h3 className="text-[15px] font-semibold tracking-tight text-[#1d1d1f] dark:text-white">Recent users</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {users.slice(0, 5).map((u) => (
                  <tr key={u._id}>
                    <td className="font-medium">{u.name}</td>
                    <td className="capitalize text-[#6e6e73] dark:text-neutral-400">{u.role}</td>
                    <td className="text-[#6e6e73] dark:text-neutral-400">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="admin-surface-flush">
          <div className="border-b border-black/[0.06] px-5 py-4 dark:border-white/[0.08]">
            <h3 className="text-[15px] font-semibold tracking-tight text-[#1d1d1f] dark:text-white">Recent projects</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Topic</th>
                  <th>User</th>
                </tr>
              </thead>
              <tbody>
                {projects.slice(0, 5).map((p) => (
                  <tr key={p._id}>
                    <td className="max-w-xs truncate font-medium" title={p.topic}>
                      {p.topic}
                    </td>
                    <td className="text-[#6e6e73] dark:text-neutral-400">{p.user?.name || 'Unknown'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );

  const renderUsers = () => (
    <div className="space-y-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <header>
          <p className="admin-eyebrow">Directory</p>
          <h1 className="admin-page-title mt-1">Users</h1>
          <p className="admin-page-subtitle">
            {normalizedUserQuery
              ? `${filteredUsers.length} of ${users.length} users`
              : `${users.length} users`}
          </p>
        </header>
        <form role="search" className="w-full sm:max-w-sm" onSubmit={(event) => event.preventDefault()}>
          <label htmlFor="admin-user-search" className="sr-only">
            Search users by name, email, or topic
          </label>
          <div className="flex h-10 items-center gap-2 rounded-[12px] border border-black/[0.08] bg-white px-3.5 dark:border-white/10 dark:bg-neutral-900">
            <LuSearch className="h-4 w-4 shrink-0 text-[#6e6e73]" aria-hidden />
            <input
              id="admin-user-search"
              type="search"
              value={userQuery}
              onChange={(event) => setUserQuery(event.target.value)}
              placeholder="Search name, email, or topic"
              autoComplete="off"
              className="h-full w-full border-0 bg-transparent text-[13px] text-[#1d1d1f] placeholder:text-[#86868b] focus:outline-none focus:ring-0 dark:text-white"
            />
          </div>
        </form>
      </div>

      <div className="admin-surface-flush">
        <div className="overflow-x-auto">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Verified</th>
                <th>University / Faculty / Dept</th>
                <th>Role</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="!py-12 text-center text-[#6e6e73]">
                    {normalizedUserQuery
                      ? 'No users match that name, email, or topic.'
                      : 'No users yet.'}
                  </td>
                </tr>
              ) : filteredUsers.map((u) => {
                const matchedTopics = normalizedUserQuery
                  ? (projectsByUserId.get(String(u._id)) || [])
                      .filter((project) => (project.topic || '').toLowerCase().includes(normalizedUserQuery))
                      .map((project) => project.topic)
                  : [];
                return (
                  <tr key={u._id}>
                    <td className="font-medium">
                      <div className="flex flex-col">
                        <span>{u.name}</span>
                        {matchedTopics.length > 0 && (
                          <span className="mt-1 text-[11px] font-normal text-[#6e6e73]">
                            {matchedTopics.slice(0, 2).join(' · ')}
                            {matchedTopics.length > 2 ? ` · +${matchedTopics.length - 2} more` : ''}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="text-[#6e6e73] dark:text-neutral-400">{u.email}</td>
                    <td>
                      {u.emailVerified ? (
                        <span className="admin-chip-accent">
                          <LuCircleCheck className="h-3.5 w-3.5" aria-hidden />
                          Verified
                        </span>
                      ) : (
                        <span className="admin-chip-warn">
                          <LuCircleAlert className="h-3.5 w-3.5" aria-hidden />
                          Not verified
                        </span>
                      )}
                    </td>
                    <td className="text-[#6e6e73] dark:text-neutral-400">
                      <div className="flex flex-col">
                        <span className="text-[12px] font-medium text-[#1d1d1f] dark:text-white">
                          {academicLabel(u.university)}
                        </span>
                        <span>{academicLabel(u.faculty)}</span>
                        <span className="text-[11px] text-[#86868b]">{academicLabel(u.department)}</span>
                      </div>
                    </td>
                    <td>
                      <span className="admin-chip capitalize">{u.role}</span>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <select
                          value={u.role}
                          onChange={(e) => updateUserRole(u._id, e.target.value)}
                          className="rounded-[8px] border border-black/[0.08] bg-white px-2 py-1 text-[12px] outline-none focus:border-black/20 dark:border-white/10 dark:bg-neutral-900"
                          disabled={u._id === user._id}
                        >
                          <option value="student">Student</option>
                          <option value="lecturer">Lecturer</option>
                          <option value="admin">Admin</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => deleteUser(u)}
                          disabled={u._id === user._id || deletingUserId === u._id}
                          title={u._id === user._id ? 'You cannot delete your own account' : 'Delete user'}
                          className="inline-flex items-center gap-1 rounded-[8px] px-2 py-1 text-[12px] font-medium text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-red-950/40"
                        >
                          <LuTrash2 className="h-3.5 w-3.5" />
                          {deletingUserId === u._id ? 'Deleting…' : 'Delete'}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderProjects = () => (
    <div className="space-y-8">
      <header>
        <p className="admin-eyebrow">Directory</p>
        <h1 className="admin-page-title mt-1">Projects</h1>
        <p className="admin-page-subtitle">{projects.length} project topics across the platform.</p>
      </header>
      <div className="admin-surface-flush">
        <div className="overflow-x-auto">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Topic</th>
                <th>Student</th>
                <th>Department</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((p) => (
                <tr key={p._id}>
                  <td className="max-w-md truncate font-medium" title={p.topic}>{p.topic}</td>
                  <td className="text-[#6e6e73] dark:text-neutral-400">{p.user?.name || 'Unknown'}</td>
                  <td className="text-[#6e6e73] dark:text-neutral-400">{p.department}</td>
                  <td className="text-[#6e6e73] dark:text-neutral-400">{new Date(p.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderFaculties = () => (
    <div className="space-y-8">
      <header>
        <p className="admin-eyebrow">Directory</p>
        <h1 className="admin-page-title mt-1">Faculties & departments</h1>
        <p className="admin-page-subtitle">
          Counts come from account profiles and project info. Entries students add in signup or Project info
          (including custom universities, faculties and departments) appear here and are marked Custom.
        </p>
      </header>
      <AdminDirectoryCharts users={users} projects={projects} />
      <div className="admin-surface p-5">
        <h3 className="text-[15px] font-semibold tracking-tight text-[#1d1d1f] dark:text-white">
          Universities on accounts
          <span className="ml-2 text-[13px] font-medium text-[#6e6e73]">{universityRows.length}</span>
          {customUniversityCount > 0 ? (
            <span className="ml-2 text-[13px] font-medium text-[#6e6e73]">
              · {customUniversityCount} added by students
            </span>
          ) : null}
        </h3>
        {universityRows.length === 0 ? (
          <p className="mt-4 text-[13px] text-[#6e6e73]">No universities on accounts yet.</p>
        ) : (
          <ul className="mt-3 space-y-0.5">
            {universityRows.map((row) => (
              <li key={row.name} className="flex items-center justify-between gap-3 rounded-[10px] px-2 py-2 hover:bg-black/[0.02] dark:hover:bg-white/[0.03]">
                <span className="flex min-w-0 items-center gap-2.5 text-[13px]">
                  <LuBuilding2 className="h-4 w-4 shrink-0 text-[#86868b]" />
                  <span className="truncate font-medium text-[#1d1d1f] dark:text-white">{row.name}</span>
                  {row.custom ? (
                    <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
                      Custom
                    </span>
                  ) : null}
                </span>
                <span className="text-[13px] tabular-nums text-[#6e6e73]">{row.value}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="admin-surface p-5">
          <h3 className="text-[15px] font-semibold tracking-tight text-[#1d1d1f] dark:text-white">
            Active faculties
            <span className="ml-2 text-[13px] font-medium text-[#6e6e73]">{facultyRows.length}</span>
            {customFacultyCount > 0 ? (
              <span className="ml-2 text-[13px] font-medium text-[#6e6e73]">
                · {customFacultyCount} added by students
              </span>
            ) : null}
          </h3>
          {facultyRows.length === 0 ? (
            <p className="mt-4 text-[13px] text-[#6e6e73]">No faculties on accounts yet.</p>
          ) : (
            <ul className="mt-3 space-y-0.5">
              {facultyRows.map((row) => (
                <li key={row.name} className="flex items-center justify-between gap-3 rounded-[10px] px-2 py-2 hover:bg-black/[0.02] dark:hover:bg-white/[0.03]">
                  <span className="flex min-w-0 items-center gap-2.5 text-[13px]">
                    <LuGraduationCap className="h-4 w-4 shrink-0 text-[#86868b]" />
                    <span className="truncate font-medium text-[#1d1d1f] dark:text-white">{row.name}</span>
                    {row.custom ? (
                      <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
                        Custom
                      </span>
                    ) : null}
                  </span>
                  <span className="text-[13px] tabular-nums text-[#6e6e73]">{row.value}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="admin-surface p-5">
          <h3 className="text-[15px] font-semibold tracking-tight text-[#1d1d1f] dark:text-white">
            Active departments
            <span className="ml-2 text-[13px] font-medium text-[#6e6e73]">{departmentRows.length}</span>
            {customDepartmentCount > 0 ? (
              <span className="ml-2 text-[13px] font-medium text-[#6e6e73]">
                · {customDepartmentCount} added by students
              </span>
            ) : null}
          </h3>
          {departmentRows.length === 0 ? (
            <p className="mt-4 text-[13px] text-[#6e6e73]">No departments on accounts or projects yet.</p>
          ) : (
            <ul className="mt-3 space-y-0.5">
              {departmentRows.map((row) => (
                <li key={row.fullName} className="flex items-center justify-between gap-3 rounded-[10px] px-2 py-2 hover:bg-black/[0.02] dark:hover:bg-white/[0.03]">
                  <span className="flex min-w-0 items-center gap-2.5 text-[13px]">
                    <LuBookOpen className="h-4 w-4 shrink-0 text-[#86868b]" />
                    <span className="truncate font-medium text-[#1d1d1f] dark:text-white">{row.fullName}</span>
                    {row.custom ? (
                      <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
                        Custom
                      </span>
                    ) : null}
                  </span>
                  <span className="shrink-0 text-[12px] tabular-nums text-[#6e6e73]">
                    {row.users} users · {row.projects} projects
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );

  const renderUsage = () => {
    const byUser = usage?.byUser || [];
    const topTokens = byUser[0]?.totalTokens || 0;

    return (
      <div className="space-y-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <header className="max-w-2xl">
            <p className="admin-eyebrow">Usage</p>
            <h1 className="admin-page-title mt-1">AI consumption</h1>
            <p className="admin-page-subtitle">
              Volume, spend, cache efficiency, and who drives the most usage.
              {usage?.window ? ` Window ${usage.window.from} → ${usage.window.to} (${usage.timezone}).` : ''}
            </p>
          </header>
          <div className="admin-seg" role="group" aria-label="Usage range">
            {USAGE_RANGES.map((range) => (
              <button
                key={range.id}
                type="button"
                aria-pressed={usageDays === range.id}
                onClick={() => setUsageDays(range.id)}
                className={`admin-seg-btn ${usageDays === range.id ? 'admin-seg-btn-active' : ''}`}
              >
                {range.label}
              </button>
            ))}
          </div>
        </div>

        {usage ? (
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ['Tokens', formatCompact(usage.totals?.totalTokens)],
              ['Requests', formatCompact(usage.totals?.requests)],
              ['Spend', formatUsd(usage.deepseekSpend?.windowUsd)],
              ['Active users', usage.totals?.activeUsers || 0],
            ].map(([label, value]) => (
              <div key={label} className="admin-metric">
                <dt className="admin-metric-label">{label}</dt>
                <dd className="admin-metric-value !text-[28px]">{value}</dd>
              </div>
            ))}
          </dl>
        ) : null}

        {usageError ? (
          <div className="rounded-[14px] border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
            {usageError}
          </div>
        ) : null}

        {isLoadingUsage && !usage ? (
          <div className="py-16 text-center text-[15px] text-[#6e6e73]">Loading usage…</div>
        ) : (
          <>
            <AdminUsageCharts usage={usage} />

            <section className="space-y-5">
              <div className="border-b border-black/[0.06] pb-4 dark:border-white/[0.08]">
                <p className="admin-eyebrow">Directory</p>
                <h3 className="admin-section-title mt-1">Users by usage</h3>
                <p className="mt-1.5 text-[14px] text-[#6e6e73] dark:text-neutral-400">
                  Sorted by total tokens. DeepSeek spend for the window is {formatUsd(usage?.deepseekSpend?.windowUsd)}.
                </p>
              </div>

              <div className="admin-surface-flush">
                <div className="border-b border-black/[0.06] px-5 py-3 dark:border-white/[0.08]">
                  <p className="text-[12px] text-[#6e6e73]">
                    Ranked consumers · share bar is relative to the top user
                  </p>
                </div>
                <div className="overflow-x-auto">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>User</th>
                        <th>Requests</th>
                        <th>Tokens</th>
                        <th>Share</th>
                        <th>Providers</th>
                        <th>Last request</th>
                      </tr>
                    </thead>
                    <tbody>
                      {byUser.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="!py-12 text-center text-[#6e6e73]">
                            No user-attributed AI requests in this range.
                          </td>
                        </tr>
                      ) : (
                        byUser.map((row) => {
                          const share = topTokens > 0 ? Math.round((row.totalTokens / topTokens) * 100) : 0;
                          return (
                            <tr key={String(row.userId)}>
                              <td>
                                <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-black/[0.04] text-[12px] font-semibold tabular-nums text-[#1d1d1f] dark:bg-white/[0.08] dark:text-white">
                                  {row.rank}
                                </span>
                              </td>
                              <td>
                                <div className="flex flex-col">
                                  <span className="font-medium">{row.name}</span>
                                  <span className="text-[12px] text-[#6e6e73]">{row.email}</span>
                                  {(row.department || row.university) && (
                                    <span className="mt-0.5 text-[11px] text-[#86868b]">
                                      {[row.department, row.university].filter(Boolean).join(' · ')}
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td className="tabular-nums text-[#6e6e73] dark:text-neutral-300">
                                {row.requests}
                                {row.errorRequests > 0 ? (
                                  <span className="ml-1 text-[11px] text-red-500">{row.errorRequests} err</span>
                                ) : null}
                              </td>
                              <td>
                                <div className="font-semibold tabular-nums">{formatCompact(row.totalTokens)}</div>
                                <div className="mt-0.5 text-[11px] tabular-nums text-[#6e6e73]">
                                  {formatCompact(row.inputTokens)} in · {formatCompact(row.outputTokens)} out
                                </div>
                              </td>
                              <td className="min-w-[9rem]">
                                <div className="flex items-center gap-2">
                                  <div className="h-1 flex-1 overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/10">
                                    <div
                                      className="h-full rounded-full bg-[#1d1d1f] dark:bg-white"
                                      style={{ width: `${share}%` }}
                                    />
                                  </div>
                                  <span className="w-9 text-right text-[11px] tabular-nums text-[#6e6e73]">{share}%</span>
                                </div>
                              </td>
                              <td>
                                <div className="flex flex-wrap gap-1.5">
                                  <span className="admin-chip">G {row.geminiRequests}</span>
                                  <span className="admin-chip">D {row.deepseekRequests}</span>
                                  <span className="admin-chip-accent">C {row.cacheRequests}</span>
                                </div>
                              </td>
                              <td className="text-[#6e6e73]">
                                {row.lastRequestAt ? new Date(row.lastRequestAt).toLocaleString() : '—'}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          </>
        )}
      </div>
    );
  };

  const renderTopicGenerator = () => (
    <div className="space-y-10">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <header className="max-w-2xl">
          <p className="admin-eyebrow">Topic generator</p>
          <h1 className="admin-page-title mt-1">What students generate</h1>
          <p className="admin-page-subtitle">
            Generations, topics, and the universities, faculties and departments behind them.
            {topicStats?.window
              ? ` Window ${topicStats.window.from} → ${topicStats.window.to} (${topicStats.timezone}).`
              : ''}
          </p>
        </header>
        <div className="admin-seg" role="group" aria-label="Topic generator range">
          {TOPIC_RANGES.map((range) => (
            <button
              key={range.id}
              type="button"
              aria-pressed={topicDays === range.id}
              onClick={() => setTopicDays(range.id)}
              className={`admin-seg-btn ${topicDays === range.id ? 'admin-seg-btn-active' : ''}`}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      {topicError ? (
        <div className="rounded-[14px] border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
          {topicError}
        </div>
      ) : null}

      {isLoadingTopics && !topicStats ? (
        <div className="py-16 text-center text-[15px] text-[#6e6e73]">Loading topic generator stats…</div>
      ) : (
        <AdminTopicGeneratorStats stats={topicStats} />
      )}
    </div>
  );

  const renderHelp = () => {
    const totals = helpStats?.totals || {};
    const topQuestions = helpStats?.topQuestions || [];
    const topArticles = helpStats?.topArticles || [];
    const daily = (helpStats?.daily || []).slice(-60);
    const recent = (helpStats?.recent || []).filter((row) => (
      helpFilter === 'unanswered' ? !row.matched : true
    ));
    const unmatchedRecent = helpStats?.unmatchedRecent || [];

    const maxDaily = Math.max(1, ...daily.map((day) => day.count));
    const peakAsk = Math.max(1, ...topQuestions.map((row) => row.count));
    const peakGuide = Math.max(1, ...topArticles.map((row) => row.count));

    const metrics = [
      ['Questions asked', totals.asked ?? 0],
      ['Answer rate', `${totals.answerRate ?? 0}%`],
      ['Not answered', totals.unmatched ?? 0],
      ['Helpful yes', totals.helpful ?? 0],
      ['Helpful no', totals.notHelpful ?? 0],
      ['Helpful rate', `${totals.helpfulRate ?? 0}%`],
    ];

    return (
      <div className="space-y-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <header className="max-w-2xl">
            <p className="admin-eyebrow">FYN</p>
            <h1 className="admin-page-title mt-1">Help analytics</h1>
            <p className="admin-page-subtitle">
              What students ask FYN, which guides answer them, and whether the answer helped.
              {totals.votes ? ` Helpful rate is based on ${totals.votes} vote${totals.votes === 1 ? '' : 's'}.` : ''}
            </p>
          </header>
          <div className="admin-seg" role="group" aria-label="Help range">
            {HELP_RANGES.map((range) => (
              <button
                key={range.id}
                type="button"
                aria-pressed={helpDays === range.id}
                onClick={() => setHelpDays(range.id)}
                className={`admin-seg-btn ${helpDays === range.id ? 'admin-seg-btn-active' : ''}`}
              >
                {range.label}
              </button>
            ))}
          </div>
        </div>

        {helpError ? (
          <div className="rounded-[14px] border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
            {helpError}
          </div>
        ) : null}

        {isLoadingHelp && !helpStats ? (
          <div className="py-16 text-center text-[15px] text-[#6e6e73]">Loading FYN analytics…</div>
        ) : (
          <>
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {metrics.map(([label, value]) => (
                <div key={label} className="admin-metric">
                  <dt className="admin-metric-label">{label}</dt>
                  <dd className="admin-metric-value !text-[28px]">{value}</dd>
                </div>
              ))}
            </dl>

            {daily.length ? (
              <section className="admin-surface p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-[15px] font-semibold tracking-tight text-[#1d1d1f] dark:text-white">
                    Questions per day
                  </h3>
                  <p className="text-[12px] text-[#6e6e73] dark:text-neutral-400">
                    Peak day: {maxDaily} question{maxDaily === 1 ? '' : 's'}
                  </p>
                </div>
                <div className="mt-4 flex h-28 items-end gap-[3px]">
                  {daily.map((day) => (
                    <div
                      key={day.date}
                      className="group relative flex h-full flex-1 flex-col justify-end"
                      title={`${day.date} · ${day.count} asked · ${day.helpful} yes · ${day.notHelpful} no`}
                    >
                      <div
                        className={`w-full rounded-t-[3px] transition-colors ${
                          day.count
                            ? 'bg-[#1d1d1f] group-hover:bg-[#3a3a3c] dark:bg-white dark:group-hover:bg-neutral-300'
                            : 'bg-black/[0.08] dark:bg-white/10'
                        }`}
                        style={{ height: day.count ? `${Math.max(6, (day.count / maxDaily) * 100)}%` : '2px' }}
                      />
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex justify-between text-[11px] text-[#86868b]">
                  <span>{daily[0]?.date}</span>
                  <span>{daily[daily.length - 1]?.date}</span>
                </div>
              </section>
            ) : null}

            <section className="space-y-4">
              <div className="border-b border-black/[0.06] pb-4 dark:border-white/[0.08]">
                <p className="admin-eyebrow">Demand</p>
                <h3 className="admin-section-title mt-1">Most asked questions</h3>
                <p className="mt-1.5 text-[14px] text-[#6e6e73] dark:text-neutral-400">
                  Grouped by wording. These are the questions students type into FYN.
                </p>
              </div>

              <div className="admin-surface-flush">
                <div className="overflow-x-auto">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Question</th>
                        <th>Asked</th>
                        <th>Answered</th>
                        <th>Guide</th>
                        <th className="text-center">Yes</th>
                        <th className="text-center">No</th>
                        <th>Helpful rate</th>
                        <th>Last asked</th>
                      </tr>
                    </thead>
                    <tbody>
                      {topQuestions.length === 0 ? (
                        <tr>
                          <td colSpan={9} className="!py-12 text-center text-[#6e6e73]">
                            No questions in this range yet. Ask FYN something to see it here.
                          </td>
                        </tr>
                      ) : (
                        topQuestions.map((row, index) => (
                          <tr key={row._id || row.sample}>
                            <td>
                              <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-black/[0.04] text-[12px] font-semibold tabular-nums text-[#1d1d1f] dark:bg-white/[0.08] dark:text-white">
                                {index + 1}
                              </span>
                            </td>
                            <td className="max-w-[22rem]">
                              <span className="block truncate font-medium" title={row.sample}>
                                {row.sample}
                              </span>
                            </td>
                            <td className="min-w-[7rem]">
                              <div className="flex items-center gap-2">
                                <div className="h-1 flex-1 overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/10">
                                  <div
                                    className="h-full rounded-full bg-[#1d1d1f] dark:bg-white"
                                    style={{ width: `${Math.round((row.count / peakAsk) * 100)}%` }}
                                  />
                                </div>
                                <span className="w-6 text-right text-[12px] font-semibold tabular-nums">{row.count}</span>
                              </div>
                            </td>
                            <td className="tabular-nums text-[#6e6e73] dark:text-neutral-300">
                              {row.matched}
                              <span className="ml-1 text-[11px] text-[#86868b]">
                                / {row.count}
                              </span>
                            </td>
                            <td className="max-w-[12rem]">
                              {row.matchedSlug ? (
                                <span className="admin-chip" title={row.matchedSlug}>{row.matchedSlug}</span>
                              ) : (
                                <span className="admin-chip-warn">No guide</span>
                              )}
                            </td>
                            <td className="text-center tabular-nums text-[#6e6e73] dark:text-neutral-300">{row.helpful || '—'}</td>
                            <td className="text-center tabular-nums text-[#6e6e73] dark:text-neutral-300">{row.notHelpful || '—'}</td>
                            <td className="tabular-nums">
                              {row.votes ? `${row.helpfulRate}%` : '—'}
                            </td>
                            <td className="whitespace-nowrap text-[#6e6e73]">
                              {row.lastAsked ? new Date(row.lastAsked).toLocaleDateString() : '—'}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            <section className="space-y-4">
              <div className="border-b border-black/[0.06] pb-4 dark:border-white/[0.08]">
                <p className="admin-eyebrow">Coverage</p>
                <h3 className="admin-section-title mt-1">Which guides answer students</h3>
                <p className="mt-1.5 text-[14px] text-[#6e6e73] dark:text-neutral-400">
                  Guides with a low helpful rate or many “No” votes need rewriting.
                </p>
              </div>

              <div className="admin-surface-flush">
                <div className="overflow-x-auto">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Guide</th>
                        <th>Category</th>
                        <th>Asked</th>
                        <th className="text-center">Yes</th>
                        <th className="text-center">No</th>
                        <th>Helpful rate</th>
                        <th>Last asked</th>
                      </tr>
                    </thead>
                    <tbody>
                      {topArticles.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="!py-12 text-center text-[#6e6e73]">
                            No guides have been matched in this range yet.
                          </td>
                        </tr>
                      ) : (
                        topArticles.map((row, index) => (
                          <tr key={row.slug}>
                            <td>
                              <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-black/[0.04] text-[12px] font-semibold tabular-nums text-[#1d1d1f] dark:bg-white/[0.08] dark:text-white">
                                {index + 1}
                              </span>
                            </td>
                            <td className="max-w-[18rem]">
                              <span className="block truncate font-medium" title={row.title}>{row.title}</span>
                            </td>
                            <td className="text-[#6e6e73] dark:text-neutral-400">{row.category}</td>
                            <td className="min-w-[7rem]">
                              <div className="flex items-center gap-2">
                                <div className="h-1 flex-1 overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/10">
                                  <div
                                    className="h-full rounded-full bg-[#1d1d1f] dark:bg-white"
                                    style={{ width: `${Math.round((row.count / peakGuide) * 100)}%` }}
                                  />
                                </div>
                                <span className="w-6 text-right text-[12px] font-semibold tabular-nums">{row.count}</span>
                              </div>
                            </td>
                            <td className="text-center tabular-nums text-[#6e6e73] dark:text-neutral-300">{row.helpful || '—'}</td>
                            <td className="text-center tabular-nums text-[#6e6e73] dark:text-neutral-300">{row.notHelpful || '—'}</td>
                            <td className="tabular-nums">{row.votes ? `${row.helpfulRate}%` : '—'}</td>
                            <td className="whitespace-nowrap text-[#6e6e73]">
                              {row.lastAsked ? new Date(row.lastAsked).toLocaleDateString() : '—'}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            {unmatchedRecent.length ? (
              <section className="rounded-[16px] border border-amber-200 bg-amber-50/70 p-5 dark:border-amber-900/60 dark:bg-amber-950/30">
                <h3 className="flex items-center gap-2 text-[15px] font-semibold tracking-tight text-amber-900 dark:text-amber-200">
                  <LuBot className="h-4 w-4" aria-hidden />
                  FYN could not answer these
                </h3>
                <p className="mt-1 text-[13px] text-amber-800/80 dark:text-amber-200/70">
                  Add a guide for these phrasings to close the gap in the knowledge base.
                </p>
                <ul className="mt-3 space-y-1.5">
                  {unmatchedRecent.map((row) => (
                    <li
                      key={row._id}
                      className="flex items-center justify-between gap-3 rounded-[10px] bg-white/70 px-3 py-2 text-[13px] dark:bg-black/20"
                    >
                      <span className="min-w-0 truncate text-amber-950 dark:text-amber-100">{row.question}</span>
                      <span className="shrink-0 text-[11px] tabular-nums text-amber-800/70 dark:text-amber-200/60">
                        {new Date(row.createdAt).toLocaleDateString()}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            <section className="space-y-4">
              <div className="flex flex-col gap-3 border-b border-black/[0.06] pb-4 sm:flex-row sm:items-end sm:justify-between dark:border-white/[0.08]">
                <div>
                  <p className="admin-eyebrow">Log</p>
                  <h3 className="admin-section-title mt-1">Recent questions</h3>
                  <p className="mt-1.5 text-[14px] text-[#6e6e73] dark:text-neutral-400">
                    Latest questions with the registered “Was this helpful?” vote.
                  </p>
                </div>
                <div className="admin-seg" role="group" aria-label="Recent questions filter">
                  <button
                    type="button"
                    aria-pressed={helpFilter === 'all'}
                    onClick={() => setHelpFilter('all')}
                    className={`admin-seg-btn ${helpFilter === 'all' ? 'admin-seg-btn-active' : ''}`}
                  >
                    All
                  </button>
                  <button
                    type="button"
                    aria-pressed={helpFilter === 'unanswered'}
                    onClick={() => setHelpFilter('unanswered')}
                    className={`admin-seg-btn ${helpFilter === 'unanswered' ? 'admin-seg-btn-active' : ''}`}
                  >
                    Unanswered
                  </button>
                </div>
              </div>

              <div className="admin-surface-flush">
                <div className="overflow-x-auto">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Question</th>
                        <th>Match</th>
                        <th>Vote</th>
                        <th>Asked</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recent.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="!py-12 text-center text-[#6e6e73]">
                            {helpFilter === 'unanswered'
                              ? 'Every question in this range found an answer.'
                              : 'No questions in this range yet.'}
                          </td>
                        </tr>
                      ) : (
                        recent.map((row) => (
                          <tr key={row._id}>
                            <td className="max-w-md">
                              <span className="block truncate font-medium" title={row.question}>{row.question}</span>
                            </td>
                            <td>
                              {row.matched ? (
                                <span className="admin-chip-accent">
                                  <LuCircleCheck className="h-3.5 w-3.5" aria-hidden />
                                  Answered
                                </span>
                              ) : (
                                <span className="admin-chip-warn">
                                  <LuCircleAlert className="h-3.5 w-3.5" aria-hidden />
                                  No guide
                                </span>
                              )}
                            </td>
                            <td>
                              {row.helpful === true ? (
                                <span className="admin-chip-accent">
                                  <LuThumbsUp className="h-3.5 w-3.5" aria-hidden />
                                  Yes
                                </span>
                              ) : row.helpful === false ? (
                                <span className="admin-chip-warn">
                                  <LuThumbsDown className="h-3.5 w-3.5" aria-hidden />
                                  No
                                </span>
                              ) : (
                                <span className="text-[12px] text-[#86868b]">—</span>
                              )}
                            </td>
                            <td className="whitespace-nowrap text-[#6e6e73]">
                              {new Date(row.createdAt).toLocaleString()}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          </>
        )}
      </div>
    );
  };

  const showDirectoryLoading =
    activeTab !== 'usage' &&
    activeTab !== 'topics' &&
    activeTab !== 'social' &&
    isLoadingData &&
    users.length === 0 &&
    projects.length === 0;

  return (
    <div className="admin-shell">
      <AdminSidebar
        collapsed={isSidebarCollapsed}
        onToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      <main className="admin-main">
        <div className="admin-main-inner">
          {showDirectoryLoading ? (
            <div className="py-20 text-center text-[15px] text-[#6e6e73]">Loading data…</div>
          ) : (
            <>
              {activeTab === 'overview' && renderOverview()}
              {activeTab === 'users' && renderUsers()}
              {activeTab === 'projects' && renderProjects()}
              {activeTab === 'faculties' && renderFaculties()}
              {activeTab === 'usage' && renderUsage()}
              {activeTab === 'topics' && renderTopicGenerator()}
              {activeTab === 'social' && <AdminSocialPosts />}
              {activeTab === 'help' && renderHelp()}
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;

