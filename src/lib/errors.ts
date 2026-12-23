const messages = {
  not_configured: 'המערכת עדיין לא הוגדרה.',
  network: 'אין חיבור לשרת. כדאי לבדוק את החיבור לאינטרנט ולנסות שוב.',
  unauthenticated: 'החיבור פג. יש להיכנס שוב.',
  forbidden: 'אין הרשאה לבצע את הפעולה.',
  not_found: 'הפריט לא נמצא. ייתכן שנמחק.',
  duplicate: 'הפריט כבר קיים.',
  invalid: 'אחד הערכים אינו תקין.',
  conflict: 'המוצר שונה או נמחק בינתיים. יש לסגור את החלון, לבדוק את הערכים המעודכנים ולערוך שוב.',
  in_use: 'אי אפשר למחוק, כי יש פריטים שמשויכים לכאן.',
  already_in_household: 'כבר יש לך משק בית.',
  invalid_invitation: 'הקוד אינו תקין. ייתכן שפג תוקפו או שכבר נעשה בו שימוש.',
  owner_required: 'למשק הבית חייב להיות מנהל. יש למנות מנהל נוסף לפני הפעולה.',
  last_member: 'אין חברים נוספים במשק הבית. עזיבה תמחק את כל הנתונים.',
  invalid_credentials: 'הדוא"ל או הסיסמה שגויים.',
  email_not_confirmed: 'יש לאשר את הדוא"ל דרך הקישור שנשלח אליך, ואז להיכנס.',
  signup_failed: 'לא הצלחנו ליצור את החשבון. אם כבר נרשמת, אפשר להיכנס.',
  weak_password: 'הסיסמה חלשה מדי. כדאי לבחור סיסמה ארוכה ומגוונת יותר.',
  same_password: 'הסיסמה החדשה זהה לקודמת.',
  rate_limited: 'נעשו יותר מדי ניסיונות. אפשר לנסות שוב בעוד כמה דקות.',
  unknown: 'משהו השתבש. אפשר לנסות שוב.',
} as const;

export type ErrorCode = keyof typeof messages;

/** The only error type services throw. `message` is always safe to show to users. */
export class AppError extends Error {
  readonly code: ErrorCode;

  constructor(code: ErrorCode, cause?: unknown) {
    super(messages[code], { cause });
    this.name = 'AppError';
    this.code = code;
  }
}

/** Codes from PostgreSQL, PostgREST, Supabase Auth and our own functions (HS0xx). */
const codeBySourceCode: Record<string, ErrorCode> = {
  '23505': 'duplicate',
  '23503': 'in_use',
  '23514': 'invalid',
  '23502': 'invalid',
  '22P02': 'invalid',
  '22003': 'invalid',
  '42501': 'forbidden',
  P0002: 'not_found',
  PGRST116: 'not_found',
  PGRST301: 'unauthenticated',
  PGRST303: 'unauthenticated',
  HS001: 'already_in_household',
  HS002: 'invalid_invitation',
  HS003: 'owner_required',
  HS004: 'last_member',
  invalid_credentials: 'invalid_credentials',
  email_not_confirmed: 'email_not_confirmed',
  user_already_exists: 'signup_failed',
  email_exists: 'signup_failed',
  weak_password: 'weak_password',
  same_password: 'same_password',
  session_not_found: 'unauthenticated',
  over_request_rate_limit: 'rate_limited',
  over_email_send_rate_limit: 'rate_limited',
};

function readField(error: unknown, field: string): unknown {
  return typeof error === 'object' && error !== null && field in error
    ? (error as Record<string, unknown>)[field]
    : undefined;
}

function isNetworkError(error: unknown): boolean {
  if (readField(error, 'name') === 'AuthRetryableFetchError') return true;
  const message = readField(error, 'message');
  // Browsers expose failed requests only through these messages.
  return (
    typeof message === 'string' && /failed to fetch|networkerror|load failed/i.test(message)
  );
}

/** Translates any thrown or returned failure into an AppError, keeping the original as `cause`. */
export function toAppError(error: unknown): AppError {
  if (error instanceof AppError) return error;
  if (isNetworkError(error)) return new AppError('network', error);

  const code = readField(error, 'code');
  const known = typeof code === 'string' ? codeBySourceCode[code] : undefined;
  if (known) return new AppError(known, error);

  if (readField(error, 'status') === 401) return new AppError('unauthenticated', error);
  return new AppError('unknown', error);
}
