/**
 * School and department topic URLs: /project-topics/unilorin/computer-science
 * One path segment stays a written department or topic page.
 * Two segments are a generated set for one institution and department.
 */
import { INSTITUTION_SHORT_NAMES } from "./topicBank/abbreviations.js";
import {
  INSTITUTIONS,
  campusFor,
  departmentsFor,
  facultiesFor,
} from "./topicBank/institutions.js";
import {
  getDepartment,
  getDepartmentByName,
  slugifyDepartment,
} from "./departmentPages.js";
import { TOPIC_INDEX_PATH, TOPICS_UPDATED, breadcrumbJsonLd } from "./projectTopics.js";
import { INDEX_ROBOTS, SITE_NAME, SITE_URL } from "./site.js";

const institutionSlugFor = (name) => {
  const short = INSTITUTION_SHORT_NAMES[name];
  return short ? short.toLowerCase() : slugifyDepartment(name);
};

const institutionRecords = INSTITUTIONS.map((item) => ({
  name: item.name,
  slug: institutionSlugFor(item.name),
}));

const institutionBySlug = new Map();
for (const record of institutionRecords) {
  const existing = institutionBySlug.get(record.slug);
  if (existing) {
    throw new Error(`Duplicate institution slug ${record.slug}: ${existing.name} and ${record.name}`);
  }
  institutionBySlug.set(record.slug, record);
}

export const institutionSlug = (name) => institutionSlugFor(name);

export const placementsFor = (university, departmentSlug) => {
  const matches = [];
  for (const faculty of facultiesFor(university)) {
    for (const department of departmentsFor(university, faculty)) {
      if (slugifyDepartment(department) === departmentSlug) {
        matches.push({ faculty, department });
      }
    }
  }
  return matches;
};

const catalogueForDepartment = (department) => {
  const exact = getDepartmentByName(department);
  if (exact) return exact;
  const slug = slugifyDepartment(department);
  if (slug.startsWith("nursing")) return getDepartment("nursing-science");
  if (slug.startsWith("account")) return getDepartment("accounting");
  return null;
};

const landingFrom = (university, department, facultyHint = "") => {
  const departmentSlug = slugifyDepartment(department);
  const matches = placementsFor(university, departmentSlug);
  const placement = facultyHint
    ? matches.find((item) => item.faculty === facultyHint) || null
    : matches[0];
  if (!placement) {
    throw new Error(`Cannot place ${department} at ${university}`);
  }
  const instSlug = institutionSlugFor(university);
  const campus = campusFor(university);
  const short = INSTITUTION_SHORT_NAMES[university] || "";
  const path = `/project-topics/${instSlug}/${departmentSlug}`;
  const needsFaculty = matches.length > 1 && placement.faculty !== matches[0].faculty;
  const canonical = needsFaculty
    ? `${path}?faculty=${slugifyDepartment(placement.faculty)}`
    : path;
  const catalogue = catalogueForDepartment(placement.department);
  const place = campus?.town ? ` in ${campus.town}` : "";
  const label = short || university;
  return {
    university,
    faculty: placement.faculty,
    department: placement.department,
    institutionSlug: instSlug,
    departmentSlug,
    needsFaculty,
    path,
    canonical,
    campus,
    short,
    h1: `Final year project topics for ${placement.department} students at ${label}`,
    title: `${placement.department} Project Topics at ${label} | ${SITE_NAME}`,
    description: `Project topics for ${placement.department} at ${label}. Some are set near the campus${place}.`,
    keywords: `${placement.department.toLowerCase()} project topics, ${label} project topics, final year project topics Nigeria, ${university}, FinalYearNG`,
    catalogueName: catalogue?.name || "",
    cataloguePath: catalogue?.path || "",
  };
};

export const GENERATOR_PRESETS = [
  {
    label: "UNILORIN Computer Science",
    university: "University of Ilorin",
    faculty: "Faculty of Communication and Information Sciences",
    department: "Computer Science",
  },
  {
    label: "UNILAG Accounting",
    university: "University of Lagos",
    faculty: "Faculty of Business Administration",
    department: "Accounting",
  },
  {
    label: "UNN Nursing",
    university: "University of Nigeria, Nsukka",
    faculty: "Faculty of Health Sciences and Technology",
    department: "Nursing Sciences",
  },
  {
    label: "LASU Mass Communication",
    university: "Lagos State University",
    faculty: "Faculty of Social Sciences",
    department: "Mass Communication",
  },
  {
    label: "OAU Law",
    university: "Obafemi Awolowo University",
    faculty: "Faculty of Law",
    department: "Public Law",
  },
  {
    label: "Offa Polytechnic Accountancy",
    university: "Federal Polytechnic, Offa",
    faculty: "School of Management Studies",
    department: "Accountancy",
  },
];

