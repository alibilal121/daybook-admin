# Agent Hub review — updated 2026-10-10

Scope: static source review of all files in `src/pages/agents/*` and `src/api/agentOffice.js` on `main`. The page is `/admin/#/agents/office`. This is the report-only task from [erydu-api issue #85](https://github.com/alibilal121/erydu-api/issues/85); no application code was changed.

## Findings

### 1. Office canvas selection is not keyboard-operable
- **File/lines:** `src/pages/agents/OfficeCanvas.jsx:327-345`.
- **Verified:** desk hit-testing is attached only to the canvas `onClick`. The canvas has `role="img"` and a generic `aria-label`, but no `tabIndex`, keyboard handler, per-agent focus target, or equivalent selectable list.
- **Impact:** keyboard users cannot select an agent/desk; screen-reader users cannot explore the individual agents and their state through the canvas.
- **Fix:** retain the visual canvas and add a semantic list or keyboard-focusable controls that use the same `onSelect` path. Expose agent name/state and selected state, and provide a visible focus indicator.

### 2. Initial 401/500/network failures are treated like a demo fallback
- **File/lines:** `src/pages/agents/AgentOffice.jsx:108-119` and retry handler at `260`.
- **Verified:** the initial request distinguishes 404 (API not deployed) and 403 (access denied). A 401, 500, or network failure falls through to the same generic “Could not reach the Agent Office API — showing a simulated day” path. The “Try live” handler also switches back to demo after any failure.
- **Impact:** the Demo badge and message disclose that the data is simulated, but the UI does not distinguish an expected not-yet-deployed API from expired authentication, authorization failure, server failure, or connectivity loss. An operator may miss a real outage while viewing generated activity.
- **Fix:** reserve automatic demo fallback for the expected not-deployed case or an explicit manual choice. For 401/403/5xx/network failures, show an actionable error and retry state; do not represent simulated activity as a recovery from an operational failure.

### 3. Live polling failures can leave stale data without a warning
- **File/lines:** `src/pages/agents/AgentOffice.jsx:123-139`; `src/pages/agents/useHub.js:68-83`.
- **Verified:** Agent Office polling uses `loadLive().catch(() => {})`. The socket disconnect changes the badge to “Live (polling)”, but no last-successful-refresh or stale-data indicator is shown. The hub polling catches failures and retains previous values.
- **Impact:** if polling repeatedly fails while a previous snapshot remains visible, the UI does not tell the operator that the snapshot may be stale. Socket fallback alone does not prove the HTTP poll is succeeding.
- **Fix:** track the last successful refresh and most recent poll error. Show a non-blocking stale/error status and retry action while preserving the last good data; distinguish socket fallback from API polling failure.

### 4. RTL behavior of the canvas is not established by source review
- **Files:** `src/pages/agents/OfficeCanvas.jsx`; RTL-aware panels in `src/pages/agents/RosterTab.jsx` and `src/pages/agents/AgentOffice.jsx`.
- **Verified statically:** surrounding panels use logical spacing utilities such as `ms-auto`; the roster reads `isRtl` for its direction-sensitive chevron, and text fields use `dir="auto"`/explicit `dir="ltr"` where appropriate. The canvas drawing itself uses fixed left-to-right coordinates and left-aligned room labels; it does not mirror its room/desk layout for RTL.
- **Impact:** the canvas may remain a left-to-right visual in an RTL locale. This is a verification gap, not a confirmed visual defect: browser rendering was not checked.
- **Fix/check:** verify the office in an Arabic RTL viewport. If mirroring is intended, make room order and canvas labels direction-aware; otherwise document that the map is intentionally language-neutral and LTR.

## Positive source checks
- `AgentHub.jsx` exposes tabs and tab panels with roles and ARIA relationships.
- Reviewed inputs/selects generally have labels or accessible names; the sound toggle and close buttons are labelled.
- Roster and task views include explicit empty states; roster/setup/control views surface errors with `role="alert"`.
- `src/api/agentOffice.js` uses the shared API client for the `/admin/agent-office/*` endpoints.
- No application code, secrets, or real user data were changed or added by this report.

## Not verified
- Build and automated tests: **not run**.
- Browser/RTL visual behavior, keyboard navigation, and screen-reader output: **not run**.
- Live API responses for 401/403/500/network failure and live socket/polling behavior: **not run**.
- CI result: not verified. No claim of build/test success is made.

## Next action
Owner/reviewer should review these findings, run the admin build/CI on their side, and confirm the intended RTL behavior before implementation. This report-only task does not implement a fix.
