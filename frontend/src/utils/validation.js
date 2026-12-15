// Frontend validation mirroring the backend rules.
// Validation also runs independently on the server.

const NAME_PATTERN = /^[A-Za-z]+(?:[ .'-][A-Za-z]+)*$/;

export const FIELD_LABELS = {
  name: "Name",
  age: "Age",
  gender: "Gender",
  ward: "Ward",
  department: "Department",
  doctor: "Doctor",
  admission_date: "Admission date",
};

export function todayISO() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

export function validatePatient(form) {
  const errors = {};

  const name = (form.name || "").trim();
  if (!name) {
    errors.name = "Name is required.";
  } else if (!NAME_PATTERN.test(name)) {
    errors.name =
      "Name must contain letters only (no digits or special characters).";
  }

  const rawAge = form.age;
  if (rawAge === "" || rawAge === null || rawAge === undefined) {
    errors.age = "Age is required.";
  } else {
    const age = Number(rawAge);
    if (Number.isNaN(age)) {
      errors.age = "Age must be a number.";
    } else if (!Number.isInteger(age)) {
      errors.age = "Age must be a whole number.";
    } else if (age < 0 || age > 120) {
      errors.age = "Age must be between 0 and 120.";
    }
  }

  ["gender", "ward", "department", "doctor"].forEach((field) => {
    if (!form[field]) {
      errors[field] = `${FIELD_LABELS[field]} is required.`;
    }
  });

  if (!form.admission_date) {
    errors.admission_date = "Admission date is required.";
  } else if (form.admission_date > todayISO()) {
    errors.admission_date = "Admission date cannot be in the future.";
  }

  return errors;
}