const EXTRA_PAIRS = [
  ["University of Ilorin", "Mass Communication", "Faculty of Communication and Information Sciences"],
  ["University of Ilorin", "Nursing Science", "Faculty of Basic Medical Sciences"],
  ["University of Ilorin", "Accounting"],
  ["University of Ilorin", "Public Law"],
  ["University of Lagos", "Mass Communication"],
  ["University of Lagos", "Nursing", "Faculty of Basic Medical Sciences"],
  ["University of Lagos", "Public Law", "Faculty of Law"],
  ["University of Nigeria, Nsukka", "Mass Communication", "Faculty of Arts"],
  ["Lagos State University", "Computer Science", "Faculty of Science"],
  ["Lagos State University", "Accounting", "Faculty of Management Sciences"],
  ["Lagos State University", "Public Law", "Faculty of Law"],
  ["Federal Polytechnic, Offa", "Computer Science", "School of Applied Sciences"],
  ["Federal Polytechnic, Offa", "Mass Communication", "School of Communication"],
];

const buildIndexable = () => {
  const pages = [];
  const seen = new Set();
  const primaryByPath = new Set();
  const add = (university, department, faculty) => {
    let page = landingFrom(university, department, faculty || "");
    if (!primaryByPath.has(page.path)) {
      page = { ...page, canonical: page.path, needsFaculty: false };
      primaryByPath.add(page.path);
    }
    if (seen.has(page.canonical)) return;
    seen.add(page.canonical);
    pages.push(page);
  };
  for (const preset of GENERATOR_PRESETS) {
    add(preset.university, preset.department, preset.faculty);
  }
  for (const [university, department, faculty] of EXTRA_PAIRS) {
    add(university, department, faculty || "");
  }
  return pages;
};

export const INDEXABLE_GENERATED = buildIndexable();

export const generatedTopicPath = (university, department, { focus = "", set = 0, faculty = "" } = {}) => {
  const page = landingFrom(university, department, faculty);
  const primary = INDEXABLE_GENERATED.find((item) => item.path === page.path && item.canonical === item.path);
  const matches = placementsFor(university, page.departmentSlug);
  const params = new URLSearchParams();
  if (primary && primary.faculty !== page.faculty) {
    params.set("faculty", slugifyDepartment(page.faculty));
  } else if (!primary && matches.length > 1 && matches[0].faculty !== page.faculty) {
    params.set("faculty", slugifyDepartment(page.faculty));
  }
  const interest = String(focus || "").trim();
  if (interest) params.set("focus", interest);
  if (set > 0) params.set("set", String(set));
  const query = params.toString();
  return query ? `${page.path}?${query}` : page.path;
};

const asParams = (searchParams) => {
  if (searchParams instanceof URLSearchParams) return searchParams;
  return new URLSearchParams(searchParams || "");
};

export const resolveGenerated = (pathname, searchParams) => {
  const path = !pathname || pathname === "/" ? "/" : String(pathname).replace(/\/+$/, "");
  const match = path.match(/^\/project-topics\/([^/]+)\/([^/]+)$/);
  if (!match) return null;
  const institution = institutionBySlug.get(decodeURIComponent(match[1]).toLowerCase());
  if (!institution) return null;
  const departmentSlug = decodeURIComponent(match[2]).toLowerCase();
  const matches = placementsFor(institution.name, departmentSlug);
  if (!matches.length) return null;
  const params = asParams(searchParams);
  const facultySlug = (params.get("faculty") || "").toLowerCase();
  const candidates = INDEXABLE_GENERATED.filter(
    (item) => item.institutionSlug === institution.slug && item.departmentSlug === departmentSlug,
  );
  if (facultySlug) {
    const listed = candidates.find((item) => slugifyDepartment(item.faculty) === facultySlug);
    if (listed) return listed;
  } else if (candidates[0]) {
    return candidates[0];
  }
  const placement = facultySlug
    ? matches.find((item) => slugifyDepartment(item.faculty) === facultySlug)
    : matches[0];
  if (!placement) return null;
  return landingFrom(institution.name, placement.department, placement.faculty);
};

