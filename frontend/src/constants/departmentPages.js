/**
 * Department landing pages at /project-topics/:slug.
 * A topic title uses the same prefix when the slug is the title itself.
 * Students search by department, so each department URL has its own h1, title and intro.
 */
import { DEPARTMENT_INTROS } from "./departmentIntros.js";
import {
  PROJECT_TOPICS,
  TOPIC_FIELDS,
  TOPIC_INDEX_PATH,
  TOPIC_PAGE_SIZE,
  TOPICS_UPDATED,
  breadcrumbJsonLd,
  fieldPath,
  getField,
  isTopicPathSlug,
  parseListingState,
  topicPath,
} from "./projectTopics.js";
import { INDEX_ROBOTS, SITE_NAME, SITE_URL } from "./site.js";

export const DEPARTMENT_INDEX_PATH = "/project-topics";

export const slugifyDepartment = (name) =>
  name
    .toLowerCase()
    .replace(/&/g, " and ")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const wordCount = (value) =>
  value.trim().split(/\s+/).filter(Boolean).length;

const firstSentence = (value) => {
  const sentence = value.trim().split(/(?<=[.!?])\s+/)[0] || value.trim();
  if (sentence.length <= 160) return sentence;
  return `${sentence.slice(0, 157).replace(/\s+\S*$/, "")}…`;
};

const catalogueDepartments = () => {
  const byName = new Map();
  for (const topic of PROJECT_TOPICS) {
    if (!byName.has(topic.department)) {
      byName.set(topic.department, {
        name: topic.department,
        faculty: topic.faculty,
        field: topic.field,
        count: 0,
      });
    }
    byName.get(topic.department).count += 1;
  }
  return [...byName.values()];
};

const fieldOrder = new Map(TOPIC_FIELDS.map((field, index) => [field.slug, index]));

const buildDepartments = () => {
  const records = catalogueDepartments().map((item) => {
    const intro = DEPARTMENT_INTROS[item.name];
    if (!intro) throw new Error(`Missing department intro: ${item.name}`);
    const words = wordCount(intro);
    if (words < 90 || words > 130) {
      throw new Error(`Department intro should be about 100 words (${words}): ${item.name}`);
    }
    const slug = slugifyDepartment(item.name);
    return {
      ...item,
      slug,
      path: `${DEPARTMENT_INDEX_PATH}/${slug}`,
      h1: `Final year project topics for ${item.name.toLowerCase()} students`,
      title: `${item.name} Project Topics in Nigeria | ${SITE_NAME}`,
      description: firstSentence(intro),
      keywords: `${item.name.toLowerCase()} project topics, ${item.name.toLowerCase()} project topics in Nigeria, final year project topics for ${item.name.toLowerCase()} students, ${item.faculty}, FinalYearNG`,
      intro,
    };
  });

  const slugs = new Set();
  for (const record of records) {
    if (slugs.has(record.slug)) throw new Error(`Duplicate department slug: ${record.slug}`);
    if (isTopicPathSlug(record.slug)) {
      throw new Error(`Department slug collides with a topic page: ${record.slug}`);
    }
    slugs.add(record.slug);
  }

  return records.sort((a, b) => {
    const fieldDiff = (fieldOrder.get(a.field) ?? 99) - (fieldOrder.get(b.field) ?? 99);
    if (fieldDiff !== 0) return fieldDiff;
    return a.name.localeCompare(b.name);
  });
};

export const DEPARTMENTS = buildDepartments();

const bySlug = new Map(DEPARTMENTS.map((department) => [department.slug, department]));
const byName = new Map(DEPARTMENTS.map((department) => [department.name, department]));

export const getDepartment = (slug) => bySlug.get(slug) || null;

export const getDepartmentByName = (name) => byName.get(name) || null;

export const departmentPath = (department) => department.path;

export const departmentsInField = (fieldSlug) =>
  DEPARTMENTS.filter((department) => department.field === fieldSlug);

export const relatedDepartments = (department, count = 8) =>
  departmentsInField(department.field)
    .filter((item) => item.slug !== department.slug)
    .slice(0, count);

export const topicsForDepartment = (name) =>
  PROJECT_TOPICS.filter((topic) => topic.department === name);

export const departmentView = (slug, searchParams) => {
  const department = getDepartment(slug);
  if (!department) return null;
  const state = parseListingState(searchParams);
  const matched = topicsForDepartment(department.name).filter((topic) => {
    if (!state.q) return true;
    const haystack = [topic.title, topic.summary, topic.keywords, topic.faculty, ...topic.focus]
      .join(" ")
      .toLowerCase();
    return haystack.includes(state.q.toLowerCase());
  });
  const totalPages = Math.max(1, Math.ceil(matched.length / TOPIC_PAGE_SIZE));
  const page = Math.min(state.pageIsValid ? state.page : 1, totalPages);
  const start = (page - 1) * TOPIC_PAGE_SIZE;
  return {
    department,
    field: getField(department.field),
    state,
    topics: matched.slice(start, start + TOPIC_PAGE_SIZE),
    total: matched.length,
    page,
    totalPages,
    related: departmentsInField(department.field).filter((item) => item.slug !== department.slug),
  };
};

