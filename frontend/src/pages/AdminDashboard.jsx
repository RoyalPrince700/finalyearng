import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AdminSidebar from '../components/AdminSidebar';
import { AdminDirectoryCharts, AdminOverviewCharts } from '../components/admin/AdminCharts';
import { adminAPI } from '../api/api';
import { departmentDirectory, facultyDirectory } from '../utils/adminStats';
import { LuSearch, LuBookOpen, LuGraduationCap, LuTrash2, LuCircleCheck, LuCircleAlert } from 'react-icons/lu';

const AdminDashboard = () => {
  const { user, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  
  // Data States
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [isLoadingData, setIsLoadingData] = useState(false);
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
    loadData();
  }, [activeTab]);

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

  if (loading) return <div className="flex items-center justify-center h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100">Loading...</div>;

  const renderOverview = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100">Dashboard Overview</h2>
        <p className="mt-1 text-sm text-neutral-500">
          Accounts, projects, and where students are signing up from.
        </p>
      </div>
      <AdminOverviewCharts users={users} projects={projects} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-neutral-900 p-6 rounded-2xl border border-neutral-200 dark:border-neutral-700 shadow-sm">
          <h3 className="text-lg font-semibold mb-4 text-neutral-900 dark:text-neutral-100">Recent Users</h3>
          <div className="overflow-hidden">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-neutral-50 dark:bg-neutral-800 border-b border-neutral-200 dark:border-neutral-700">
                <tr>
                  <th className="px-4 py-2 font-medium text-neutral-600">Name</th>
                  <th className="px-4 py-2 font-medium text-neutral-600">Role</th>
                  <th className="px-4 py-2 font-medium text-neutral-600">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {users.slice(0, 5).map(u => (
                  <tr key={u._id}>
                    <td className="px-4 py-3 font-medium text-neutral-900 dark:text-neutral-100">{u.name}</td>
                    <td className="px-4 py-3 text-neutral-500 capitalize">{u.role}</td>
                    <td className="px-4 py-3 text-neutral-400">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white dark:bg-neutral-900 p-6 rounded-2xl border border-neutral-200 dark:border-neutral-700 shadow-sm">
          <h3 className="text-lg font-semibold mb-4 text-neutral-900 dark:text-neutral-100">Recent Projects</h3>
          <div className="overflow-hidden">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-neutral-50 dark:bg-neutral-800 border-b border-neutral-200 dark:border-neutral-700">
                <tr>
                  <th className="px-4 py-2 font-medium text-neutral-600">Topic</th>
                  <th className="px-4 py-2 font-medium text-neutral-600">User</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {projects.slice(0, 5).map(p => (
                  <tr key={p._id}>
                    <td className="px-4 py-3 font-medium text-neutral-900 dark:text-neutral-100 truncate max-w-xs" title={p.topic}>
                      {p.topic}
                    </td>
                    <td className="px-4 py-3 text-neutral-500">{p.user?.name || 'Unknown'}</td>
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
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100">User Management</h2>
          <p className="mt-1 text-sm text-neutral-500">
            {normalizedUserQuery
              ? `${filteredUsers.length} of ${users.length} users`
              : `${users.length} users`}
          </p>
        </div>
        <form role="search" className="w-full sm:max-w-md" onSubmit={(event) => event.preventDefault()}>
          <label htmlFor="admin-user-search" className="sr-only">
            Search users by name, email, or topic
          </label>
          <div className="flex h-11 items-center gap-2 rounded-full border border-neutral-300 bg-white px-4 dark:border-neutral-700 dark:bg-neutral-900">
            <LuSearch className="h-4 w-4 shrink-0 text-neutral-500" aria-hidden />
            <input
              id="admin-user-search"
              type="search"
              value={userQuery}
              onChange={(event) => setUserQuery(event.target.value)}
              placeholder="Search by name, email, or topic"
              autoComplete="off"
              className="h-full w-full border-0 bg-transparent text-sm text-neutral-950 placeholder:text-neutral-500 focus:outline-none focus:ring-0 dark:text-white"
            />
          </div>
        </form>
      </div>
      
      <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-700 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-neutral-50 border-b border-neutral-200">
              <tr>
                <th className="px-6 py-3 font-medium text-neutral-600">Name</th>
                <th className="px-6 py-3 font-medium text-neutral-600">Email</th>
                <th className="px-6 py-3 font-medium text-neutral-600">Verified</th>
                <th className="px-6 py-3 font-medium text-neutral-600">Faculty/Dept</th>
                <th className="px-6 py-3 font-medium text-neutral-600">Role</th>
                <th className="px-6 py-3 font-medium text-neutral-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-neutral-500">
                    {normalizedUserQuery
                      ? 'No users match that name, email, or topic.'
                      : 'No users yet.'}
                  </td>
                </tr>
              ) : filteredUsers.map(u => {
                const matchedTopics = normalizedUserQuery
                  ? (projectsByUserId.get(String(u._id)) || [])
                      .filter((project) => (project.topic || '').toLowerCase().includes(normalizedUserQuery))
                      .map((project) => project.topic)
                  : [];
                return (
                <tr key={u._id} className="hover:bg-neutral-50">
                  <td className="px-6 py-4 font-medium text-neutral-900">
                    <div className="flex flex-col">
                      <span>{u.name}</span>
                      {matchedTopics.length > 0 && (
                        <span className="mt-1 text-xs font-normal text-neutral-500">
                          {matchedTopics.slice(0, 2).join(' · ')}
                          {matchedTopics.length > 2 ? ` · +${matchedTopics.length - 2} more` : ''}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-neutral-500">{u.email}</td>
                  <td className="px-6 py-4">
                    {u.emailVerified ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-accent-100 px-2.5 py-0.5 text-xs font-medium text-accent-800 dark:bg-accent-900/40 dark:text-accent-300">
                        <LuCircleCheck className="h-3.5 w-3.5" aria-hidden />
                        Verified
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
                        <LuCircleAlert className="h-3.5 w-3.5" aria-hidden />
                        Not verified
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-neutral-500">
                    <div className="flex flex-col">
                      <span>{u.faculty}</span>
                      <span className="text-xs text-neutral-400">{u.department}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize
                      ${u.role === 'admin' ? 'bg-purple-100 text-purple-800' : 
                        u.role === 'lecturer' ? 'bg-accent-100 text-accent-800' : 'bg-neutral-200 text-neutral-700'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <select
                        value={u.role}
                        onChange={(e) => updateUserRole(u._id, e.target.value)}
                        className="text-xs border border-neutral-300 rounded px-2 py-1 focus:ring-2 focus:ring-primary-500 outline-none"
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
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2 py-1 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-red-900 dark:hover:bg-red-950/40"
                      >
                        <LuTrash2 className="h-3.5 w-3.5" />
                        {deletingUserId === u._id ? 'Deleting...' : 'Delete'}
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
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100">All Projects</h2>
      <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-700 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-neutral-50 border-b border-neutral-200">
              <tr>
                <th className="px-6 py-3 font-medium text-neutral-600">Topic</th>
                <th className="px-6 py-3 font-medium text-neutral-600">Student</th>
                <th className="px-6 py-3 font-medium text-neutral-600">Department</th>
                <th className="px-6 py-3 font-medium text-neutral-600">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {projects.map(p => (
                <tr key={p._id} className="hover:bg-neutral-50">
                  <td className="px-6 py-4 font-medium text-neutral-900 max-w-md truncate" title={p.topic}>{p.topic}</td>
                  <td className="px-6 py-4 text-neutral-500">{p.user?.name || 'Unknown'}</td>
                  <td className="px-6 py-4 text-neutral-500">{p.department}</td>
                  <td className="px-6 py-4 text-neutral-500">{new Date(p.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderFaculties = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100">Faculties & Departments</h2>
        <p className="mt-1 text-sm text-neutral-500">
          Counts come from account profiles. Project counts use the department saved on each project.
        </p>
      </div>
      <AdminDirectoryCharts users={users} projects={projects} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-neutral-900 p-6 rounded-2xl border border-neutral-200 dark:border-neutral-700 shadow-sm">
          <h3 className="text-lg font-semibold mb-4 text-neutral-900 dark:text-neutral-100">Active Faculties ({facultyRows.length})</h3>
          {facultyRows.length === 0 ? (
            <p className="text-sm text-neutral-500">No faculties on accounts yet.</p>
          ) : (
            <ul className="space-y-1">
              {facultyRows.map((row) => (
                <li key={row.name} className="flex items-center justify-between gap-3 rounded-xl p-2 hover:bg-neutral-50 dark:hover:bg-neutral-800">
                  <span className="flex min-w-0 items-center gap-2">
                    <LuGraduationCap className="shrink-0 text-neutral-400" />
                    <span className="truncate">{row.name}</span>
                  </span>
                  <span className="text-sm tabular-nums text-neutral-500">{row.value}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="bg-white dark:bg-neutral-900 p-6 rounded-2xl border border-neutral-200 dark:border-neutral-700 shadow-sm">
          <h3 className="text-lg font-semibold mb-4 text-neutral-900 dark:text-neutral-100">Active Departments ({departmentRows.length})</h3>
          {departmentRows.length === 0 ? (
            <p className="text-sm text-neutral-500">No departments on accounts or projects yet.</p>
          ) : (
            <ul className="space-y-1">
              {departmentRows.map((row) => (
                <li key={row.fullName} className="flex items-center justify-between gap-3 rounded-xl p-2 hover:bg-neutral-50 dark:hover:bg-neutral-800">
                  <span className="flex min-w-0 items-center gap-2">
                    <LuBookOpen className="shrink-0 text-neutral-400" />
                    <span className="truncate">{row.fullName}</span>
                  </span>
                  <span className="shrink-0 text-xs tabular-nums text-neutral-500">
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

  return (
    <div className="flex h-screen bg-neutral-50 dark:bg-neutral-950 overflow-hidden">
      <AdminSidebar 
        collapsed={isSidebarCollapsed} 
        onToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />
      
      <main className="flex-1 overflow-y-auto p-8 text-neutral-900 dark:text-neutral-100">
        <div className="max-w-7xl mx-auto">
          {isLoadingData && users.length === 0 && projects.length === 0 ? (
             <div className="text-center py-10 text-neutral-500">Loading data...</div>
          ) : (
            <>
              {activeTab === 'overview' && renderOverview()}
              {activeTab === 'users' && renderUsers()}
              {activeTab === 'projects' && renderProjects()}
              {activeTab === 'faculties' && renderFaculties()}
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;

