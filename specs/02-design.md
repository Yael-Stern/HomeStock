# HomeStock – תכנון טכני

סטטוס: **מאושר** (23.12.2026) · גרסה 0.2 (מיקומים, Supabase בענן, בדיקות ב-PGlite) · מממש את [הדרישות](01-requirements.md)

## 1. ארכיטקטורה

```mermaid
flowchart LR
  UI["React: pages, components"] --> H["hooks"]
  H --> D["domain: pure logic"]
  H --> S["services"]
  S -->|"user JWT"| DB[("PostgreSQL + RLS")]
  S --> ST["Storage"]
  S -->|"user JWT"| EF["Edge Function: assistant"]
  EF -->|"same user JWT, read"| DB
  EF -->|"secret key"| AI["Claude API"]
  DB -->|"Realtime"| H
```

| שכבה | אחריות |
|---|---|
| `pages/`, `components/` | תצוגה וטפסים בלבד |
| `hooks/` | טעינה, מצב מסך, עדכון אופטימי, רישום ל-Realtime |
| `domain/` | חישוב מלאי נמוך, כמות מוצעת, סינון, אימות קלט |
| `services/` | כל הפניות ל-Supabase ותרגום שגיאות לקודים אחידים |
| מסד הנתונים | הרשאות, שלמות, פעולות אטומיות, יומן |
| Edge Function | שיחה עם ה-AI, קריאת נתונים והחזרת הצעות |

```
homestock/
  specs/
  src/
    app/            router, layout, providers
    components/     ui/ (Button, Dialog, Field...), products/, shopping/, assistant/
    domain/         stock.ts, shopping.ts, validation.ts, catalog.ts  (+ tests)
    hooks/
    lib/            supabase.ts, env.ts, errors.ts, database.types.ts
    pages/
    services/       auth, household, product, image, shopping, activity, assistant
  supabase/
    migrations/
    functions/assistant/
    tests/          RLS and RPC tests (Vitest + PGlite)
```

טכנולוגיות: React, TypeScript, Vite, Tailwind, React Router, supabase-js, Vitest. ללא ספריית ניהול מצב נוספת.

## 2. מסד הנתונים

```mermaid
erDiagram
  households ||--o{ household_members : has
  households ||--o{ household_invitations : issues
  households ||--o{ products : owns
  households ||--o{ storage_locations : defines
  storage_locations ||--o{ products : stores
  households ||--o{ shopping_list_items : owns
  households ||--o{ activity_logs : records
  auth_users ||--o| household_members : joins
  auth_users ||--o{ assistant_usage : counts
  products |o--o{ shopping_list_items : "linked to"
  products |o--o{ activity_logs : about
```

חמש הטבלאות מהאפיון נשמרות עם השדות שהוגדרו. אלה האילוצים והתוספות:

| טבלה | אילוצים עיקריים |
|---|---|
| `households` | שם באורך 1–80 |
| `household_members` | `role` הוא `owner` או `member`. ייחודיות על `user_id` אוכפת משק בית אחד, ואפשר להסירה בעתיד |
| `products` | `quantity` ו-`minimum_quantity` מסוג `numeric(12,3)`, 0 ומעלה. `unit` מתוך רשימה סגורה. `location_id` הוא מפתח זר מורכב `(household_id, location_id)`, כך שאי אפשר לשייך מיקום של משק בית אחר. ייחודיות על `(household_id, id)` עבור המפתח הזר המורכב |
| `shopping_list_items` | `quantity > 0`. מפתח זר מורכב `(household_id, product_id)`, כך שאי אפשר לקשר מוצר של משק בית אחר |
| `activity_logs` | `old_value` ו-`new_value` מסוג `jsonb`. `product_id` מתאפס במחיקת המוצר, ושמו נשמר בערך הישן |

**שלוש טבלאות נוספות על האפיון:**

- `storage_locations`: ‏`id`, `household_id`, `name`, `created_at`. השם ייחודי במשק הבית, ללא תלות ברווחים ובאותיות גדולות. מחיקת מיקום שיש בו מוצרים נחסמת במפתח הזר.
- `household_invitations`: ‏`id`, `household_id`, `code_hash`, `created_by`, `expires_at`, `used_at`, `used_by`, `created_at`. הקוד עצמו אינו נשמר, אלא רק גיבוב שלו.
- `assistant_usage`: ‏`user_id`, `usage_date`, `message_count`. משמשת לאכיפת המכסה היומית.

