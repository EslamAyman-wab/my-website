/**
 * Application entry point: wires state machine, smart validation, API submission,
 * UI interactions, and safe PWA Service Worker registration.
 */

import { getEnv, OTHER_SCHOOL_OPTION, findGradeByName } from "./config.js";
import { APP_STATES, createAppStore } from "./state.js";
import {
  getActiveFieldNames,
  normalizePhoneNumber,
  validateFormData,
  validateSingleField
} from "./validators.js";
import { SubmissionError, submitRegistration } from "./api.js";
import { createUIController } from "./ui.js";

const env = getEnv();
const store = createAppStore();
const ui = createUIController(env);

/**
 * Evaluates full form validity silently and updates submit button disabled state.
 */
function syncSubmitButton() {
  if (store.getState().screen === APP_STATES.SUBMITTING) {
    ui.setSubmitEnabled(false);
    return;
  }
  const { isValid } = validateFormData(ui.getFormData());
  ui.setSubmitEnabled(isValid);
}

/**
 * Validates one field, renders inline error feedback, and tracks error state for smart validation.
 * @param {string} fieldName
 * @returns {boolean} True when valid.
 */
function runFieldValidation(fieldName) {
  const message = validateSingleField(fieldName, ui.getFormData());
  ui.setFieldError(fieldName, message);
  store.setFieldErrorStatus(fieldName, Boolean(message));
  return !message;
}

/**
 * Binds blur-first smart validation (switching to live input validation once errored).
 * @param {HTMLInputElement} control
 * @param {string} fieldName
 * @param {{ normalizePhone?: boolean }} options
 */
function bindSmartTextField(control, fieldName, options = {}) {
  control.addEventListener("blur", () => {
    if (options.normalizePhone) {
      control.value = normalizePhoneNumber(control.value);
    }
    runFieldValidation(fieldName);
    syncSubmitButton();
  });

  control.addEventListener("input", () => {
    if (store.hasFieldError(fieldName)) {
      runFieldValidation(fieldName);
    }
    syncSubmitButton();
  });
}

/**
 * Handles Screen 1 stage card click.
 * @param {object} gradeItem
 */
function handleStageCardSelect(gradeItem) {
  ui.elements.selectGrade.value = gradeItem.grade;
  store.setStageAndGrade(gradeItem.stage, gradeItem.grade);
  if (store.hasFieldError("grade")) {
    runFieldValidation("grade");
  }
  store.transition(APP_STATES.FORM_INPUT);
  syncSubmitButton();
}

/**
 * Handles validated registration submission to Google Apps Script / Google Forms.
 * @param {SubmitEvent} event
 */
async function handleFormSubmit(event) {
  event.preventDefault();
  if (store.getState().screen === APP_STATES.SUBMITTING) {
    return;
  }

  const formData = ui.getFormData();
  const activeFields = getActiveFieldNames(formData.school);
  let firstInvalidField = null;

  activeFields.forEach((fieldName) => {
    const isFieldValid = runFieldValidation(fieldName);
    if (!isFieldValid && !firstInvalidField) {
      firstInvalidField = fieldName;
    }
  });

  syncSubmitButton();

  if (firstInvalidField) {
    ui.focusField(firstInvalidField);
    ui.showToast("يرجى مراجعة الحقول المحددة باللون الأحمر قبل الإرسال.", "error");
    return;
  }

  store.transition(APP_STATES.SUBMITTING);

  try {
    const submitted = await submitRegistration(formData, env);
    store.setLastSubmission(submitted.name, submitted.grade);
    store.transition(APP_STATES.SUCCESS);
    ui.showToast("تم تسجيل بياناتك بنجاح! مرحباً بك في الأكاديمية.", "success");
  } catch (error) {
    store.transition(APP_STATES.FORM_INPUT);
    syncSubmitButton();

    const message =
      error instanceof SubmissionError
        ? error.userMessage
        : "تعذر إرسال البيانات حالياً. يرجى المحاولة مرة أخرى.";
    ui.showToast(message, "error");
  }
}

/**
 * Safely registers the Service Worker only under http: or https: protocols.
 */
function registerServiceWorkerSafely() {
  const { protocol } = window.location;
  const isHttpOrHttps = protocol === "https:" || protocol === "http:";
  if (!isHttpOrHttps || !("serviceWorker" in navigator)) {
    return;
  }

  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {
      // Silently ignore registration errors during local previews or unsupported contexts
    });
  });
}

/**
 * Bootstraps UI rendering, state subscriptions, and DOM event listeners.
 */
function bootstrap() {
  ui.initialize(handleStageCardSelect);

  store.subscribe((nextState, prevState) => {
    ui.renderState(nextState, prevState);
    if (nextState.screen === APP_STATES.FORM_INPUT) {
      syncSubmitButton();
    }
  });

  // Smart validation on text and phone inputs
  bindSmartTextField(ui.elements.inputName, "name");
  bindSmartTextField(ui.elements.inputStudentPhone, "studentPhone", { normalizePhone: true });
  bindSmartTextField(ui.elements.inputParentPhone, "parentPhone", { normalizePhone: true });
  bindSmartTextField(ui.elements.inputOtherSchool, "otherSchool");

  // Grade dropdown synchronization
  ui.elements.selectGrade.addEventListener("change", () => {
    const grade = ui.elements.selectGrade.value;
    const record = findGradeByName(grade);
    store.setStageAndGrade(record ? record.stage : "", grade);
    runFieldValidation("grade");
    syncSubmitButton();
  });

  ui.elements.selectGrade.addEventListener("blur", () => {
    runFieldValidation("grade");
    syncSubmitButton();
  });

  // Education type radio group
  ui.elements.radioEduInputs.forEach((radio) => {
    radio.addEventListener("change", () => {
      runFieldValidation("eduType");
      syncSubmitButton();
    });
  });

  // School dropdown & conditional custom school field
  ui.elements.selectSchool.addEventListener("change", () => {
    const selectedSchool = ui.elements.selectSchool.value;
    ui.toggleOtherSchoolField(selectedSchool);
    if (selectedSchool !== OTHER_SCHOOL_OPTION) {
      store.setFieldErrorStatus("otherSchool", false);
    }
    runFieldValidation("school");
    syncSubmitButton();
  });

  ui.elements.selectSchool.addEventListener("blur", () => {
    runFieldValidation("school");
    syncSubmitButton();
  });

  // Navigation & actions
  ui.elements.btnBackStage.addEventListener("click", () => {
    if (store.getState().screen !== APP_STATES.SUBMITTING) {
      store.transition(APP_STATES.STAGE_SELECT);
    }
  });

  ui.elements.form.addEventListener("submit", handleFormSubmit);

  ui.elements.btnRegisterAnother.addEventListener("click", () => {
    ui.hideToast();
    ui.resetFormUI();
    store.reset();
  });

  ui.elements.toastClose.addEventListener("click", ui.hideToast);

  // Initial render
  ui.renderState(store.getState(), null);
  syncSubmitButton();
  registerServiceWorkerSafely();
}

bootstrap();
