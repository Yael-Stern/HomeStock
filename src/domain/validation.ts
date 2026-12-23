/** Each validator returns a Hebrew message, or undefined when the value is valid. */
type Validator = (value: string) => string | undefined;

export const PASSWORD_MIN_LENGTH = 8;

export const validateEmail: Validator = (value) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? undefined : 'יש להזין כתובת דוא"ל תקינה.';

export const validatePassword: Validator = (value) =>
  value.length >= PASSWORD_MIN_LENGTH
    ? undefined
    : `הסיסמה צריכה להכיל ${PASSWORD_MIN_LENGTH} תווים לפחות.`;

export const requiredText =
  (label: string, max: number): Validator =>
  (value) => {
    const length = value.trim().length;
    if (length === 0) return `יש להזין ${label}.`;
    return length > max ? `אפשר להזין עד ${max} תווים.` : undefined;
  };

export const validateDisplayName = requiredText('שם', 60);
export const validateHouseholdName = requiredText('שם למשק הבית', 80);
export const validateLocationName = requiredText('שם למיקום', 40);

/** Mirrors the server, which ignores case, spaces and hyphens. */
export const validateInvitationCode: Validator = (value) =>
  /^[2-9A-HJ-NP-Z]{10}$/.test(value.replace(/[\s-]/g, '').toUpperCase())
    ? undefined
    : 'הקוד מכיל 10 אותיות באנגלית וספרות.';
