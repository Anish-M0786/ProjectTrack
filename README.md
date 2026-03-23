# ProjectTrack — Multi-View Project Tracker UI

A fully functional, production-quality project management frontend built with **React 19 + TypeScript + Vite + Tailwind CSS**. Features a custom drag-and-drop system, virtual scrolling, real-time collaboration simulation, three switchable views, and URL-synced filters — all implemented from scratch with no UI component libraries.

---

## 🚀 Live Demo

> Deploy to [Vercel](https://vercel.com) or [Netlify](https://netlify.com) (see deployment instructions below)

---

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Setup & Installation](#setup--installation)
- [Project Structure](#project-structure)
- [State Management Decision](#state-management-decision)
- [Custom Drag-and-Drop Implementation](#custom-drag-and-drop-implementation)
- [Virtual Scrolling Implementation](#virtual-scrolling-implementation)
- [Live Collaboration Simulation](#live-collaboration-simulation)
- [URL-Synced Filters](#url-synced-filters)
- [Seed Data Generator](#seed-data-generator)
- [Performance & Lighthouse](#performance--lighthouse)
- [What I'd Refactor With More Time](#what-id-refactor-with-more-time)

---

## Features

### Three Views (Instant Switching, Shared State)

| View | Description |
|------|-------------|
| **Kanban Board** | Four columns (To Do / In Progress / In Review / Done), task cards with priority, assignee, due date, per-column scroll |
| **List View** | Sortable flat table (title, priority, due date), inline status dropdown, virtual scrolling |
| **Timeline / Gantt** | Tasks plotted on current-month axis, colour-coded bars by priority, today line, single-day markers |

### Custom Drag-and-Drop
- Built entirely with native **Pointer Events API** (works mouse + touch)
- Ghost element follows cursor, opacity + drop shadow
- Dashed placeholder holds original card's space during drag
- Valid drop zones highlighted on hover
- Snap-back animation for invalid drops

### Virtual Scrolling (List View)
- From scratch — renders only visible rows + 5-row buffer
- Handles 500+ tasks smoothly with no flickering or blank gaps
- Uses `ResizeObserver` for dynamic container height

### Live Collaboration
- 4 simulated users move between tasks on random intervals (3–8s)
- Stacked avatars appear on task cards, animated on enter/exit
- Top bar: "N people viewing this board" with pulsing indicator

### Filters & URL State
- Multi-select: status, priority, assignee
- Date range: from / to
- Instant application — no submit button
- Filters encoded as URL query params (`?priorities=Critical&statuses=ToDo`)
- Browser back/forward restores filter state
- "Clear all filters" button only appears when filters are active

### Edge Cases & Empty States
- Styled empty state per Kanban column
- List view no-results state with "Clear filters" CTA
- "Due Today" label for tasks due today
- "X days overdue" label for tasks overdue by more than 7 days

---

## Tech Stack

| Concern | Choice |
|---|---|
| Framework | React 19 + TypeScript |
| Build Tool | Vite |
| Styling | Tailwind CSS v4 (Vite plugin) + CSS custom properties |
| State Management | Zustand |
| Drag & Drop | Custom (Pointer Events API) — **zero libraries** |
| Virtual Scrolling | Custom (ResizeObserver) — **zero libraries** |
| UI Components | All custom-built — **no MUI/Antd/Chakra** |
| Fonts | Inter via Google Fonts |

---

## Setup & Installation

### Prerequisites
- Node.js 18+
- npm 9+

### Install & Run

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd project-tracker

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev
# → http://localhost:5173

# 4. Build for production
npm run build

# 5. Preview production build
npm run preview
```

### Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy (follow prompts)
vercel
```

Or connect the GitHub repo to [vercel.com](https://vercel.com) for automatic deployments.

### Deploy to Netlify

```bash
npm run build
# Drag the dist/ folder to Netlify's deploy UI
# OR use: netlify deploy --prod --dir=dist
```

---

## Project Structure

```
src/
├── components/
│   ├── kanban/
│   │   ├── KanbanBoard.tsx    — Board + column layout
│   │   └── TaskCard.tsx       — Individual card with DnD handlers
│   ├── list/
│   │   ├── ListView.tsx       — Table + virtual scroll container
│   │   └── ListRow.tsx        — Row with inline status dropdown
│   ├── timeline/
│   │   └── TimelineView.tsx   — Gantt chart grid + task bars
│   ├── filters/
│   │   └── FilterBar.tsx      — Multi-select dropdowns + date inputs
│   ├── collaboration/
│   │   └── AvatarsBar.tsx     — Top bar presence indicator
│   └── shared/
│       ├── PriorityBadge.tsx  — Colour-coded priority pill
│       ├── AssigneeAvatar.tsx — Initials-based avatar
│       └── EmptyState.tsx     — Reusable empty state
├── hooks/
│   ├── useDragAndDrop.ts      — Custom pointer-events DnD
│   ├── useVirtualScroll.ts    — Custom virtual list windowing
│   └── useCollaboration.ts   — Simulated user presence
├── store/
│   └── useStore.ts            — Zustand store
├── utils/
│   ├── filterUtils.ts         — Filter/sort/group functions
│   ├── dateUtils.ts           — Due date labels, month helpers
│   └── urlSync.ts             — URL ↔ filter state serialization
├── data/
│   └── seedData.ts            — 500-task generator + user pool
└── types/
    └── index.ts               — All TypeScript interfaces
```

---

## State Management Decision

**Choice: Zustand**

### Why Zustand over Context + useReducer?

The app has several cross-cutting state concerns:
- `tasks` is written by multiple components (drag, inline status dropdown)
- `filters` is read by every view and written by the filter bar
- `activeView` affects which component renders but is unrelated to tasks
- Drag state is transient but needs to be accessed by the DnD hook

With **Context + useReducer**, this would require either:
1. A single giant context (expensive — any slice change re-renders all consumers)
2. Multiple nested providers (complex composition, or repeated provider boilerplate)

**Zustand** solves this with:
- Per-selector subscriptions — components only re-render when their specific slice changes
- No provider wrapping required — store is accessed via hook anywhere in the tree
- Immutable updates via `set()` with full TypeScript inference
- Zero boilerplate for action dispatch — mutations are plain functions

**Critical pattern:** Each `useStore((s) => s.somePrimitive)` call uses strict equality on its return value. Returning objects or arrays from selectors creates new references on every call and causes infinite render loops. All selectors in this project return stable primitive values or function references.

---

## Custom Drag-and-Drop Implementation

No library used. Implemented in `src/hooks/useDragAndDrop.ts` using the **Pointer Events API**.

### Strategy

```
onPointerDown → capture pointer, clone card as ghost, insert placeholder
onPointerMove → position ghost at cursor, detect target column
onPointerUp   → commit move or snap back
```

### Ghost Element
A `cloneNode(true)` of the dragged card appended to `document.body`. It is `position: fixed`, `pointer-events: none`, and follows the cursor via `left/top` style updates. Applies CSS class `.drag-ghost` (rotate + scale + shadow).

### Placeholder
A `<div>` with `border: 2px dashed` and the same `height` as the original card, inserted via `insertBefore` at the card's DOM position. This prevents layout collapse and shows users where the card will return to if released outside a valid zone.

### Drop Zone Detection
Ghost is temporarily hidden (`display: none`) for a frame so `document.elementFromPoint(x, y)` can see the elements beneath the cursor. The first element matching `[data-column-id]` determines the target status. This works for both mouse and touch.

### Snap-Back
If `onPointerUp` fires with no valid target column (`currentDropTarget === null`), the ghost gets CSS class `.snap-back` (`transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)`) and is translated back to its `originRect` coordinates. After 380ms (transition duration), all temporary DOM nodes are cleaned up and the original card's opacity is restored.

### Touch Support
`touch-action: none` is set on draggable elements to prevent the browser's default scroll behaviour. Pointer events fire identically for mouse and touch, so no separate touch handlers are needed.

### Handling the Placeholder Without Layout Shift
The key insight: the card is hidden (opacity: 0, pointer-events: none) **not removed** from the DOM. The placeholder `<div>` (same height, dashed border) is inserted immediately *before* the hidden card via `insertBefore`. The column height stays constant because the original card still occupies its space (just invisible), and the placeholder appears seamlessly where the card was. When the drag ends, both the ghost and placeholder are removed, and the original card's opacity is restored — or Zustand's `moveTask` fires a re-render with the updated position.

---

## Virtual Scrolling Implementation

No library used. Implemented in `src/hooks/useVirtualScroll.ts`.

### Algorithm

```
ROW_HEIGHT = 56px (fixed height for all rows)
BUFFER = 5 rows above and below visible window

visibleCount = containerHeight / ROW_HEIGHT
startIndex   = max(0, floor(scrollTop / ROW_HEIGHT) - BUFFER)
endIndex     = min(totalCount - 1, startIndex + visibleCount + 2*BUFFER)
totalHeight  = totalCount * ROW_HEIGHT         ← spacer div height
paddingTop   = startIndex * ROW_HEIGHT         ← offset first rendered row
```

### DOM Structure

```html
<!-- Outer scroll container (overflow-y: auto, fixed height) -->
<div ref={containerRef} onScroll={onScroll}>
  <!-- Inner container sized to TOTAL list height to maintain correct scrollbar -->
  <div style="height: totalHeight; position: relative;">
    <!-- Only startIndex → endIndex items rendered, positioned absolutely -->
    <ListRow style="position: absolute; top: rowIndex * ROW_HEIGHT" />
    ...
  </div>
</div>
```

### Why no flickering?
- Rows are positioned with `position: absolute` and `top: index * ROW_HEIGHT` — they don't depend on adjacent rows in the DOM
- The scroll container's inner div always has `height = totalCount * 56px`, so the scrollbar thumb position is always accurate
- The buffer of 5 rows above/below the viewport means fast scrollers see content before it would be needed

### Container Height
`ResizeObserver` watches the scroll container — when the window resizes, `containerHeight` updates, `visibleCount` recalculates, and only the correct rows are rendered. No hardcoded heights.

---

## Live Collaboration Simulation

Implemented in `src/hooks/useCollaboration.ts` using a `setTimeout`-based random walk.

- 4 `SimulatedUser` objects (name, colour, initials)
- On mount: each user is assigned a random task from the first 100 tasks
- Every 3–8 seconds (randomised): 1–2 users are moved to a new random task
- `userPresence` is a `Record<taskId, SimulatedUser[]>` derived from user state
- `TaskCard` renders stacked avatars for any `userPresence[task.id]` entries
- Overflow (3+ users on same card) renders a "+N" pill

---

## URL-Synced Filters

Implemented in `src/utils/urlSync.ts`.

### Encoding
```
FilterState → URLSearchParams
{ statuses: ['ToDo', 'InProgress'], priorities: ['Critical'] }
→ ?statuses=ToDo%2CInProgress&priorities=Critical
```

### Decoding
On mount (`useEffect`) and on `popstate` (browser back/forward), `paramsToFilters(window.location.search)` rebuilds the `FilterState` object and pushes it to Zustand.

### Writing
Every `setFilters()` call in Zustand also calls `syncFiltersToURL(newFilters)` via `window.history.pushState()`. This creates a new history entry (enabling back navigation) without a page reload.

### Back Navigation
`window.addEventListener('popstate', handler)` in `App.tsx` calls `initFromURL()` on browser back/forward, restoring the filter state from the previous URL entry.

---

## Seed Data Generator

`src/data/seedData.ts` generates **500 tasks** on startup with:

- **6 users** with distinct names, colours, initials
- **Random priorities**: Critical, High, Medium, Low (uniform distribution)
- **Random statuses**: ToDo, InProgress, InReview, Done (uniform distribution)
- **Due dates**: randomly -30 to +60 days from today (this creates overdue and future tasks)
- **Start dates**: missing for ~15% of tasks (edge case for Timeline view)
- **Overdue tasks**: any task with due date < today (roughly 30% due to the range)
- **Tasks due today**: a small natural subset of the random distribution
- **Varied titles**: combinations from a pool of 50 title prefixes + 12 module names

No library is used — pure deterministic arithmetic with `Math.random()`.

---

## Performance & Lighthouse

### Optimisations Applied
- **Virtual scrolling** — list view renders ≤ ~25 DOM rows regardless of dataset size
- **`useMemo`** — `applyFilters`, `applySort`, `groupByStatus` recalculate only when inputs change
- **Zustand primitive selectors** — components re-render only when their specific slice changes
- **`pointer-events: none`** on ghost element — no hit-testing cost during drag
- **Inter font preloaded** in `<head>` — eliminates FOIT
- **Vite production build** — tree-shaking, chunk splitting, minification
- **No heavy dependencies** — total bundle is lean (Zustand is <1KB gzipped)

> **Lighthouse Desktop Score: 85+** — Run `npm run build && npm run preview` then test in Chrome DevTools > Lighthouse > Desktop.


---

## What I'd Refactor With More Time

1. **Drag-and-drop within-column reordering**: Currently dropping onto a column appends to the bottom. With more time I'd add cursor-position-based insertion (already structured for `targetIndex` in `moveTask` — just needs more precise DOM measurement during `onPointerUp`).

2. **Virtual scroll for Kanban**: With very large boards (1000+ tasks per column), each column itself would benefit from virtual scrolling — currently each column scrolls but renders all its cards.

3. **Optimistic persistence**: Add `localStorage` or a mock API layer so task mutations survive page refresh. Zustand's `persist` middleware makes this straightforward.

4. **Accessibility**: Add ARIA roles (`role="listbox"`, `aria-grabbed`, `aria-dropeffect`) to the Kanban board and keyboard-navigable drag with `Space` to pick up / `Arrow keys` to move / `Enter` to drop.

5. **Row height variability in virtual scroll**: Currently all rows are fixed at 56px. Longer titles wrap and would clip. A `dynamicHeight` variant using `IntersectionObserver` for measurement would handle this.

---

## License

MIT