**החלטות:**

- `image_url` מחזיק את נתיב הקובץ ב-Storage ולא כתובת, כי הקבצים פרטיים והכתובות החתומות זמניות.
- יחידות נשמרות כקודים באנגלית ומוצגות בעברית. מיקומים נשמרים בשם שהמשתמשים נתנו.
- מניעת כפילויות: שני אינדקסים ייחודיים חלקיים על פריטים פתוחים. אחד על `(household_id, product_id)`, ואחד על `(household_id, lower(trim(product_name)))` לפריטים ידניים.
- מחיקת מוצר: טריגר לפני המחיקה מסיר את הפריט הפתוח. המפתח הזר מאפס את `product_id` ברכישות שהושלמו.
- הצעות הקנייה מחושבות ואינן נשמרות, ולכן תמיד תואמות את המלאי.
- טריגרים מעדכנים את `updated_at` וכותבים את היומן.

## 3. פעולות שרת (RPC)

כל פעולה בודקת בעצמה את המשתמש והחברות במשק הבית.

| פונקציה | התנהגות |
|---|---|
| `create_household(name)` | יוצרת משק בית, מנהל ומיקומי ברירת מחדל בטרנזקציה אחת |
| `create_invitation()` | למנהל בלבד. מחזירה קוד אקראי של 10 תווים, פעם אחת |
| `join_household(code)` | נועלת את ההזמנה, בודקת תוקף, מצרפת ומסמנת כמנוצלת |
| `list_household_members()` | מחזירה שם תצוגה, תפקיד ומועד הצטרפות |
| `remove_member`, `set_member_role`, `leave_household` | אוכפות את כללי HH-3 |
| `adjust_product_quantity(product_id, delta)` | עדכון יחסי אטומי. נדחה אם התוצאה שלילית |
| `confirm_purchase(item_id, quantity, new_product)` | נועלת את הפריט. אם כבר נקנה, נדחית. אחרת מסמנת ומעדכנת מלאי, ולפריט ידני יוצרת מוצר לפי בחירה |
| `consume_assistant_quota()` | מגדילה את המונה היומי ונדחית מעבר למכסה |

עריכת מוצר מלאה נשלחת עם `updated_at` שנטען. אם הערך השתנה בינתיים, לא מתעדכנת אף שורה ומוצגת הודעת התנגשות.

## 4. הרשאות

פונקציית עזר `private.is_household_member(household_id)` נמצאת בסכמה שאינה חשופה ב-API, עם `search_path` ריק.

| טבלה | קריאה | כתיבה |
|---|---|---|
| `households` | חברים | שינוי שם: מנהל. יצירה: רק ב-RPC |
| `household_members` | חברים | רק ב-RPC |
| `household_invitations` | מנהל, ללא הגיבוב | יצירה ב-RPC, ביטול: מנהל |
| `products` | חברים | חברים |
| `storage_locations` | חברים | חברים |
| `shopping_list_items` | חברים | חברים. `is_purchased` משתנה רק ב-RPC, באמצעות הרשאות עמודה |
| `activity_logs` | חברים | טריגרים בלבד |
| `assistant_usage` | המשתמש עצמו | רק ב-RPC |

- אי אפשר לשנות `household_id` של רשומה קיימת.
- משתמש אנונימי אינו מקבל הרשאה לאף טבלה או פונקציה.
- תמונות: מאגר פרטי `product-images`, נתיב `{household_id}/{uuid}.{ext}`. ההרשאה נבדקת לפי התיקייה הראשונה, והגודל והסוג נאכפים בהגדרת המאגר.

## 5. סנכרון

ה-hooks נרשמים לשינויים ב-`products`, ב-`shopping_list_items` וב-`household_members`, וכל אירוע גורם לטעינה מחדש דרך RLS. אירועי מחיקה ב-Supabase אינם מסוננים לפי RLS, אך כוללים רק את מזהה הרשומה. לכן הם משמשים כאות לטעינה בלבד. בחיבור מחדש ובחזרה ללשונית מתבצעת טעינה מלאה.

## 6. עוזר AI

```mermaid
sequenceDiagram
  participant U as User
  participant W as Web app
  participant F as Edge Function
  participant D as Database (RLS)
  participant C as Claude
  U->>W: question
  W->>F: messages + user JWT
  F->>D: verify user, consume quota
  F->>C: question + tools
  C-->>F: tool call
  F->>D: read as the user
  F->>C: tool result
  C-->>F: answer / proposal
  F-->>W: text + proposals
  W-->>U: confirmation card
  U->>W: confirm
  W->>D: regular service call
```

