/**
 * Network submission layer compatible with both Google Apps Script Web Apps
 * and Google Forms (formResponse) endpoints using URLSearchParams and AbortController.
 */

import { OTHER_SCHOOL_OPTION, REQUEST_TIMEOUT_MS, findGradeByName } from "./config.js";
import { normalizePhoneNumber, normalizeWhitespace } from "./validators.js";

const GOOGLE_FORMS_PATTERN = /docs\.google\.com\/forms\/.*\/formResponse/i;

/**
 * Custom error class carrying a machine-readable code and user-facing Arabic message.
 */
export class SubmissionError extends Error {
  constructor(code, userMessage) {
    super(userMessage);
    this.name = "SubmissionError";
    this.code = code;
    this.userMessage = userMessage;
  }
}

/**
 * Detects whether the target URL is a Google Forms formResponse endpoint.
 * @param {string} url
 * @returns {boolean}
 */
export function isGoogleFormsEndpoint(url) {
  return GOOGLE_FORMS_PATTERN.test(String(url || ""));
}

/**
 * Builds normalized submission values and maps them into URLSearchParams via FORM_FIELDS_MAP.
 * @param {object} rawFormData
 * @param {Record<string, string>} fieldsMap
 * @returns {{ params: URLSearchParams, normalizedData: object }}
 */
export function buildFormPayload(rawFormData, fieldsMap = {}) {
  const gradeRecord = findGradeByName(rawFormData.grade);
  const resolvedStage = gradeRecord ? gradeRecord.stage : String(rawFormData.stage || "");
  const resolvedSchool =
    rawFormData.school === OTHER_SCHOOL_OPTION
      ? normalizeWhitespace(rawFormData.otherSchool)
      : String(rawFormData.school || "");

  const normalizedData = {
    stage: resolvedStage,
    name: normalizeWhitespace(rawFormData.name),
    grade: String(rawFormData.grade || ""),
    eduType: String(rawFormData.eduType || ""),
    studentPhone: normalizePhoneNumber(rawFormData.studentPhone),
    parentPhone: normalizePhoneNumber(rawFormData.parentPhone),
    school: resolvedSchool
  };

  const params = new URLSearchParams();
  Object.entries(normalizedData).forEach(([key, value]) => {
    const mappedField = fieldsMap[key] || key;
    params.append(mappedField, value);
  });

  return { params, normalizedData };
}

/**
 * Submits student registration data to the configured endpoint with offline check
 * and a 15-second AbortController timeout.
 * @param {object} rawFormData
 * @param {object} env
 * @returns {Promise<object>} Normalized submitted record.
 */
export async function submitRegistration(rawFormData, env) {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    throw new SubmissionError(
      "OFFLINE",
      "لا يوجد اتصال بالإنترنت حالياً. يرجى التحقق من الشبكة والمحاولة مرة أخرى."
    );
  }

  const endpoint = String(env.FORM_ENDPOINT || "").trim();
  if (!endpoint) {
    throw new SubmissionError(
      "MISSING_ENDPOINT",
      "لم يتم ضبط رابط استقبال البيانات. يرجى التواصل مع إدارة الأكاديمية."
    );
  }

  const { params, normalizedData } = buildFormPayload(rawFormData, env.FORM_FIELDS_MAP);
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const fetchOptions = {
      method: "POST",
      body: params,
      signal: controller.signal
    };

    // Google Forms formResponse does not return CORS headers; no-cors yields an opaque success response
    if (isGoogleFormsEndpoint(endpoint)) {
      fetchOptions.mode = "no-cors";
    }

    const response = await fetch(endpoint, fetchOptions);

    if (!response.ok && response.type !== "opaque") {
      throw new SubmissionError(
        "HTTP_ERROR",
        "حدث خطأ غير متوقع من الخادم أثناء حفظ البيانات. يرجى المحاولة مرة أخرى."
      );
    }

    return normalizedData;
  } catch (error) {
    if (error instanceof SubmissionError) {
      throw error;
    }
    if (error && error.name === "AbortError") {
      throw new SubmissionError(
        "TIMEOUT",
        "انتهت مهلة الاتصال بالخادم (15 ثانية). بياناتك محفوظة، يرجى المحاولة مرة أخرى."
      );
    }
    throw new SubmissionError(
      "NETWORK_ERROR",
      "تعذر الاتصال بالخادم حالياً. تأكد من اتصالك بالإنترنت وحاول مرة أخرى."
    );
  } finally {
    window.clearTimeout(timeoutId);
  }
}
