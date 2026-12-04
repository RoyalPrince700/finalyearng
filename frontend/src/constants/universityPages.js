/**
 * One indexable page per university at /universities/:slug.
 * Landing-page pills and the universities directory link here.
 */
import { DEPARTMENTS } from "./departmentPages.js";
import { breadcrumbJsonLd } from "./projectTopics.js";
import { INDEX_ROBOTS, SITE_NAME, SITE_URL } from "./site.js";
import { UNIVERSITY_DATA } from "./universities.js";

export const UNIVERSITY_INDEX_PATH = "/universities";

/** Short names students actually type. Only schools where the acronym is unambiguous. */
const ABBREVIATIONS = {
  "Abia State University": "ABSU",
  "Abubakar Tafawa Balewa University": "ATBU",
  "Adamawa State University": "ADSU",
  "Adekunle Ajasin University": "AAUA",
  "Afe Babalola University": "ABUAD",
  "Ahmadu Bello University": "ABU",
  "Akwa Ibom State University": "AKSU",
  "Ambrose Alli University": "AAU",
  "American University of Nigeria": "AUN",
  "Bayero University Kano": "BUK",
  "Benue State University": "BSU",
  "Covenant University": "CU",
  "Cross River State University of Science & Technology": "CRUTECH",
  "Delta State University": "DELSU",
  "Ebonyi State University": "EBSU",
  "Ekiti State University": "EKSU",
  "Enugu State University of Science and Technology": "ESUT",
  "Federal University of Technology Akure": "FUTA",
  "Federal University of Technology Minna": "FUTMINNA",
  "Gombe State University": "GSU",
  "Imo State University": "IMSU",
  "Joseph Ayo Babalola University": "JABU",
  "Kaduna State University": "KASU",
  "Kwara State University": "KWASU",
  "Lagos State University": "LASU",
  "Nasarawa State University": "NSUK",
  "National Open University of Nigeria": "NOUN",
  "Niger Delta University": "NDU",
  "Nnamdi Azikiwe University": "UNIZIK",
  "Obafemi Awolowo University": "OAU",
  "Ondo State University of Science and Technology": "OSUSTECH",
  "Osun State University": "UNIOSUN",
  "Plateau State University": "PLASU",
  "Redeemer's University": "RUN",
  "Rivers State University": "RSU",
  "University of Abuja": "UNIABUJA",
  "University of Benin": "UNIBEN",
  "University of Calabar": "UNICAL",
  "University of Ibadan": "UI",
  "University of Ilorin": "UNILORIN",
  "University of Jos": "UNIJOS",
  "University of Lagos": "UNILAG",
  "University of Maiduguri": "UNIMAID",
  "University of Nigeria, Nsukka": "UNN",
  "University of Port Harcourt": "UNIPORT",
  "University of Uyo": "UNIUYO",
};

/** Old acronyms still used in searches, in addition to the current short name. */
const EXTRA_KEYWORDS = {
  "Rivers State University": ["RSUST final year project topics"],
};

/** Department labels in the university list that match a catalogue department under another name. */
const DEPARTMENT_ALIASES = {
  accountancy: "Accounting",
  "electrical electronics engineering": "Electrical and Electronics Engineering",
  "medicine and surgery": "Medicine",
};

export const slugifyUniversity = (name) =>
  name
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/&/g, " and ")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const normalizeDepartment = (name) =>
  name
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/\//g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");

const catalogueByNormalName = new Map(
  DEPARTMENTS.map((department) => [normalizeDepartment(department.name), department]),
);

const catalogueDepartment = (name) => {
  const direct = catalogueByNormalName.get(normalizeDepartment(name));
  if (direct) return direct;
  const alias = DEPARTMENT_ALIASES[normalizeDepartment(name)];
  if (!alias) return null;
  return catalogueByNormalName.get(normalizeDepartment(alias)) || null;
};

const absolute = (path) => `${SITE_URL}${path === "/" ? "/" : path}`;

const withBrand = (value) => {
  const branded = `${value} | ${SITE_NAME}`;
  return branded.length <= 70 ? branded : value;
};

const pageTitle = (name, abbreviation) =>
  abbreviation
    ? withBrand(`${abbreviation} Final Year Project Topics | ${name}`)
    : withBrand(`${name} Final Year Project Topics`);

const pageDescription = ({ name, abbreviation, facultyCount, departmentCount }) => {
  const who = abbreviation ? `${abbreviation} (${name})` : name;
  const text = `${who} final year project topics across ${facultyCount} faculties and ${departmentCount} departments.`;
  if (text.length <= 160) return text;
  return `${name} final year project topics for undergraduate students in Nigeria.`;
};