export const generatedIntro = (page) => {
  const place = page.campus?.town
    ? `${page.campus.town}, ${page.campus.stateLabel}`
    : page.university;
  return `${page.department} students at ${page.university} can start from the titles on this page. The campus is in ${place}. Some topics name a local government near that campus, and the rest are not tied to one place. Use a title as a starting point and confirm it with your supervisor.`;
};

export const relatedGenerated = (page, count = 6) =>
  INDEXABLE_GENERATED.filter(
    (item) =>
      item.canonical !== page.canonical &&
      (item.departmentSlug === page.departmentSlug || item.institutionSlug === page.institutionSlug),
  ).slice(0, count);

export const generatedJsonLd = (page, topics) => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      "@id": `${SITE_URL}${page.canonical}#collection`,
      url: `${SITE_URL}${page.canonical}`,
      name: page.h1,
      description: page.description,
      inLanguage: "en",
      dateModified: TOPICS_UPDATED,
      isPartOf: { "@id": `${SITE_URL}/#website` },
      about: [
        { "@type": "CollegeOrUniversity", name: page.university },
        { "@type": "Thing", name: page.department },
      ],
    },
    {
      "@type": "ItemList",
      "@id": `${SITE_URL}${page.canonical}#list`,
      numberOfItems: topics.length,
      itemListElement: topics.map((topic, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: topic.title,
      })),
    },
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Final year project topics", path: TOPIC_INDEX_PATH },
      { name: `${page.department} at ${page.short || page.university}`, path: page.canonical },
    ]),
  ],
});

const normalizePath = (pathname) => {
  if (!pathname || pathname === "/") return "/";
  return pathname.replace(/\/+$/, "");
};

export const resolveGeneratedTopicSeo = (pathname, searchParams) => {
  const path = normalizePath(pathname);
  if (!/^\/project-topics\/[^/]+\/[^/]+$/.test(path)) return null;
  const params = asParams(searchParams);
  const page = resolveGenerated(path, params);
  if (!page) {
    return {
      index: false,
      robots: "noindex, nofollow",
      title: `Topics not found | ${SITE_NAME}`,
      description: "That university and department are not in the FinalYearNG topic bank.",
      keywords: "final year project topics, FinalYearNG",
      canonical: `${SITE_URL}${TOPIC_INDEX_PATH}`,
      ogType: "website",
      prev: null,
      next: null,
    };
  }
  const focus = (params.get("focus") || "").trim();
  const setRaw = params.get("set");
  const personalized = Boolean(focus) || (setRaw !== null && setRaw !== "0");
  const listed = INDEXABLE_GENERATED.some((item) => item.canonical === page.canonical);
  return {
    index: listed && !personalized,
    robots: listed && !personalized ? INDEX_ROBOTS : "noindex, follow",
    title: page.title,
    description: page.description,
    keywords: page.keywords,
    canonical: `${SITE_URL}${page.canonical}`,
    ogType: "website",
    published: TOPICS_UPDATED,
    modified: TOPICS_UPDATED,
    prev: null,
    next: null,
  };
};

const lasuMass = INDEXABLE_GENERATED.find(
  (page) => page.university === "Lagos State University" && page.department === "Mass Communication",
);

export const POPULAR_DEPARTMENTS = [
  {
    label: "Computer Science",
    note: "Written topics",
    slug: "computer-science",
    aliases: [],
    to: getDepartmentByName("Computer Science").path,
  },
  {
    label: "Nursing",
    note: "Written topics",
    slug: "nursing-science",
    aliases: ["nursing"],
    to: getDepartmentByName("Nursing Science").path,
  },
  {
    label: "Mass Communication",
    note: "Lagos State University",
    slug: "mass-communication",
    aliases: ["mass-comm"],
    to: lasuMass.canonical,
  },
  {
    label: "Accounting",
    note: "Written topics",
    slug: "accounting",
    aliases: [],
    to: getDepartmentByName("Accounting").path,
  },
  {
    label: "Law",
    note: "Public law topics",
    slug: "public-law",
    aliases: ["law"],
    to: getDepartmentByName("Public Law").path,
  },
];

export const departmentQueryTarget = (value) => {
  const slug = String(value || "").trim().toLowerCase();
  if (!slug) return "";
  const popular = POPULAR_DEPARTMENTS.find((item) => item.slug === slug || item.aliases.includes(slug));
  if (popular) return popular.to;
  const catalogue = getDepartment(slug);
  if (catalogue) return catalogue.path;
  const landing = INDEXABLE_GENERATED.find((item) => item.departmentSlug === slug);
  return landing?.canonical || "";
};
