import { Alert } from '@/components/ui/Alert';
import { Brand } from '@/components/ui/Brand';

/** Shown to whoever installs the app, before Supabase is connected. */
export function SetupPage({ invalid }: { invalid: string[] }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-5 px-4 py-10">
      <Brand />
      <h1 className="text-5xl font-medium">חיבור HomeStock ל-Supabase</h1>
      <Alert tone="warning">
        <p>המשתנים הבאים חסרים או אינם תקינים:</p>
        <ul className="mt-1">
          {invalid.map((name) => (
            <li key={name}>
              <code dir="ltr">{name}</code>
            </li>
          ))}
        </ul>
      </Alert>
      <ol className="list-decimal space-y-2 ps-5">
        <li>
          מעתיקים את הקובץ <code dir="ltr">.env.example</code> לקובץ בשם{' '}
          <code dir="ltr">.env.local</code>.
        </li>
        <li>ממלאים את כתובת הפרויקט ואת המפתח הציבורי מהגדרות ה-API ב-Supabase.</li>
        <li>מפעילים מחדש את שרת הפיתוח.</li>
      </ol>
    </main>
  );
}
