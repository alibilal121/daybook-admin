# Admin navigation restructure

Rule: **sidebar section -> screen**, nothing deeper. Sub-headings inside a section only
split long lists (Curriculum, Economy & Game, Marketplace, Settings). Order in every
section: Overview, work screens, settings last.

## New sections
Main (My Content, Dashboard, Users) · Learners · Language courses · AI tools · School Curriculum ·
Economy & Game (incl. Adventure) · Marketplace · Payments · Chat · Pages & Content ·
Settings (General, Security, Integrations, Monitoring, Agents) · Docs

## Pages that were hidden and now have a link
Courses, Media library, Bulk import, Learning analytics, AI generators/history/settings,
Guidebooks, Chat user blocks, Teacher dashboard.

## Removed
- `/analytics` and `/content` pages (placeholder "total users" page and a generic prompt list; nothing linked to them).
  Old URLs redirect to `/` and `/content/pages`.
- `/speaking-queue` is now a redirect to `/learning/speaking`.
- Dead feature gates `/widgets` and `/submissions` (no such routes).
- 9 `*.bak*` files and `src/pages/learning/_legacy/` (not imported anywhere).

## Fixes
Every nav item now carries the feature that its route requires (`routeFeatures.js`), so a
teacher is no longer shown links that bounce back to the dashboard (for example Adventure
under Gamification, DuoRadio under Learning).

## Translations still needed
`t()` returns the raw key when missing, so only existing keys are used. New labels have no
key and show in English until added to the translation service:
Learners, Learning analytics, Courses, Media library, Bulk import, AI tools, Generate vocabulary,
Generate exercises, Generate story, History, AI settings, Teacher dashboard, User blocks, Guidebooks,
Agents office, sub-headings (Structure, Lessons & exams, Schools & review,
Economy, Competition, Adventure, Review, Catalogue, Sales, Creators, Integrations, Monitoring).
Renamed: Adventure locations/quests/analytics are now "Locations / Quests / Analytics" under an
Adventure sub-heading (old keys no longer used). "Language courses" keeps the old `admin.nav.learning` key, so it still shows "Learning" until the translation is updated.

## Not done yet (next PRs)
- Merge duplicate pages: Marketplace Pending vs All books (same component), Marketplace Revenue/Orders vs Payments.
- Tabs for Integrations, Activity (user/admin), Curriculum structure.
- Page headers/breadcrumb polish.
