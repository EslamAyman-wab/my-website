/**
 * Pure normalization and validation functions with zero DOM dependencies.
 * All validation error messages are returned in natural Arabic for students & parents.
 */

import { OTHER_SCHOOL_OPTION, findGradeByName } from "./config.js";

/**
 * Matches Arabic Unicode letters (including hamzas, ta marbuta, alif maqsura) and single spaces.
 */
export const ARABIC_NAME_REGEX = /^[\u0621-\u063A\u0641-\u064A]+(?:\s+[\u0621-\u063A\u0641-\u064A]+)*$/;

/**
 * Matches valid Egyptian mobile phone numbers: 11 digits starting with 010, 011, 012, or 015.
 */
export const EGYPTIAN_PHONE_REGEX = /^01[0125]\d{8}$/;

/**
 * Trims leading/trailing whitespace and collapses consecutive spaces into one.
 * @param {string} value
 * @returns {string}
 */
export function normalizeWhitespace(value) {
  return String(value || "").trim().replace(/\s+/g, " ");
}

/**
 * Normalizes Arabic-Indic (٠-٩) and Extended Arabic-Indic/Persian (۰-۹) digits to ASCII (0-9),
 * and strips spaces and dashes before phone validation.
 * @param {string} value
 * @returns {string}
 */
export function normalizePhoneNumber(value) {
  return String(value || "")
    .replace(/[\u0660-\u0669]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (digit) => String(digit.charCodeAt(0) - 0x06F0))
    .replace(/[\s-]+/g, "");
}

/**
 * Validates the student's quadruple Arabic full name.
 * Requires Arabic letters only, at least 3 words, and each word >= 2 characters.
 * @param {string} value
 * @returns {string} Empty string if valid, or Arabic error message.
 */
export function validateFullName(value) {
  const cleaned = normalizeWhitespace(value);
  if (!cleaned) {
    return "يرجى إدخال الاسم الرباعي للطالب.";
  }
  if (!ARABIC_NAME_REGEX.test(cleaned)) {
    return "يرجى إدخال حروف عربية ومسافات فقط بدون أرقام أو رموز.";
  }
  const words = cleaned.split(" ");
  if (words.length < 3) {
    return "يرجى إدخال الاسم ثلاثياً أو رباعياً (3 كلمات على الأقل).";
  }
  if (words.some((word) => word.length < 2)) {
    return "يجب ألا يقل أي جزء من الاسم عن حرفين.";
  }
  return "";
}

/**
 * Validates that the selected grade exists in the supported GRADES catalog.
 * @param {string} value
 * @returns {string}
 */
export function validateGrade(value) {
  if (!value || !findGradeByName(value)) {
    return "يرجى اختيار الصف الدراسي.";
  }
  return "";
}

/**
 * Validates the education track radio selection ("عربي" or "لغات").
 * @param {string} value
 * @returns {string}
 */
export function validateEduType(value) {
  if (value !== "عربي" && value !== "لغات") {
    return "يرجى اختيار نوع التعليم (عربي أو لغات).";
  }
  return "";
}

/**
 * Validates an Egyptian mobile phone number after digit normalization.
 * Matching student and parent numbers is intentionally permitted for primary students.
 * @param {string} value
 * @param {"student" | "parent"} owner
 * @returns {string}
 */
export function validateEgyptianPhone(value, owner = "student") {
  const normalized = normalizePhoneNumber(value);
  if (!normalized) {
    return owner === "parent"
      ? "يرجى إدخال رقم هاتف ولي الأمر."
      : "يرجى إدخال رقم هاتف الطالب.";
  }
  if (!EGYPTIAN_PHONE_REGEX.test(normalized)) {
    return "أدخل رقم موبايل مصري صحيح (11 رقماً يبدأ بـ 010 أو 011 أو 012 أو 015).";
  }
  return "";
}

/**
 * Validates school dropdown selection.
 * @param {string} value
 * @returns {string}
 */
export function validateSchool(value) {
  if (!String(value || "").trim()) {
    return "يرجى اختيار المدرسة من القائمة.";
  }
  return "";
}

/**
 * Validates the conditional custom school text input when "أخرى" is selected.
 * @param {string} value
 * @param {string} selectedSchool
 * @returns {string}
 */
export function validateOtherSchool(value, selectedSchool) {
  if (selectedSchool !== OTHER_SCHOOL_OPTION) {
    return "";
  }
  const cleaned = normalizeWhitespace(value);
  if (!cleaned) {
    return "يرجى كتابة اسم المدرسة.";
  }
  if (cleaned.length < 3) {
    return "يجب ألا يقل اسم المدرسة عن 3 أحرف.";
  }
  return "";
}

/**
 * Validates a single named form field against the current form data snapshot.
 * @param {string} fieldName
 * @param {object} formData
 * @returns {string}
 */
export function validateSingleField(fieldName, formData) {
  switch (fieldName) {
    case "name":
      return validateFullName(formData.name);
    case "grade":
      return validateGrade(formData.grade);
    case "eduType":
      return validateEduType(formData.eduType);
    case "studentPhone":
      return validateEgyptianPhone(formData.studentPhone, "student");
    case "parentPhone":
      return validateEgyptianPhone(formData.parentPhone, "parent");
    case "school":
      return validateSchool(formData.school);
    case "otherSchool":
      return validateOtherSchool(formData.otherSchool, formData.school);
    default:
      return "";
  }
}

/**
 * Returns the ordered list of active field names for the current school selection.
 * @param {string} selectedSchool
 * @returns {string[]}
 */
export function getActiveFieldNames(selectedSchool) {
  const fields = ["name", "grade", "eduType", "studentPhone", "parentPhone", "school"];
  if (selectedSchool === OTHER_SCHOOL_OPTION) {
    fields.push("otherSchool");
  }
  return fields;
}

/**
 * Validates the complete form data object and returns overall validity and per-field errors.
 * @param {object} formData
 * @returns {{ isValid: boolean, errors: Record<string, string> }}
 */
export function validateFormData(formData) {
  const errors = {};
  const activeFields = getActiveFieldNames(formData.school);

  activeFields.forEach((fieldName) => {
    const message = validateSingleField(fieldName, formData);
    if (message) {
      errors[fieldName] = message;
    }
  });

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}