const buildUniversities = () => {
  const records = Object.entries(UNIVERSITY_DATA).map(([name, data]) => {
    const abbreviation = ABBREVIATIONS[name] || null;
    const faculties = Object.entries(data.faculties || {}).map(([facultyName, departments]) => ({
      name: facultyName,
      departments: departments.map((departmentName) => {
        const catalogue = catalogueDepartment(departmentName);
        return {
          name: departmentName,
          topicPath: catalogue ? catalogue.path : null,
        };
      }),
    }));
    const departmentCount = faculties.reduce((total, faculty) => total + faculty.departments.length, 0);
    const linkedDepartments = faculties.flatMap((faculty) =>
      faculty.departments.filter((department) => department.topicPath),
    );
    const computerScience = linkedDepartments.find(
      (department) => normalizeDepartment(department.name) === "computer science",
    );
    const slug = slugifyUniversity(name);
    const path = `${UNIVERSITY_INDEX_PATH}/${slug}`;
    const facultyCount = faculties.length;
    const namedFaculties = faculties
      .slice(0, 4)
      .map((faculty) => faculty.name)
      .join(", ");
    const remainingFaculties = facultyCount - Math.min(4, facultyCount);
    const facultySentence =
      facultyCount === 0
        ? `${name} is included in FinalYearNG.`
        : `${name}${abbreviation ? ` (${abbreviation})` : ""} is listed here with ${facultyCount} faculties and ${departmentCount} departments, including ${namedFaculties}${
            remainingFaculties > 0 ? `, and ${remainingFaculties} more` : ""
          }.`;

    const searchPhrase = abbreviation
      ? `${abbreviation} final year project topics`
      : `${name} final year project topics`;

    const paragraphs = [
      `${facultySentence} Students looking for ${searchPhrase} can start from the department they are registered in.`,
      linkedDepartments.length > 0
        ? `${linkedDepartments.length} of these departments already have undergraduate topic ideas in the catalogue. Open a linked department to read them, or create an account and set ${name} so drafts follow that faculty. Confirm the department against your own faculty list before you register a topic.`
        : `Create an account and set ${name} so topic suggestions and chapter drafts follow your faculty and department. Confirm the department against your own faculty list before you register a topic.`,
    ];

    const keywordParts = [];
    if (abbreviation) {
      keywordParts.push(`${abbreviation} final year project topics`, `${abbreviation} project topics`);
    }
    keywordParts.push(`${name} final year project topics`, `${name} project topics`);
    if (computerScience) {
      keywordParts.push(
        abbreviation
          ? `${abbreviation} computer science project topics`
          : `${name} computer science project topics`,
      );
    }
    if (EXTRA_KEYWORDS[name]) keywordParts.push(...EXTRA_KEYWORDS[name]);
    keywordParts.push("Nigerian university project topics", "FinalYearNG");

    return {
      name,
      slug,
      path,
      abbreviation,
      h1: abbreviation
        ? `${name} (${abbreviation}) final year project topics`
        : `${name} final year project topics`,
      title: pageTitle(name, abbreviation),
      description: pageDescription({ name, abbreviation, facultyCount, departmentCount }),
      keywords: keywordParts.join(", "),
      paragraphs,
      facultyCount,
      departmentCount,
      linkedDepartmentCount: linkedDepartments.length,
      computerSciencePath: computerScience?.topicPath || null,
      faculties,
    };
  });

  const slugs = new Set();
  for (const record of records) {
    if (slugs.has(record.slug)) throw new Error(`Duplicate university slug: ${record.slug}`);
    slugs.add(record.slug);
  }
  return records;
};

export const UNIVERSITY_PAGES = buildUniversities();

const bySlug = new Map(UNIVERSITY_PAGES.map((university) => [university.slug, university]));
const byName = new Map(UNIVERSITY_PAGES.map((university) => [university.name, university]));

export const getUniversityPage = (slug) => bySlug.get(slug) || null;

export const getUniversityPageByName = (name) => byName.get(name) || null;

export const relatedUniversities = (university, count = 8) => {
  const index = UNIVERSITY_PAGES.findIndex((item) => item.slug === university.slug);
  if (index < 0) return [];
  const related = [];
  for (let step = 1; related.length < count && step < UNIVERSITY_PAGES.length; step += 1) {
    related.push(UNIVERSITY_PAGES[(index + step) % UNIVERSITY_PAGES.length]);
  }
  return related;
};

export const breadcrumbsForUniversity = (university) => [
  { name: "Home", path: "/" },
  { name: "Universities", path: UNIVERSITY_INDEX_PATH },
  { name: university.name, path: university.path },
];

export const universityJsonLd = (university) => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      "@id": `${absolute(university.path)}#collection`,
      url: absolute(university.path),
      name: university.h1,
      description: university.description,
      inLanguage: "en",
      isPartOf: { "@id": `${SITE_URL}/#website` },
      about: {
        "@type": "CollegeOrUniversity",
        name: university.name,
        ...(university.abbreviation ? { alternateName: university.abbreviation } : {}),
      },
    },
    {
      "@type": "ItemList",
      "@id": `${absolute(university.path)}#faculties`,
      numberOfItems: university.faculties.length,
      itemListElement: university.faculties.map((faculty, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: faculty.name,
      })),
    },
    breadcrumbJsonLd(breadcrumbsForUniversity(university)),
  ],
});

const notFoundSeo = () => ({
  index: false,
  robots: "noindex, nofollow",
  title: `University not found | ${SITE_NAME}`,
  description: "That university is not in the FinalYearNG faculty and department list.",
  keywords: "Nigerian universities, final year project topics, FinalYearNG",
  canonical: absolute(UNIVERSITY_INDEX_PATH),
  ogType: "website",
  prev: null,
  next: null,
});

export const resolveUniversitySeo = (pathname) => {
  const path = !pathname || pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
  if (path === UNIVERSITY_INDEX_PATH || !path.startsWith(`${UNIVERSITY_INDEX_PATH}/`)) return null;

  const match = path.match(/^\/universities\/([^/]+)$/);
  if (!match) return notFoundSeo();

  const university = getUniversityPage(decodeURIComponent(match[1]));
  if (!university) return notFoundSeo();

  return {
    index: true,
    robots: INDEX_ROBOTS,
    title: university.title,
    description: university.description,
    keywords: university.keywords,
    canonical: absolute(university.path),
    ogType: "website",
    prev: null,
    next: null,
  };
};