const absolute = (path) => `${SITE_URL}${path === "/" ? "/" : path}`;

export const breadcrumbsForDepartment = (department) => [
  { name: "Home", path: "/" },
  { name: "Final year project topics", path: TOPIC_INDEX_PATH },
  { name: department.name, path: department.path },
];

export const departmentJsonLd = (department, topics) => {
  const field = getField(department.field);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${absolute(department.path)}#collection`,
        url: absolute(department.path),
        name: department.h1,
        description: department.description,
        inLanguage: "en",
        dateModified: TOPICS_UPDATED,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: [
          { "@type": "Thing", name: department.name },
          { "@type": "Thing", name: department.faculty },
        ],
      },
      {
        "@type": "ItemList",
        "@id": `${absolute(department.path)}#list`,
        numberOfItems: topics.length,
        itemListElement: topics.map((topic, index) => ({
          "@type": "ListItem",
          position: index + 1,
          url: absolute(topicPath(topic)),
          name: topic.title,
        })),
      },
      breadcrumbJsonLd(breadcrumbsForDepartment(department)),
      {
        "@type": "WebPage",
        "@id": `${absolute(department.path)}#webpage`,
        url: absolute(department.path),
        name: department.title,
        description: department.description,
        isPartOf: { "@id": `${absolute(fieldPath(field))}#collection` },
      },
    ],
  };
};

const departmentIndexSeo = () => ({
  index: true,
  robots: INDEX_ROBOTS,
  title: `Final Year Project Topics by Department in Nigeria | ${SITE_NAME}`,
  description:
    "Browse undergraduate project topics by department, from computer science and accounting to nursing, law, engineering and the other departments taught in Nigerian universities.",
  keywords:
    "project topics by department, final year project topics for computer science students, biochemistry project topics in Nigeria, accounting project topics, FinalYearNG",
  canonical: absolute(DEPARTMENT_INDEX_PATH),
  ogType: "website",
  published: TOPICS_UPDATED,
  modified: TOPICS_UPDATED,
  prev: null,
  next: null,
});

export const resolveDepartmentSeo = (pathname, searchParams) => {
  const path =
    !pathname || pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
  if (path !== DEPARTMENT_INDEX_PATH && !path.startsWith(`${DEPARTMENT_INDEX_PATH}/`)) {
    return null;
  }

  const rest = path.startsWith(`${DEPARTMENT_INDEX_PATH}/`)
    ? path.slice(DEPARTMENT_INDEX_PATH.length + 1)
    : "";
  if (rest.includes("/")) return null;

  const params =
    searchParams instanceof URLSearchParams
      ? searchParams
      : new URLSearchParams(searchParams || "");

  if (path === DEPARTMENT_INDEX_PATH) {
    const state = parseListingState(params);
    if (state.q || state.department || state.rawPage) {
      return {
        ...departmentIndexSeo(),
        index: false,
        robots: "noindex, follow",
        canonical: absolute(DEPARTMENT_INDEX_PATH),
      };
    }
    return departmentIndexSeo();
  }

  const match = path.match(/^\/project-topics\/([^/]+)$/);
  if (!match) {
    return {
      index: false,
      robots: "noindex, nofollow",
      title: `Department not found | ${SITE_NAME}`,
      description: "That department is not in the FinalYearNG project topic catalogue.",
      keywords: "final year project topics, FinalYearNG",
      canonical: absolute(DEPARTMENT_INDEX_PATH),
      ogType: "website",
      prev: null,
      next: null,
    };
  }

  const department = getDepartment(decodeURIComponent(match[1]));
  if (!department) {
    return {
      index: false,
      robots: "noindex, nofollow",
      title: `Department not found | ${SITE_NAME}`,
      description: "That department is not in the FinalYearNG project topic catalogue.",
      keywords: "final year project topics, FinalYearNG",
      canonical: absolute(DEPARTMENT_INDEX_PATH),
      ogType: "website",
      prev: null,
      next: null,
    };
  }

  const state = parseListingState(params);
  const total = department.count;
  const totalPages = Math.max(1, Math.ceil(total / TOPIC_PAGE_SIZE));
  const pageOutOfRange =
    !state.pageIsValid || state.page > totalPages || Boolean(state.rawPage && totalPages < 2);
  const indexable = !state.q && !state.department && !pageOutOfRange;
  const canonicalPath =
    indexable && state.page > 1 ? `${department.path}?page=${state.page}` : department.path;

  return {
    index: indexable,
    robots: indexable ? INDEX_ROBOTS : "noindex, follow",
    title:
      state.page > 1
        ? `${department.name} Project Topics in Nigeria — Page ${state.page} | ${SITE_NAME}`
        : department.title,
    description: department.description,
    keywords: department.keywords,
    canonical: absolute(canonicalPath),
    ogType: "website",
    published: TOPICS_UPDATED,
    modified: TOPICS_UPDATED,
    prev:
      indexable && state.page > 1
        ? absolute(state.page === 2 ? department.path : `${department.path}?page=${state.page - 1}`)
        : null,
    next:
      indexable && state.page < totalPages
        ? absolute(`${department.path}?page=${state.page + 1}`)
        : null,
  };
};
