import React from 'react';
import {
  FLYWHEEL_TEXTS,
  HOME_TEXTS,
  KATERS_TEXTS,
  LEES_TEXTS,
  SEARLES_TEXTS,
  SONOMETER_TEXTS,
} from './experimentsContent';
import { EXACT_BANGLA_TEXTS } from './labContent';

/**
 * Single site-wide title used across <title>, Home page, headers, and printable reports.
 */
export const SITE_TITLE = HOME_TEXTS.title;

export interface CourseDefinition {
  /** Unique course code used in experiment.course (e.g. "PHY-1104") */
  code: string;
  /** Course title (e.g. "Practical-I") */
  name: string;
  /** Academic year (1–4) used to order courses: 1st year first, then 2nd, 3rd, 4th */
  year: 1 | 2 | 3 | 4;
  /** Optional semester number within the year for secondary sorting */
  semesterOrder?: number;
  /** Human-readable semester/year label (e.g. "1st Year 1st Semester") */
  semester?: string;
}

/**
 * Central course catalog.
 * Replace or extend this list when adding real syllabus courses.
 * Courses are automatically ordered by year (1st -> 2nd -> 3rd -> 4th).
 * Empty courses remain visible on the home page with "শীঘ্রই আসছে".
 */
export const COURSES: CourseDefinition[] = [
  {
    code: 'Practical-I',
    name: 'Practical-I',
    year: 1,
    semesterOrder: 1,
    semester: '',
  },
];

export interface ExperimentPageProps {
  onBackHome: () => void;
}

export interface ExperimentRegistryEntry {
  /** Unique URL slug (e.g. "flywheel" -> /#/flywheel) */
  id: string;
  /** Canonical hash route generated from id */
  route: string;
  /** Course code matching an entry in COURSES */
  course: string;
  /** Exact Bangla name */
  banglaName: string;
  /** Exact English name */
  englishName: string;
  /** Display title combining Bangla and English name */
  title: string;
  /** Short Bangla subtitle describing the aim */
  subtitle: string;
  /** Primary formula shown on the home card */
  formula: string;
  /** Lazy-loaded experiment page component following the standard template */
  component: React.LazyExoticComponent<React.FC<ExperimentPageProps>>;
}

function createRegistryEntry(
  entry: Omit<ExperimentRegistryEntry, 'route'>
): ExperimentRegistryEntry {
  return {
    ...entry,
    route: `/#/${entry.id}`,
  };
}

/**
 * SINGLE CENTRAL REGISTRY OF ALL EXPERIMENTS.
 * Home page cards, course sections, top navigation, hash routes,
 * copy-link share URLs, and dynamic page titles are ALL generated from this list.
 *
 * To add a new experiment in the future:
 * 1. Create its page component under src/pages/<Name>Page.tsx using ExperimentShell.
 * 2. Add ONE entry to EXPERIMENTS_REGISTRY below with its `course` code.
 * No edits to App.tsx, HomePage.tsx, or shareLink.ts are required.
 */
export const EXPERIMENTS_REGISTRY: ExperimentRegistryEntry[] = [
  createRegistryEntry({
    id: 'katers-pendulum',
    course: 'Practical-I',
    banglaName: 'কেটার দোলক',
    englishName: "Kater's Pendulum",
    title: KATERS_TEXTS.title,
    subtitle: KATERS_TEXTS.subtitle,
    formula: 'g = 4π²L / T²',
    component: React.lazy(() =>
      import('../pages/KatersPendulumPage').then((m) => ({
        default: m.KatersPendulumPage,
      }))
    ),
  }),
  createRegistryEntry({
    id: 'searles-apparatus',
    course: 'Practical-I',
    banglaName: 'সিয়ারলের যন্ত্র',
    englishName: "Searle's Apparatus",
    title: SEARLES_TEXTS.title,
    subtitle: SEARLES_TEXTS.subtitle,
    formula: 'Y = MgL / (πr²e)',
    component: React.lazy(() =>
      import('../pages/SearlesApparatusPage').then((m) => ({
        default: m.SearlesApparatusPage,
      }))
    ),
  }),
  createRegistryEntry({
    id: 'flywheel',
    course: 'Practical-I',
    banglaName: 'ফ্লাইহুইল',
    englishName: 'Flywheel',
    title: FLYWHEEL_TEXTS.title,
    subtitle: FLYWHEEL_TEXTS.subtitle,
    formula: 'I=mr²(gt²/2h−1)·n₂/(n₁+n₂)',
    component: React.lazy(() =>
      import('../pages/FlywheelPage').then((m) => ({
        default: m.FlywheelPage,
      }))
    ),
  }),
  createRegistryEntry({
    id: 'meter-bridge',
    course: 'Practical-I',
    banglaName: 'মিটার ব্রিজ',
    englishName: 'Meter Bridge',
    title: EXACT_BANGLA_TEXTS.title,
    subtitle: EXACT_BANGLA_TEXTS.subtitle,
    formula: 'X = S · l / (100 − l)',
    component: React.lazy(() =>
      import('../pages/MeterBridgePage').then((m) => ({
        default: m.MeterBridgePage,
      }))
    ),
  }),
  createRegistryEntry({
    id: 'sonometer',
    course: 'Practical-I',
    banglaName: 'সোনোমিটার',
    englishName: 'Sonometer',
    title: SONOMETER_TEXTS.title,
    subtitle: SONOMETER_TEXTS.subtitle,
    formula: 'n = (1 / 2l)√(T / μ)',
    component: React.lazy(() =>
      import('../pages/SonometerPage').then((m) => ({
        default: m.SonometerPage,
      }))
    ),
  }),
  createRegistryEntry({
    id: 'lees-disc',
    course: 'Practical-I',
    banglaName: 'লীর ডিস্ক',
    englishName: "Lee's Disc",
    title: LEES_TEXTS.title,
    subtitle: LEES_TEXTS.subtitle,
    formula: 'K = m·s·(dT/dt)·d / [A(T₁ − T₂)]',
    component: React.lazy(() =>
      import('../pages/LeesDiscPage').then((m) => ({
        default: m.LeesDiscPage,
      }))
    ),
  }),
];

