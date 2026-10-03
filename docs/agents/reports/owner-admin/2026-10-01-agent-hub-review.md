# Agent Hub review — 2026-10-01

Reviewed `src/pages/agents/*` and `src/api/agentOffice.js` on main. This is a report-only task; no application code changes were made.

## Findings

### 1. Live polling failures are silently discarded
- **File:** `src/pages/agents/AgentOffice.jsx:126`
- **Finding:** Once live mode is active, the 10-second poll calls `loadLive().catch(() => {})`. A later 401/500/network failure therefore produces no visible error, stale-data warning, or retry affordance. The UI can continue presenting the last successful state as “Live”.
- **Impact:** An admin can mistake stale Agent Office data for current operational state.
- **Fix:** Track the last successful refresh and the current polling error. Show a visible stale/error state with the HTTP status when safe, plus a retry action. Keep the last good data visible but clearly mark it stale.

### 2. Socket disconnect has no visible stale/connection state
- **File:** `src/pages/agents/AgentOffice.jsx:135`
- **Finding:** Socket disconnect only sets `socketOn` false. The visible “Live (polling)” badge does not distinguish a healthy socket from a disconnected socket, and there is no last-event/last-refresh indicator.
- **Impact:** Real-time delivery can silently degrade while the page still looks healthy.
- **Fix:** Show an explicit “Live · polling fallback” or “Connection stale” state based on socket status and recent successful polling. Include the last successful refresh time.

### 3. API 500/network failures intentionally fall back to demo mode
- **File:** `src/pages/agents/AgentOffice.jsx:117`
- **Finding:** Initial live-load failures other than 404 and 403 use the message “Could not reach the Agent Office API — showing a simulated day.” This means a server error such as 500 is treated as demo mode rather than an operational error.
- **Impact:** A real backend outage can be mistaken for valid simulated activity, which is especially risky for an admin health panel.
- **Fix:** Reserve automatic demo fallback for the explicitly expected 404/not-deployed case. For 401/403/5xx/network errors, show an error/retry state and do not silently simulate live operational data.

### 4. Canvas agents are mouse/touch-selectable but not keyboard-selectable
- **File:** `src/pages/agents/OfficeCanvas.jsx:340-344`
- **Finding:** The office is a canvas with `onClick` hit-testing and `role="img"`. Individual agents/desks have no DOM focus target, keyboard handler, accessible name, or equivalent list of selectable agents.
- **Impact:** Keyboard-only users cannot inspect/select individual agents, and screen readers receive only the generic office image label.
- **Fix:** Keep the pixel canvas visual, but provide an accessible keyboard-focusable agent list/overlay (or a synchronized semantic list) that uses the same `onSelect` path and exposes agent name, room, and state.

## Positive checks

- The reviewed office controls include accessible labels for the group and room selects, sound toggle, close buttons, and replay slider.
- The page uses the shared `agentOfficeApi` client rather than embedding a second API implementation.
- No secret or real user data was added by this review.
- RTL-specific runtime rendering was **not run**.
- Browser keyboard and screen-reader checks were **not run**.
- Build/tests were **not run**.
