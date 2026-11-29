/**
 * DOM controller responsible for rendering views, managing focus and scroll transitions,
 * updating stepper indicators, displaying inline validation feedback, and controlling Toasts.
 */

import { GRADES, OTHER_SCHOOL_OPTION, TOAST_AUTO_DISMISS_MS, findGradeByName } from "./config.js";
import { APP_STATES } from "./state.js";

/**
 * Creates the UI controller bound to the document DOM elements.
 * @param {object} env Resolved runtime environment configuration.
 */
export function createUIController(env) {
  const byId = (id) => document.getElementById(id);

  const elements = {
    siteNameHeading: byId("site-name-heading"),
    footerSiteName: byId("footer-site-name"),
    footerYear: byId("footer-year"),

    steps: [byId("step-1"), byId("step-2"), byId("step-3")],

    viewStageSelect: byId("view-stage-select"),
    viewFormInput: byId("view-form-input"),
    viewSuccess: byId("view-success"),

    headingStageSelect: byId("heading-stage-select"),
    headingFormInput: byId("heading-form-input"),
    headingSuccess: byId("heading-success"),

    stageCardsContainer: byId("stage-cards-container"),
    btnBackStage: byId("btn-back-stage"),
    selectedStageChip: byId("selected-stage-chip"),

    form: byId("registration-form"),
    inputName: byId("input-name"),
    selectGrade: byId("select-grade"),
    groupEduType: byId("group-edu-type"),
    radioEduInputs: Array.from(document.querySelectorAll('input[name="eduType"]')),
    inputStudentPhone: byId("input-student-phone"),
    inputParentPhone: byId("input-parent-phone"),
    selectSchool: byId("select-school"),
    groupOtherSchool: byId("group-other-school"),
    inputOtherSchool: byId("input-other-school"),

    btnSubmit: byId("btn-submit"),
    submitSpinner: byId("submit-spinner"),
    submitLabel: byId("submit-label"),

    summaryStudentName: byId("summary-student-name"),
    summaryStudentGrade: byId("summary-student-grade"),
    linkWhatsapp: byId("link-whatsapp"),
    btnRegisterAnother: byId("btn-register-another"),

    toastBox: byId("toast-box"),
    toastMessage: byId("toast-message"),
    toastClose: byId("toast-close")
  };

  const fieldMap = {
    name: { control: elements.inputName, errorEl: byId("error-name") },
    grade: { control: elements.selectGrade, errorEl: byId("error-grade") },
    eduType: { control: elements.groupEduType, errorEl: byId("error-edu-type") },
    studentPhone: { control: elements.inputStudentPhone, errorEl: byId("error-student-phone") },
    parentPhone: { control: elements.inputParentPhone, errorEl: byId("error-parent-phone") },
    school: { control: elements.selectSchool, errorEl: byId("error-school") },
    otherSchool: { control: elements.inputOtherSchool, errorEl: byId("error-other-school") }
  };

  let toastTimerId = null;

  /**
   * Hydrates branding, renders the 5 semantic stage buttons, and populates grade & school selects.
   * @param {(gradeItem: object) => void} onStageCardSelect
   */
  const initialize = (onStageCardSelect) => {
    document.title = `${env.SITE_NAME} | بوابة تسجيل الطلاب`;
    elements.siteNameHeading.textContent = env.SITE_NAME;
    elements.footerSiteName.textContent = env.SITE_NAME;
    elements.footerYear.textContent = String(new Date().getFullYear());
    elements.linkWhatsapp.href = env.WHATSAPP_COMMUNITY_URL;

    const cardsFragment = document.createDocumentFragment();
    const gradesFragment = document.createDocumentFragment();

    GRADES.forEach((item) => {
      const cardButton = document.createElement("button");
      cardButton.type = "button";
      cardButton.className = "stage-card";
      cardButton.dataset.stageType = item.stageType;
      cardButton.dataset.grade = item.grade;
      cardButton.setAttribute("aria-label", `${item.grade} - ${item.stage}`);

      cardButton.innerHTML =
        `<span class="stage-emblem" aria-hidden="true">${item.badge}</span>` +
        `<span class="stage-meta">` +
        `<span class="stage-pill">${item.stage}</span>` +
        `<span class="stage-title">${item.grade}</span>` +
        `<span class="stage-short">${item.shortLabel}</span>` +
        `</span>` +
        `<svg class="stage-arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">` +
        `<path d="M19 12H5M11 19l-7-7 7-7"/>` +
        `</svg>`;

      cardButton.addEventListener("click", () => onStageCardSelect(item));
      cardsFragment.appendChild(cardButton);

      const gradeOption = document.createElement("option");
      gradeOption.value = item.grade;
      gradeOption.textContent = `${item.grade} (${item.shortLabel})`;
      gradesFragment.appendChild(gradeOption);
    });

    elements.stageCardsContainer.appendChild(cardsFragment);
    elements.selectGrade.appendChild(gradesFragment);

    const schoolsFragment = document.createDocumentFragment();
    env.SCHOOLS.forEach((schoolName) => {
      const schoolOption = document.createElement("option");
      schoolOption.value = schoolName;
      schoolOption.textContent = schoolName;
      schoolsFragment.appendChild(schoolOption);
    });
    elements.selectSchool.appendChild(schoolsFragment);
  };

  /**
   * Collects current values from all form controls.
   */
  const getFormData = () => {
    const selectedRadio = elements.radioEduInputs.find((radio) => radio.checked);
    const grade = elements.selectGrade.value;
    const gradeRecord = findGradeByName(grade);

    return {
      stage: gradeRecord ? gradeRecord.stage : "",
      name: elements.inputName.value,
      grade,
      eduType: selectedRadio ? selectedRadio.value : "",
      studentPhone: elements.inputStudentPhone.value,
      parentPhone: elements.inputParentPhone.value,
      school: elements.selectSchool.value,
      otherSchool: elements.inputOtherSchool.value
    };
  };

  const scrollToTopAndFocus = (headingEl) => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth"
    });
    if (headingEl) {
      window.requestAnimationFrame(() => headingEl.focus({ preventScroll: true }));
    }
  };

  const updateStepper = (screen) => {
    const activeIndex =
      screen === APP_STATES.STAGE_SELECT ? 0 :
      screen === APP_STATES.SUCCESS ? 2 : 1;

    elements.steps.forEach((stepEl, index) => {
      stepEl.classList.toggle("is-completed", index < activeIndex);
      stepEl.classList.toggle("is-active", index === activeIndex);
      if (index === activeIndex) {
        stepEl.setAttribute("aria-current", "step");
      } else {
        stepEl.removeAttribute("aria-current");
      }
    });
  };

  const setFormLocked = (isLocked) => {
    elements.form.querySelectorAll("input, select, button").forEach((control) => {
      control.disabled = isLocked;
    });
    elements.btnBackStage.disabled = isLocked;
    elements.submitSpinner.hidden = !isLocked;
    elements.submitLabel.textContent = isLocked ? "جاري التسجيل..." : "تأكيد وإرسال التسجيل";
  };

  const updateStageChip = (gradeName) => {
    const record = findGradeByName(gradeName);
    elements.selectedStageChip.textContent = record
      ? `${record.stage} • ${record.shortLabel}`
      : "لم يتم تحديد الصف";
  };

  /**
   * Synchronizes the DOM with state machine updates.
   * @param {object} state
   * @param {object | null} prevState
   */
  const renderState = (state, prevState = null) => {
    const { screen } = state;
    const prevScreen = prevState ? prevState.screen : null;

    elements.viewStageSelect.hidden = screen !== APP_STATES.STAGE_SELECT;
    elements.viewFormInput.hidden =
      screen !== APP_STATES.FORM_INPUT && screen !== APP_STATES.SUBMITTING;
    elements.viewSuccess.hidden = screen !== APP_STATES.SUCCESS;

    updateStepper(screen);
    updateStageChip(state.selectedGrade);

    if (screen === APP_STATES.SUBMITTING) {
      setFormLocked(true);
      return;
    }

    setFormLocked(false);

    if (screen === APP_STATES.SUCCESS) {
      elements.summaryStudentName.textContent = state.lastSubmission.name;
      elements.summaryStudentGrade.textContent = state.lastSubmission.grade;
      elements.linkWhatsapp.href = env.WHATSAPP_COMMUNITY_URL;
      if (prevScreen && prevScreen !== APP_STATES.SUCCESS) {
        scrollToTopAndFocus(elements.headingSuccess);
      }
      return;
    }

    if (prevScreen && prevScreen !== screen) {
      if (screen === APP_STATES.FORM_INPUT && prevScreen !== APP_STATES.SUBMITTING) {
        scrollToTopAndFocus(elements.headingFormInput);
      } else if (screen === APP_STATES.STAGE_SELECT) {
        scrollToTopAndFocus(elements.headingStageSelect);
      }
    }
  };

  const setFieldError = (fieldName, message) => {
    const entry = fieldMap[fieldName];
    if (!entry) {
      return;
    }
    entry.errorEl.textContent = message;
    entry.control.setAttribute("aria-invalid", message ? "true" : "false");
  };

  const focusField = (fieldName) => {
    const entry = fieldMap[fieldName];
    if (!entry) {
      return;
    }
    if (fieldName === "eduType") {
      elements.radioEduInputs[0]?.focus();
      return;
    }
    if (typeof entry.control.focus === "function") {
      entry.control.focus();
    }
  };

  const toggleOtherSchoolField = (selectedSchool) => {
    const isOther = selectedSchool === OTHER_SCHOOL_OPTION;
    elements.groupOtherSchool.hidden = !isOther;
    elements.inputOtherSchool.required = isOther;
    elements.inputOtherSchool.setAttribute("aria-required", String(isOther));

    if (!isOther) {
      elements.inputOtherSchool.value = "";
      setFieldError("otherSchool", "");
      elements.inputOtherSchool.removeAttribute("aria-invalid");
    }
  };

  const setSubmitEnabled = (isEnabled) => {
    elements.btnSubmit.disabled = !isEnabled;
  };

  const hideToast = () => {
    if (toastTimerId) {
      window.clearTimeout(toastTimerId);
      toastTimerId = null;
    }
    elements.toastBox.hidden = true;
    elements.toastMessage.textContent = "";
  };

  /**
   * Displays an accessible toast notification with auto-dismiss and manual close.
   * @param {string} message
   * @param {"success" | "error"} variant
   */
  const showToast = (message, variant = "error") => {
    hideToast();
    elements.toastBox.dataset.type = variant;
    elements.toastBox.setAttribute("role", variant === "error" ? "alert" : "status");
    elements.toastBox.setAttribute("aria-live", variant === "error" ? "assertive" : "polite");
    elements.toastMessage.textContent = message;
    elements.toastBox.hidden = false;
    toastTimerId = window.setTimeout(hideToast, TOAST_AUTO_DISMISS_MS);
  };

  const resetFormUI = () => {
    elements.form.reset();
    Object.keys(fieldMap).forEach((fieldName) => {
      setFieldError(fieldName, "");
      fieldMap[fieldName].control.removeAttribute("aria-invalid");
    });
    toggleOtherSchoolField("");
    setSubmitEnabled(false);
  };

  return {
    elements,
    initialize,
    getFormData,
    renderState,
    setFieldError,
    focusField,
    toggleOtherSchoolField,
    setSubmitEnabled,
    showToast,
    hideToast,
    resetFormUI
  };
}
