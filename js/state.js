/**
 * Predictable finite state machine governing the registration workflow:
 * STAGE_SELECT -> FORM_INPUT -> SUBMITTING -> SUCCESS
 */

export const APP_STATES = Object.freeze({
  STAGE_SELECT: "STAGE_SELECT",
  FORM_INPUT: "FORM_INPUT",
  SUBMITTING: "SUBMITTING",
  SUCCESS: "SUCCESS"
});

const ALLOWED_TRANSITIONS = Object.freeze({
  [APP_STATES.STAGE_SELECT]: [APP_STATES.FORM_INPUT],
  [APP_STATES.FORM_INPUT]: [APP_STATES.STAGE_SELECT, APP_STATES.SUBMITTING],
  [APP_STATES.SUBMITTING]: [APP_STATES.FORM_INPUT, APP_STATES.SUCCESS],
  [APP_STATES.SUCCESS]: [APP_STATES.STAGE_SELECT]
});

/**
 * Creates a finite state store with subscriber notifications and guarded transitions.
 */
export function createAppStore() {
  const listeners = new Set();

  let state = {
    screen: APP_STATES.STAGE_SELECT,
    selectedStage: "",
    selectedGrade: "",
    erroredFields: new Set(),
    lastSubmission: {
      name: "",
      grade: ""
    }
  };

  const notify = (previousState) => {
    listeners.forEach((listener) => listener(state, previousState));
  };

  const getState = () => state;

  const subscribe = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };

  const transition = (nextScreen) => {
    if (state.screen === nextScreen) {
      return false;
    }

    const validNext = ALLOWED_TRANSITIONS[state.screen] || [];
    if (!validNext.includes(nextScreen)) {
      return false;
    }

    const previousState = state;
    state = { ...state, screen: nextScreen };
    notify(previousState);
    return true;
  };

  const setStageAndGrade = (stage, grade) => {
    const previousState = state;
    state = {
      ...state,
      selectedStage: stage || "",
      selectedGrade: grade || ""
    };
    notify(previousState);
  };

  const setFieldErrorStatus = (fieldName, hasError) => {
    const nextErrors = new Set(state.erroredFields);
    if (hasError) {
      nextErrors.add(fieldName);
    } else {
      nextErrors.delete(fieldName);
    }
    state = { ...state, erroredFields: nextErrors };
  };

  const hasFieldError = (fieldName) => state.erroredFields.has(fieldName);

  const setLastSubmission = (name, grade) => {
    const previousState = state;
    state = {
      ...state,
      lastSubmission: { name, grade }
    };
    notify(previousState);
  };

  const reset = () => {
    const previousState = state;
    state = {
      screen: APP_STATES.STAGE_SELECT,
      selectedStage: "",
      selectedGrade: "",
      erroredFields: new Set(),
      lastSubmission: { name: "", grade: "" }
    };
    notify(previousState);
  };

  return {
    getState,
    subscribe,
    transition,
    setStageAndGrade,
    setFieldErrorStatus,
    hasFieldError,
    setLastSubmission,
    reset
  };
}
