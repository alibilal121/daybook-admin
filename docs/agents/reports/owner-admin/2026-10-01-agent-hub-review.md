# Agent Hub review — 2026-10-02

Scope: read-only review of `src/pages/agents/*` and `src/api/agentOffice.js` on `main`.

## Findings

### 1. Agent Office canvas is not keyboard-operable
- **Files:** `src/pages/agents/OfficeCanvas.jsx` (canvas element and `onClick` handler)
- **Impact:** The office map exposes selectable desks visually, but keyboard users cannot focus a desk or activate the same selection. The canvas has `role="img"`, but the only interaction is pointer click; there is no `tabIndex`, keyboard handler, focus target per desk, or equivalent list of selectable agents.
- **Fix:** Keep the canvas for visuals, but add a keyboard-accessible agent list or overlay controls that mirrors the desks, or make the canvas focusable with a documented keyboard navigation model and visible focus state. Preserve the existing pointer interaction.

### 2. The visual office map has no text-equivalent status summary for screen readers
- **Files:** `src/pages/agents/OfficeCanvas.jsx`, `src/pages/agents/AgentOffice.jsx`
- **Impact:** The canvas `aria-label` only says that each agent is at a desk and animated by activity. It does not expose the agent names, room, state, paused status, or selection results that sighted users can inspect.
- **Fix:** Add a visually-hidden live/status summary (for example, one row per visible agent with name, room, current state, and paused state) and connect selection changes to an accessible details region. Keep the canvas as decorative/visual output if the text equivalent becomes complete.

### 3. API failures after the initial load are silently swallowed
- **Files:** `src/pages/agents/AgentOffice.jsx` (polling and socket lifecycle), `src/pages/agents/useHub.js` (live refresh)
- **Impact:** After the first successful load, polling failures and socket disconnects are ignored or only reflected by the socket badge. A persistent 401/403/500 can leave stale data on screen without an actionable error or retry state.
- **Fix:** Track the last live refresh failure, surface a non-blocking alert with the HTTP status/message when available, and provide a retry action. Do not replace the current data with demo mode after a later live failure.

## Verified positive checks

- Inputs and selects inspected in `AgentOffice.jsx`, `RosterTab.jsx`, `SetupTab.jsx`, `TasksTab.jsx`, and `PromptsTab.jsx` have accessible labels or associated `label` elements.
- Empty-state text exists for the roster and task board.
- Initial Agent Office API failure has a visible fallback message and a “Try live” action.
- API calls use the expected `/admin/agent-office/*` routes in `src/api/agentOffice.js`.
- No code changes were made for this report task.
