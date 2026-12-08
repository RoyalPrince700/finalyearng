const DAY_MS = 24 * 60 * 60 * 1000;

export const ACTIVITY_RANGES = [
  { id: '14d', label: '14 days', unit: 'day', count: 14 },
  { id: '12w', label: '12 weeks', unit: 'week', count: 12 },
  { id: '6m', label: '6 months', unit: 'month', count: 6 },
];

const STAGE_ORDER = ['Topic only', 'Outline only', 'Chapters started', 'Five chapters'];

function parseDate(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function startOfDay(date) {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

function startOfWeek(date) {
  const next = startOfDay(date);
  const weekday = next.getDay();
  const mondayOffset = weekday === 0 ? 6 : weekday - 1;
  next.setDate(next.getDate() - mondayOffset);
  return next;
}

function startOfMonth(date) {
  const next = startOfDay(date);
  next.setDate(1);
  return next;
}

function bucketStart(date, unit) {
  if (unit === 'week') return startOfWeek(date);
  if (unit === 'month') return startOfMonth(date);
  return startOfDay(date);
}

function shiftBucket(date, unit, amount) {
  const next = new Date(date);
  if (unit === 'month') next.setMonth(next.getMonth() + amount);
  else if (unit === 'week') next.setDate(next.getDate() + amount * 7);
  else next.setDate(next.getDate() + amount);
  return next;
}

function formatBucket(date, unit) {
  if (unit === 'month') {
    return date.toLocaleDateString(undefined, { month: 'short', year: '2-digit' });
  }
  return date.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}

export function buildActivitySeries(users = [], projects = [], rangeId = '12w') {
  const range = ACTIVITY_RANGES.find((item) => item.id === rangeId) || ACTIVITY_RANGES[1];
  const end = bucketStart(new Date(), range.unit);
  const start = shiftBucket(end, range.unit, -(range.count - 1));
  const points = [];

  for (let index = 0; index < range.count; index += 1) {
    const at = shiftBucket(start, range.unit, index);
    points.push({
      key: at.getTime(),
      label: formatBucket(at, range.unit),
      users: 0,
      projects: 0,
    });
  }

  const indexByKey = new Map(points.map((point, index) => [point.key, index]));

  const add = (value, field) => {
    const date = parseDate(value);
    if (!date) return;
    const slot = indexByKey.get(bucketStart(date, range.unit).getTime());
    if (slot === undefined) return;
    points[slot][field] += 1;
  };

  users.forEach((user) => add(user?.createdAt, 'users'));
  projects.forEach((project) => add(project?.createdAt, 'projects'));

  return points;
}

export function countInWindow(items = [], getDate, days, offsetDays = 0) {
  const end = Date.now() - offsetDays * DAY_MS;
  const start = end - days * DAY_MS;
  return items.reduce((total, item) => {
    const date = parseDate(getDate(item));
    if (!date) return total;
    const time = date.getTime();
    return time >= start && time < end ? total + 1 : total;
  }, 0);
}

export function weekPulse(items = [], getDate) {
  return {
    current: countInWindow(items, getDate, 7, 0),
    previous: countInWindow(items, getDate, 7, 7),
  };
}

export function percentDelta(current, previous) {
  if (!previous) return null;
  return Math.round(((current - previous) / previous) * 100);
}

export function countBy(items = [], getKey) {
  const totals = new Map();
  items.forEach((item) => {
    const raw = getKey(item);
    const name = typeof raw === 'string' && raw.trim() ? raw.trim() : 'Not set';
    totals.set(name, (totals.get(name) || 0) + 1);
  });

  return [...totals.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value || a.name.localeCompare(b.name));
}

export function shortenLabel(name, max = 24) {
  if (!name) return 'Not set';
  return name.length > max ? `${name.slice(0, max - 1)}…` : name;
}

export function toChartRows(rows = [], limit) {
  const visible = typeof limit === 'number' ? rows.slice(0, limit) : rows;
  return visible.map((row) => ({
    name: shortenLabel(row.name),
    fullName: row.name,
    value: row.value,
  }));
}

const ROLE_LABELS = {
  student: 'Student',
  lecturer: 'Lecturer',
  admin: 'Admin',
};

export function roleBreakdown(users = []) {
  return countBy(users, (user) => ROLE_LABELS[user?.role] || 'Student');
}

export function providerCounts(users = []) {
  const rows = countBy(users, (user) => (user?.authProvider === 'google' ? 'Google' : 'Email'));
  return {
    google: rows.find((row) => row.name === 'Google')?.value || 0,
    email: rows.find((row) => row.name === 'Email')?.value || 0,
  };
}

export function verifiedCount(users = []) {
  return users.filter((user) => user?.emailVerified).length;
}

export function projectStage(project) {
  const written = (project?.chapters || []).filter((chapter) => (chapter?.content || '').trim().length > 0).length;
  const hasOutline = Boolean(project?.outline?.overview || project?.outline?.chapters?.length);
  if (written >= 5) return 'Five chapters';
  if (written > 0) return 'Chapters started';
  if (hasOutline) return 'Outline only';
  return 'Topic only';
}

export function projectStageBreakdown(projects = []) {
  const rows = countBy(projects, projectStage);
  return STAGE_ORDER
    .map((name) => ({
      name,
      value: rows.find((row) => row.name === name)?.value || 0,
    }))
    .filter((row) => row.value > 0);
}

export function ownershipBreakdown(users = [], projects = []) {
  const owners = new Set(
    projects
      .map((project) => project?.user?._id || project?.user)
      .filter(Boolean)
      .map(String)
  );
  let withProject = 0;
  let withoutProject = 0;
  users.forEach((user) => {
    if (owners.has(String(user?._id))) withProject += 1;
    else withoutProject += 1;
  });
  return [
    { name: 'Has a project', value: withProject },
    { name: 'No project yet', value: withoutProject },
  ].filter((row) => row.value > 0);
}

export function groupedDirectory(userRows = [], projectRows = [], limit) {
  const names = new Set([
    ...userRows.map((row) => row.name),
    ...projectRows.map((row) => row.name),
  ]);
  const rows = [...names].map((name) => ({
    name: shortenLabel(name, 24),
    fullName: name,
    users: userRows.find((row) => row.name === name)?.value || 0,
    projects: projectRows.find((row) => row.name === name)?.value || 0,
  }));
  rows.sort((a, b) => (b.users + b.projects) - (a.users + a.projects) || a.fullName.localeCompare(b.fullName));
  return typeof limit === 'number' ? rows.slice(0, limit) : rows;
}

const PLACEHOLDER_ACADEMIC_VALUES = new Set(['', 'not provided', 'not specified', 'not set']);

export function isPlaceholderAcademicValue(value) {
  return PLACEHOLDER_ACADEMIC_VALUES.has(String(value || '').trim().toLowerCase());
}

function markCustomEntries(rows = [], knownNames = [], getLabel = (row) => row.name) {
  const known = new Set(
    (knownNames || [])
      .map((name) => String(name || '').trim().toLowerCase())
      .filter(Boolean)
  );

  return rows
    .filter((row) => !isPlaceholderAcademicValue(getLabel(row)))
    .map((row) => ({
      ...row,
      custom: known.size > 0 && !known.has(String(getLabel(row)).trim().toLowerCase()),
    }));
}

export function facultyDirectory(users = [], knownFaculties = []) {
  return markCustomEntries(countBy(users, (user) => user.faculty), knownFaculties);
}

export function universityDirectory(users = [], knownNames = []) {
  return markCustomEntries(countBy(users, (user) => user.university), knownNames);
}

export function departmentDirectory(users = [], projects = [], knownDepartments = []) {
  const rows = groupedDirectory(
    countBy(users, (user) => user.department),
    countBy(projects, (project) => project.department)
  );
  return markCustomEntries(rows, knownDepartments, (row) => row.fullName);
}