- **כלי קריאה:** `get_inventory`, `get_low_stock`, `get_shopping_list`.
- **כלי הצעה:** `propose_add_to_shopping_list`, `propose_quantity_update`. הם מאמתים את הקלט ומחזירים הצעה ללקוח, ואינם כותבים דבר. הביצוע נעשה רק בלחיצת המשתמש, דרך אותם שירותים שבהם משתמשים המסכים.
- הפונקציה פועלת עם אסימון המשתמש ולא עם מפתח השירות, ולכן RLS חל גם על ה-AI.
- הלולאה מוגבלת ל-6 סבבים. ההיסטוריה שנשלחת היא טקסט בלבד, עד 20 הודעות.
- כשלים (מכסה, עומס, סירוב, מפתח חסר) מתורגמים לקודים אחידים ולהודעה בעברית.
- **מודל:** `claude-opus-5-6` דרך ה-SDK הרשמי, עם מעבר אוטומטי למודל חלופי במקרה של סירוב. המודל ניתן להחלפה במשתנה סביבה. מודל זה מחייב שמירת נתונים של 30 יום אצל ספק ה-AI.
- הלולאה רצה אצלנו ב-Edge Function, כנדרש באפיון, ולא בשירות סוכנים מנוהל.

## 7. משתני סביבה

| משתנה | מיקום | ציבורי |
|---|---|---|
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` | `.env.local` | כן |
| `ANTHROPIC_API_KEY` | Supabase secrets | **לא** |
| `ASSISTANT_MODEL`, `ALLOWED_ORIGIN` | Supabase secrets | לא |

ללא משתני Supabase מוצג מסך הגדרה. ללא מפתח AI רק העוזר אינו זמין.

## 8. מסכים

| נתיב | מסך |
|---|---|
| `/login`, `/register`, `/forgot-password`, `/reset-password` | חשבון |
| `/onboarding` | יצירת משק בית או הצטרפות |
| `/` | לוח בקרה |
| `/inventory`, `/inventory/:id` | מלאי ופרטי מוצר |
| `/shopping` | רשימת קניות |
| `/assistant` | עוזר AI |
| `/household` | חברים והזמנות |

ניווט: כותרת עליונה בסגנון עיתון במחשב, סרגל תחתון בנייד. הרעיון העיצובי הוא הבית כמזווה: המוצרים עומדים על מדפי אגוז לפי מיקום, וכל כלי מתמלא לפי הכמות. חצי כלי הוא בדיוק כמות המינימום. הצבעים: שנהב, חול, אגוז, פליז ומעט זית. הכותרות בגופן סריפי עברי. הפליז משמש לקווים ולקישוט בלבד, ולא לטקסט. צבעי אזהרה שמורים למצבי מלאי ומלווים תמיד בטקסט.

## 9. בדיקות

| סוג | מה נבדק |
|---|---|
| Vitest | `domain/`, תרגום שגיאות, אימות קלט של כלי ה-AI |
| Vitest על PGlite (מנוע PostgreSQL בתוך Node) | בידוד בין שני משקי בית לכל טבלה ופעולה, כללי ה-RPC, כפילויות, רכישה כפולה |
| דפדפן | המסלול המלא בשלושת הרוחבים |

הפיתוח מול Supabase בענן, ואין צורך ב-Docker. בדיקות ההרשאות מריצות את קובצי ה-migration האמיתיים על PGlite, עם תחליף מצומצם לסכמות `auth` ו-`storage` של Supabase. לכן הן אינן בודקות את שירותי ההזדהות, האחסון והסנכרון עצמם. אלה נבדקים בדפדפן מול הפרויקט בענן.

## 10. סיכונים

| סיכון | מענה |
|---|---|
| הוראות זדוניות בשם מוצר | לעוזר אין כתיבה, וכל הצעה מוצגת במדויק לפני אישור |
| עלות AI | מכסה יומית, מגבלת אורך וסבבים |
| ניחוש קודי הזמנה | כ-50 סיביות אקראיות, תוקף קצר, שימוש יחיד |
| קובץ תמונה יתום אם שמירת המוצר נכשלה | ניסיון מחיקה מיידי. ייתכנו שאריות נדירות |
