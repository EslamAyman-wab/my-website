/**
 * Default runtime environment configuration and academic stage/grade metadata.
 * Pre-injected window.ENV values (e.g., from Vercel build) override these defaults.
 */

export const DEFAULT_ENV = Object.freeze({
  FORM_ENDPOINT: "https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec",
  FORM_FIELDS_MAP: Object.freeze({
    stage: "entry.111",
    name: "entry.222",
    grade: "entry.333",
    eduType: "entry.444",
    studentPhone: "entry.555",
    parentPhone: "entry.666",
    school: "entry.777"
  }),
  SITE_NAME: "أكاديمية مستر إسلام - ICT",
  WHATSAPP_COMMUNITY_URL: "https://whatsapp.com/channel/YOUR_CHANNEL_ID",
  SCHOOLS: Object.freeze([
    "مدرسة السلام الابتدائية",
    "مدرسة النصر الإعدادية",
    "مدرسة الأمل لغات",
    "مدرسة المستقبل الرسمية",
    "أخرى"
  ])
});

export const OTHER_SCHOOL_OPTION = "أخرى";
export const REQUEST_TIMEOUT_MS = 15000;
export const TOAST_AUTO_DISMISS_MS = 6000;

/**
 * Supported Egyptian primary and preparatory grades for the academy portal.
 */
export const GRADES = Object.freeze([
  Object.freeze({
    id: "primary-4",
    stage: "المرحلة الابتدائية",
    grade: "الصف الرابع الابتدائي",
    shortLabel: "4 ابتدائي",
    badge: "4",
    stageType: "primary"
  }),
  Object.freeze({
    id: "primary-5",
    stage: "المرحلة الابتدائية",
    grade: "الصف الخامس الابتدائي",
    shortLabel: "5 ابتدائي",
    badge: "5",
    stageType: "primary"
  }),
  Object.freeze({
    id: "primary-6",
    stage: "المرحلة الابتدائية",
    grade: "الصف السادس الابتدائي",
    shortLabel: "6 ابتدائي",
    badge: "6",
    stageType: "primary"
  }),
  Object.freeze({
    id: "prep-1",
    stage: "المرحلة الإعدادية",
    grade: "الصف الأول الإعدادي",
    shortLabel: "1 إعدادي",
    badge: "1",
    stageType: "prep"
  }),
  Object.freeze({
    id: "prep-2",
    stage: "المرحلة الإعدادية",
    grade: "الصف الثاني الإعدادي",
    shortLabel: "2 إعدادي",
    badge: "2",
    stageType: "prep"
  })
]);

/**
 * Safely merges pre-injected window.ENV overrides with DEFAULT_ENV.
 * @returns {object} Resolved runtime configuration object.
 */
export function getEnv() {
  const injected =
    typeof window !== "undefined" && window.ENV && typeof window.ENV === "object"
      ? window.ENV
      : {};

  const mergedFieldsMap = Object.assign(
    {},
    DEFAULT_ENV.FORM_FIELDS_MAP,
    injected.FORM_FIELDS_MAP && typeof injected.FORM_FIELDS_MAP === "object"
      ? injected.FORM_FIELDS_MAP
      : {}
  );

  const schools =
    Array.isArray(injected.SCHOOLS) && injected.SCHOOLS.length > 0
      ? [...injected.SCHOOLS]
      : [...DEFAULT_ENV.SCHOOLS];

  const resolved = Object.assign({}, DEFAULT_ENV, injected, {
    FORM_FIELDS_MAP: mergedFieldsMap,
    SCHOOLS: schools
  });

  if (typeof window !== "undefined") {
    window.ENV = resolved;
  }

  return resolved;
}

/**
 * Finds a grade metadata record by its full Arabic grade name.
 * @param {string} gradeName
 * @returns {object | null}
 */
export function findGradeByName(gradeName) {
  return GRADES.find((item) => item.grade === gradeName) || null;
}