export type AppRoute = 'home' | string;

export interface CourseSection<T extends Pick<ExperimentRegistryEntry, 'course' | 'banglaName' | 'englishName' | 'title'> = ExperimentRegistryEntry> {
  course: CourseDefinition;
  headline: string;
  sectionId: string;
  experiments: T[];
}

export function getExperimentSlugs(): string[] {
  return EXPERIMENTS_REGISTRY.map((entry) => entry.id);
}

export function getExperimentById(id: string): ExperimentRegistryEntry | undefined {
  return EXPERIMENTS_REGISTRY.find((entry) => entry.id === id);
}

export function getCourseSectionId(courseCode: string): string {
  const slug = courseCode
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `course-${slug || 'section'}`;
}

/**
 * Formats a course headline as:
 * "PHY-1104 · Practical-I · 1st Year 1st Semester"
 * Omits blank segments and avoids duplicating code when code === name.
 */
export function formatCourseHeadline(course: CourseDefinition): string {
  const parts: string[] = [];
  const code = course.code.trim();
  const name = course.name.trim();
  const semester = (course.semester ?? '').trim();

  if (code) parts.push(code);
  if (name && name.toLowerCase() !== code.toLowerCase()) parts.push(name);
  if (semester) parts.push(semester);

  return parts.join(' · ');
}

/**
 * Returns courses ordered by academic year (1st -> 2nd -> 3rd -> 4th),
 * then semesterOrder, preserving definition order for ties.
 */
export function getSortedCourses(courses: CourseDefinition[] = COURSES): CourseDefinition[] {
  return [...courses].sort((a, b) => {
    if (a.year !== b.year) return a.year - b.year;
    return (a.semesterOrder ?? 0) - (b.semesterOrder ?? 0);
  });
}

/**
 * Returns experiments belonging to a given course code, preserving registry order.
 */
export function getExperimentsByCourse(
  courseCode: string,
  experiments: ExperimentRegistryEntry[] = EXPERIMENTS_REGISTRY
): ExperimentRegistryEntry[] {
  return experiments.filter((entry) => entry.course === courseCode);
}

/**
 * Filters experiments by Bangla or English name (case-insensitive substring match).
 */
export function filterExperimentsByQuery<
  T extends Pick<ExperimentRegistryEntry, 'banglaName' | 'englishName' | 'title'>
>(experiments: T[], query: string): T[] {
  const q = query.trim().toLowerCase();
  if (!q) return experiments;
  return experiments.filter(
    (entry) =>
      entry.banglaName.toLowerCase().includes(q) ||
      entry.englishName.toLowerCase().includes(q) ||
      entry.title.toLowerCase().includes(q)
  );
}

/**
 * Builds ordered course sections for the home page.
 * - When query is empty: keeps all courses (so empty courses display "শীঘ্রই আসছে").
 * - When query is non-empty: filters experiments across all courses and returns only matching courses.
 */
export function buildCourseSections<
  T extends Pick<ExperimentRegistryEntry, 'course' | 'banglaName' | 'englishName' | 'title'>
>(
  courses: CourseDefinition[],
  experiments: T[],
  query = ''
): CourseSection<T>[] {
  const isSearching = query.trim().length > 0;
  const filtered = filterExperimentsByQuery(experiments, query);

  return getSortedCourses(courses)
    .map((course) => ({
      course,
      headline: formatCourseHeadline(course),
      sectionId: getCourseSectionId(course.code),
      experiments: filtered.filter((entry) => entry.course === course.code),
    }))
    .filter((section) => !isSearching || section.experiments.length > 0);
}

export function getExperimentRoute(id: string): string {
  const entry = getExperimentById(id);
  return entry ? entry.route : '/#/';
}

export function buildDocumentTitle(route: AppRoute): string {
  if (route === 'home') {
    return SITE_TITLE;
  }
  const entry = getExperimentById(route);
  return entry ? `${entry.title} | ${SITE_TITLE}` : SITE_TITLE;
}
