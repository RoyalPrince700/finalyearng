import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AdminSidebar from '../components/AdminSidebar';
import { AdminDirectoryCharts, AdminOverviewCharts } from '../components/admin/AdminCharts';
import { AdminUsageCharts, formatCompact, formatUsd } from '../components/admin/AdminUsageCharts';
import { adminAPI } from '../api/api';
import { departmentDirectory, facultyDirectory } from '../utils/adminStats';
import { LuSearch, LuBookOpen, LuGraduationCap, LuTrash2, LuCircleCheck, LuCircleAlert } from 'react-icons/lu';

const USAGE_RANGES = [
  { id: 1, label: 'Today' },
  { id: 7, label: '7 days' },
  { id: 30, label: '30 days' },
  { id: 90, label: '90 days' },
];

const AdminDashboard = () => {
  const { user, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();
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
    loadData();
  }, [activeTab]);

  useEffect(() => {
    if (activeTab !== 'usage') return;
    loadUsage(usageDays);
  }, [usageDays]);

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

  const updateUserRole = async (userId, newRole) => {
    try {
      await adminAPI.updateUserRole(userId, newRole);
      // Refresh user list
      const usersRes = await adminAPI.getAllUsers();
      setUsers(usersRes.data.data);
      alert('User role updated successfully');
    } catch (error) {
      console.error('Failed to update role:', error);
      alert('Failed to update user role');
    }
  };

  const deleteUser = async (target) => {
    if (target._id === user._id) return;

    const confirmed = window.confirm(
      `Delete ${target.name}? This permanently removes their account, projects, saved content, and conversations.`
    );
    if (!confirmed) return;

    setDeletingUserId(target._id);
    try {
      await adminAPI.deleteUser(target._id);
      setUsers((current) => current.filter((u) => u._id !== target._id));
      setProjects((current) => current.filter((p) => p.user?._id !== target._id && p.user !== target._id));
    } catch (error) {
      console.error('Failed to delete user:', error);
      alert(error.response?.data?.message || 'Failed to delete user');
    } finally {
      setDeletingUserId(null);
    }
  };

  // Derived Data
  const facultyRows = facultyDirectory(users);
  const departmentRows = departmentDirectory(users, projects);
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
                <th>Faculty / Dept</th>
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
                        <span>{u.faculty}</span>
                        <span className="text-[11px] text-[#86868b]">{u.department}</span>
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
          Counts come from account profiles. Project counts use the department saved on each project.
        </p>
      </header>
      <AdminDirectoryCharts users={users} projects={projects} />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="admin-surface p-5">
          <h3 className="text-[15px] font-semibold tracking-tight text-[#1d1d1f] dark:text-white">
            Active faculties
            <span className="ml-2 text-[13px] font-medium text-[#6e6e73]">{facultyRows.length}</span>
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

  const showDirectoryLoading =
    activeTab !== 'usage' && isLoadingData && users.length === 0 && projects.length === 0;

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
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;

