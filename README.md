# HomeStock

ניהול חכם של מלאי הבית ורשימת הקניות. הפרויקט מפותח לפי מפרט: ראו [specs/](specs/), ומצב ההתקדמות ב-[specs/03-tasks.md](specs/03-tasks.md).

## הרצה

דרוש Node 22.12 ומעלה.

```bash
npm install
cp .env.example .env.local   # למלא את שני הערכים
npm run dev
```

ללא ערכים תקינים ב-`.env.local` יוצג מסך הגדרה.

## פקודות

| פקודה | תפקיד |
|---|---|
| `npm run dev` | שרת פיתוח |
| `npm test` | בדיקות יחידה |
| `npm run check` | בדיקת טיפוסים, lint, בדיקות ו-build |
