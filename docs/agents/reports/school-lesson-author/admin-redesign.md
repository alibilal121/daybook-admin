# Admin organization and design refresh

Status: implemented on agent/school-lesson-author/admin-organization; not merged or deployed. The admin repository does not register school-lesson-author in docs/agents/scopes.json, so the agent-scope check is expected to block this draft until an owner resolves the agent assignment/scope. No scope rules were changed.

## What changed

- Six navigation areas: Overview, Learning, People, Commerce, Engagement, System.
- Five searchable workspace pages expose the complete tool registry. The sidebar presents 21 shortcuts for an administrator and adds an uncommon current page when needed.
- 97 tool destinations remain in the registry. The redundant Courses menu entry was removed because its existing URL redirects to Studio; that URL still works.
- Sidebar, workspace cards and search share feature/role filtering. Route feature gates and backend authorization were not changed.
- One expanded sidebar workspace at a time. Mobile drawer has focus containment, Escape behavior, logical RTL positioning and an accessible search input.
- New English/Arabic interface labels are bundled as fallbacks and use existing translation-service values when available.
- All Books now uses the existing GET /admin/marketplace/books endpoint. Pending Review keeps GET /admin/marketplace/pending.
- Books support title/creator search, publication-status filtering, client-side pagination, loading/error/empty states and a read-only details route for non-pending books.
- Users have name/email/ID search, role filtering, pagination, refresh and shared list states. Account creation, role mutations and impersonation retain their existing handlers.
- Language Studio uses the shell's available flex height rather than a hard-coded viewport subtraction and negative margins. Its toolbar and home title use shared components.
- Shared PageTitle styling was adopted in 88 existing screen/component files. This is a typography change; it does not redesign each individual workflow.

## Validation

- npm ci --ignore-scripts: completed. The existing lockfile dependency audit reported 5 vulnerabilities; dependency versions were not changed.
- Production build: passed using GOMAXPROCS=2 UV_THREADPOOL_SIZE=1 node --v8-pool-size=1 node_modules/vite/bin/vite.js build.
- Normal build hit the host process/thread limit; reducing build concurrency resolved it without changing host settings.
- node --test scripts/test-admin-organization.mjs: 7 tests passed.
- Tests cover route registration, unchanged feature mapping, role/feature filtering across sidebar/workspaces/search, active-page retention, localized search, list filtering and pagination.
- git diff --check: passed.
- A self-contained sample-data preview was generated from the changed components. Preview fixtures replace the API/auth/locale modules; the preview bundle was checked for exclusion of live API/auth/locale modules.
- Automated browser security policy rejected opening the local file URL. Browser rendering, interaction latency, mobile layout and actual authenticated API responses are not verified.
- No real user records or credentials were used in preview fixtures.

## Deployment and remaining review

Only the owner merges. The source checkout currently used on the server was left in place; development occurred in a separate Git worktree. No live admin files, API files, database records, DNS or deployment configuration were modified.

Before release, inspect the preview and the actual authenticated staging screens at desktop and phone widths in English and Arabic. Check page search, drawer keyboard focus, book status filters, read-only details, and Studio scrolling. Confirm all existing workflows remain reachable through workspace pages.

Marketplace revenue/orders and platform payments were kept as separate tools because they use distinct endpoints and business contexts. Further consolidation needs a workflow review, rather than assuming identical labels mean identical functionality.

The existing backend book-list limit remains 500 records per status request; the UI shows a notice when the response reaches that limit. No server pagination change is included.
