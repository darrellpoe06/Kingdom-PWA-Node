# academy — Poe Properties Academy (Phase 1: design preview)

The educational division, at `/academy/`. Design and navigation only.

| File | What |
| --- | --- |
| `catalog.js` | Courses, prices, package, tools, books, questions, disclaimer. The one place they live. |
| `chapters.js` | Generated: the book's 26 chapter titles, section headings and worksheet names. No lesson prose. |
| `routes.js` | The `/academy/...` addresses. |
| `AcademyGate.jsx` | Private preview: only the two stewards in `lib/admin-allowlist.js` see the pages. |
| `AcademyApp.jsx`, `AcademyShell.jsx`, `nav.jsx` | Page switching, header, mobile menu, footer. |
| `AcademyHome.jsx`, `CoursePage.jsx`, `pages.jsx`, `dashboards.jsx`, `blocks.jsx` | The pages. |
| `AcademyBanner.jsx` | The homepage promotion. **Not placed on the homepage.** |
| `theme.js`, `art.jsx` | The look, scoped to `.pa`. |

## What is not functional

Payments, enrollment, student accounts, saved progress, all 13 tools, book and audiobook sales,
free previews, administration actions, certificates, privacy policy and terms.

## What the gate is, and is not

It is a view gate in a static app. Visitors see a holding page, but the page code is downloadable and
this repository is public. So nothing secret or paid may live in this module: no manuscript prose,
no lesson content, no student data.

## Before students exist (Phase 2 plan, needs the Governor's approval; nothing here is applied)

1. Academy tables of their own (`academy_courses`, `academy_products`, `academy_enrollments`,
   `academy_progress`), each with RLS keyed to the student's own `auth.uid()` or an academy-admin check.
2. A student is never a row in `instance_members` for a family or property space.
3. A student sign-up must not land in the family app: today `join_default_instance` gives any
   unknown account its own isolated space, which keeps our records apart but hands them the whole app.
4. Audit every policy readable by any signed-in account, every `SECURITY DEFINER` function and every
   storage bucket against a student account, on the database production actually uses.
5. Paid lessons, PDFs and audio are served only after a server-side enrollment check, never from the
   static build or this repository.
6. Prices and copy move into `academy_products`, edited in the administration page.
