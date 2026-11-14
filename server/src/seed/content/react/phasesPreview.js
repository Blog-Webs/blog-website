// Phases 2 through 9 Detailed Roadmap Previews & Machine-Coding Hub
const phasesPreview = [
  // ──────────────────────────────────────────────────────────────────────────
  // Phase 2 Preview: Hooks in Depth
  // ──────────────────────────────────────────────────────────────────────────
  {
    name: 'Phase 2: Hooks in Depth (Roadmap Preview)',
    description: 'Master useState, useEffect, useRef, useContext, useReducer, useMemo, useCallback, and React 19 additions.',
    order: 27,
    difficulty: 'intermediate',
    estimatedMinutes: 25,
    tracks: [
      {
        name: 'Deep Analysis',
        chapters: [
          {
            title: 'Phase 2 Preview: Complete Hooks Architecture & React 19 Additions',
            isFreePreview: true,
            estimatedMinutes: 25,
            content: `# Phase 2 Preview: Complete Hooks Architecture & React 19 Additions

> **Level:** Intermediate to Advanced | **Estimated Phase Duration:** 16 Hours | **Status:** Roadmap Preview

---

## 1. Phase Overview & Goals
In Phase 2, you transition from basic components to mastering React's built-in hook engine. You will learn the Rules of Hooks, how React's internal fiber linked-list tracks hook invocations, and dive deep into all core, advanced, and React 19 hooks.

---

## 2. Detailed Topic Syllabus for Phase 2

### Part 1: The Core Hooks
- **Rules of Hooks:** Why hooks must only be called at the top level and why conditional hooks crash React.
- **\`useEffect\` in Depth:**
  - The synchronization mental model (synchronizing with external systems, not lifecycle events).
  - The Dependency Array: Primitive vs Reference dependencies.
  - The Cleanup Function: Preventing memory leaks, aborting fetch requests, and clearing timers.
  - Strict Mode double-invocation in development.
- **\`useRef\`:**
  - Persisting values across renders without triggering a re-render.
  - Direct DOM node access (focus, scroll, measurements).
  - Storing mutable timer IDs and previous prop values.

### Part 2: State Scaling & Memoization
- **\`useContext\`:**
  - When to reach for Context (theming, auth, localization).
  - Preventing the "Context Re-render Cascade" performance bug.
- **\`useReducer\`:**
  - Managing complex, multi-field state transitions with pure reducer functions.
  - Reducer action patterns and predictability.
- **Memoization (\`useMemo\` and \`useCallback\`):**
  - Referential equality of functions and objects.
  - When memoization helps vs when it adds pure overhead.
  - Teaming memoization with \`React.memo\`.

### Part 3: Custom Hooks Engineering
- Extracting reusable business logic:
  - \`useDebounce\`
  - \`useLocalStorage\`
  - \`useWindowSize\`
  - \`useFetch\` with AbortController
  - \`useOnClickOutside\`

### Part 4: React 19 Hooks & Concurrent Additions
- **\`use\` Hook:** Reading Promises and Context conditionally inside loops and branches.
- **\`useActionState\` & \`useFormStatus\`:** Simplified async form handling.
- **\`useOptimistic\`:** Updating UI immediately while background server actions resolve.

---

## 3. Milestone Capstone Project: Debounced Search & Theme Switcher
- Build a persistent, multi-theme application featuring live debounced search, custom hooks, and React Context.`,
            codeSnippets: [],
            externalLinks: []
          }
        ]
      }
    ]
  },

  // ──────────────────────────────────────────────────────────────────────────
  // Phase 3 Preview: Routing & Navigation
  // ──────────────────────────────────────────────────────────────────────────
  {
    name: 'Phase 3: Routing & Navigation (Roadmap Preview)',
    description: 'Master React Router v6 & v7, nested routes, dynamic URL parameters, protected auth guards, and loaders.',
    order: 28,
    difficulty: 'intermediate',
    estimatedMinutes: 20,
    tracks: [
      {
        name: 'Deep Analysis',
        chapters: [
          {
            title: 'Phase 3 Preview: Client-Side Routing with React Router v6 & v7',
            isFreePreview: true,
            estimatedMinutes: 20,
            content: `# Phase 3 Preview: Client-Side Routing with React Router v6 & v7

> **Level:** Intermediate | **Estimated Phase Duration:** 10 Hours | **Status:** Roadmap Preview

---

## 1. Phase Overview & Goals
Modern web applications need multiple views with bookmarkable URLs, back/forward button history, and authenticated shields. In Phase 3, you master client-side routing architecture with React Router v6 & v7.

---

## 2. Detailed Topic Syllabus for Phase 3
- **Core Navigation Primitives:** \`BrowserRouter\`, \`Routes\`, \`Route\`, \`Link\`, and \`NavLink\` (active styling).
- **Nested Layouts & \`<Outlet />\`:** Sharing common sidebars and navigation headers across child routes.
- **Dynamic Route Matching:** Reading URL parameters via \`useParams()\` (e.g. \`/users/:userId\`).
- **Search Parameters:** Managing query strings via \`useSearchParams()\` (e.g. \`?sort=price&order=desc\`).
- **Programmatic Navigation:** Navigating on user actions using \`useNavigate()\`.
- **Protected Routes & Auth Shields:** Creating wrapper components that redirect unauthenticated users to \`/login\`.
- **404 Catch-All Routes:** Implementing friendly error boundaries and not-found pages.
- **Data Loaders & Actions (React Router Data APIs):** Eliminating loading waterfalls by pre-fetching data before route rendering.

---

## 3. Milestone Capstone Project: Multi-Page Engineering Blog
- Build a multi-page blog with category filters, dynamic slug pages, nested dashboard layouts, and protected author dashboards.`,
            codeSnippets: [],
            externalLinks: []
          }
        ]
      }
    ]
  },

  // ──────────────────────────────────────────────────────────────────────────
  // Phase 4 Preview: Data Fetching & Server State
  // ──────────────────────────────────────────────────────────────────────────
  {
    name: 'Phase 4: Data Fetching & Server State (Roadmap Preview)',
    description: 'Master TanStack Query (React Query), Axios interceptors, caching, mutations, and optimistic updates.',
    order: 29,
    difficulty: 'advanced',
    estimatedMinutes: 20,
    tracks: [
      {
        name: 'Deep Analysis',
        chapters: [
          {
            title: 'Phase 4 Preview: TanStack Query and Enterprise Server State',
            isFreePreview: true,
            estimatedMinutes: 20,
            content: `# Phase 4 Preview: TanStack Query and Enterprise Server State

> **Level:** Advanced | **Estimated Phase Duration:** 14 Hours | **Status:** Roadmap Preview

---

## 1. Phase Overview & Goals
Handling server data with raw \`useEffect\` leads to race conditions, boilerplate loading flags, and duplicate network requests. In Phase 4, you master **TanStack Query (React Query)**, the industry standard for server state management.

---

## 2. Detailed Topic Syllabus for Phase 4
- **Client State vs Server State:** Why caching and server synchronization belong in a dedicated layer.
- **TanStack Query Fundamentals:** \`useQuery\`, query keys, \`isLoading\`, \`isError\`, and \`data\`.
- **Stale-While-Revalidate Caching:** How React Query serves instant cached data while fetching fresh updates in the background.
- **Query Invalidation:** Automatically refetching stale lists after creating or deleting items.
- **Mutations (\`useMutation\`):** Sending POST/PUT/DELETE requests with loading states and error rollbacks.
- **Optimistic Updates:** Instantly updating the UI before server confirmation, with automatic rollback if the API fails.
- **Axios Interceptors:** Global JWT token injection, automated token refresh, and standardized error toasts.

---

## 3. Milestone Capstone Project: Full-Stack MERN CRUD Application
- Build a complete CRUD dashboard connected to a Node/Express/MongoDB backend with optimistic UI updates and token auth.`,
            codeSnippets: [],
            externalLinks: []
          }
        ]
      }
    ]
  },

  // ──────────────────────────────────────────────────────────────────────────
  // Phase 5 Preview: Global State Management
  // ──────────────────────────────────────────────────────────────────────────
  {
    name: 'Phase 5: Global State Management (Roadmap Preview)',
    description: 'When to use Context vs Redux Toolkit vs Zustand, selectors, and immutable state architecture.',
    order: 30,
    difficulty: 'advanced',
    estimatedMinutes: 20,
    tracks: [
      {
        name: 'Deep Analysis',
        chapters: [
          {
            title: 'Phase 5 Preview: Context API, Redux Toolkit and Zustand',
            isFreePreview: true,
            estimatedMinutes: 20,
            content: `# Phase 5 Preview: Context API, Redux Toolkit and Zustand

> **Level:** Advanced | **Estimated Phase Duration:** 12 Hours | **Status:** Roadmap Preview

---

## 1. Phase Overview & Goals
When an application grows to dozens of components, passing props through 5 levels becomes unmanageable. In Phase 5, you master global state management solutions and learn when to choose Context, Zustand, or Redux Toolkit.

---

## 2. Detailed Topic Syllabus for Phase 5
- **The State Decision Matrix:** Local State vs Lifted State vs Context vs Global Store.
- **React Context API Limitations:** Why Context is a dependency injection tool, not a high-frequency state manager.
- **Zustand:**
  - Lightweight, hook-based global state with zero boilerplate.
  - Atomic selectors that prevent unnecessary re-renders.
  - Persisting state in \`localStorage\` via middleware.
- **Redux Toolkit (RTK):**
  - Unidirectional architecture: Actions, Reducers, and Store.
  - \`createSlice\` and immutable updates with Immer.
  - RTK Query for integrated data fetching.

---

## 3. Milestone Capstone Project: E-Commerce Cart & Wishlist System
- Build an enterprise-grade shopping cart with slide-out drawer, coupon codes, and persistent wishlist.`,
            codeSnippets: [],
            externalLinks: []
          }
        ]
      }
    ]
  },

  // ──────────────────────────────────────────────────────────────────────────
  // Phase 6 Preview: Performance & Rendering Optimization
  // ──────────────────────────────────────────────────────────────────────────
  {
    name: 'Phase 6: Performance & Optimization (Roadmap Preview)',
    description: 'Master React re-render mechanics, React.memo, list virtualization, code splitting, and the Profiler.',
    order: 31,
    difficulty: 'advanced',
    estimatedMinutes: 20,
    tracks: [
      {
        name: 'Deep Analysis',
        chapters: [
          {
            title: 'Phase 6 Preview: React Profiling, Memoization and List Virtualization',
            isFreePreview: true,
            estimatedMinutes: 20,
            content: `# Phase 6 Preview: React Profiling, Memoization and List Virtualization

> **Level:** Advanced | **Estimated Phase Duration:** 12 Hours | **Status:** Roadmap Preview

---

## 1. Phase Overview & Goals
Slow React apps are almost always caused by wasteful re-renders and massive un-virtualized DOM trees. In Phase 6, you learn how to diagnose and fix performance bottlenecks using production engineering tools.

---

## 2. Detailed Topic Syllabus for Phase 6
- **Why Do Components Re-render?:** State changes, prop changes, parent re-renders, and Context updates.
- **React DevTools Profiler:** Reading flamegraphs, ranked charts, and identifying wasted renders.
- **\`React.memo\`:** Pure component memoization and custom comparison functions.
- **List Virtualization:** Rendering 50,000 items at 60 FPS using \`react-window\` by rendering only what fits in the viewport.
- **Code-Splitting & Lazy Loading:** \`React.lazy\` and \`Suspense\` for on-demand bundle chunking.
- **Transition Architecture (React 18 & 19):** Non-blocking UI updates with \`useTransition\` and \`useDeferredValue\`.

---

## 3. Milestone Capstone Project: 10,000-Item Virtualized Financial Table
- Build a financial stock ticker rendering 10,000 rows with real-time simulated price updates at 60 FPS.`,
            codeSnippets: [],
            externalLinks: []
          }
        ]
      }
    ]
  },

  // ──────────────────────────────────────────────────────────────────────────
  // Phase 7 Preview: Advanced Architecture & Patterns
  // ──────────────────────────────────────────────────────────────────────────
  {
    name: 'Phase 7: Advanced Architecture (Roadmap Preview)',
    description: 'Master compound components, render props, error boundaries, hydration, and React Server Components (RSC).',
    order: 32,
    difficulty: 'advanced',
    estimatedMinutes: 20,
    tracks: [
      {
        name: 'Deep Analysis',
        chapters: [
          {
            title: 'Phase 7 Preview: Advanced Component Patterns and React Server Components',
            isFreePreview: true,
            estimatedMinutes: 20,
            content: `# Phase 7 Preview: Advanced Component Patterns and React Server Components

> **Level:** Advanced | **Estimated Phase Duration:** 12 Hours | **Status:** Roadmap Preview

---

## 1. Phase Overview & Goals
Senior engineers design extensible component systems. In Phase 7, you master elite design patterns and understand the architectural evolution toward React Server Components (RSC) and Next.js App Router.

---

## 2. Detailed Topic Syllabus for Phase 7
- **Compound Components Pattern:** Building flexible component APIs like \`<Select><Select.Option /></Select>\` using Context.
- **Render Props & Control Inversion:** Passing render callbacks to customize internal UI rendering.
- **Error Boundaries:** Catching JavaScript errors in component trees gracefully using class error boundaries.
- **SSR, SSG & Hydration:** How the server renders HTML and the browser attaches JavaScript event handlers.
- **React Server Components (RSC) Mental Model:** The boundary between Server Components (zero bundle size) and Client Components (\`'use client'\`).

---

## 3. Milestone Capstone Project: Headless UI Component Library
- Build a headless, accessible UI component kit featuring Accordion, Modal, and Dropdown primitives.`,
            codeSnippets: [],
            externalLinks: []
          }
        ]
      }
    ]
  },

  // ──────────────────────────────────────────────────────────────────────────
  // Phase 8 Preview: TypeScript, Testing & Tooling
  // ──────────────────────────────────────────────────────────────────────────
  {
    name: 'Phase 8: TypeScript & Testing (Roadmap Preview)',
    description: 'Master strictly typed React props/hooks, React Testing Library, Vitest, and Mock Service Worker (MSW).',
    order: 33,
    difficulty: 'advanced',
    estimatedMinutes: 20,
    tracks: [
      {
        name: 'Deep Analysis',
        chapters: [
          {
            title: 'Phase 8 Preview: Production TypeScript, Vitest and React Testing Library',
            isFreePreview: true,
            estimatedMinutes: 20,
            content: `# Phase 8 Preview: Production TypeScript, Vitest and React Testing Library

> **Level:** Advanced | **Estimated Phase Duration:** 10 Hours | **Status:** Roadmap Preview

---

## 1. Phase Overview & Goals
Writing React in production without TypeScript and automated tests is a liability. In Phase 8, you master strict typing and testing practices that simulate real user interactions.

---

## 2. Detailed Topic Syllabus for Phase 8
- **TypeScript for React:**
  - Typing functional components, props, and \`React.ReactNode\`.
  - Typing hooks: \`useState<T>\`, \`useRef<HTMLInputElement>\`, and custom hooks.
  - Typing events: \`React.ChangeEvent<HTMLInputElement>\`, \`React.MouseEvent\`.
- **Testing Philosophy:** Testing user behavior, not implementation details.
- **Vitest & React Testing Library (RTL):**
  - Rendering components and querying DOM via \`screen.getByRole\`, \`getByText\`.
  - Simulating clicks and keyboard inputs with \`userEvent\`.
  - Testing asynchronous loading states with \`waitFor\` and \`findBy\`.
- **Mock Service Worker (MSW):** Mocking REST APIs at the network level for reliable integration testing.

---

## 3. Milestone Capstone Project: Production Test Suite
- Write a comprehensive test suite with 90%+ code coverage for an authentication and checkout workflow.`,
            codeSnippets: [],
            externalLinks: []
          }
        ]
      }
    ]
  },

  // ──────────────────────────────────────────────────────────────────────────
  // Phase 9 Preview: Interview Machine-Coding Hub & System Design
  // ──────────────────────────────────────────────────────────────────────────
  {
    name: 'Phase 9: Interview Machine-Coding Hub',
    description: '100+ top technical interview questions, system design frameworks, and 14 complete machine-coding problem statements.',
    order: 34,
    difficulty: 'advanced',
    estimatedMinutes: 30,
    tracks: [
      {
        name: 'Deep Analysis',
        chapters: [
          {
            title: 'Phase 9 Preview: Front-End System Design and 14 Machine-Coding Implementations',
            isFreePreview: true,
            estimatedMinutes: 30,
            content: `# Phase 9 Preview: Front-End System Design and 14 Machine-Coding Implementations

> **Level:** Senior / Interview Ready | **Estimated Phase Duration:** 18 Hours | **Target:** Clearing L4/L5 Frontend Rounds

---

## 1. The Machine-Coding Interview Format
Machine-coding rounds at companies like Flipkart, Swiggy, Zepto, Uber, and Atlassian require building a fully functional, bug-free React component within **60 to 90 minutes** from scratch.

---

## 2. The 14 Standard Machine-Coding Problems Covered

| # | Problem Statement | Primary Technical Focus |
| :---: | :--- | :--- |
| **1** | **Accordion Component** | State toggling, single-open vs multi-open modes, keyboard accessibility. |
| **2** | **Tabs Component** | Active tab synchronization, animation transitions, dynamic tab headers. |
| **3** | **Modal Dialog** | Portal rendering, backdrop click, ESC key listener, focus trapping. |
| **4** | **Debounced Autocomplete / Search** | Input debouncing, aborting stale API requests, keyboard arrow navigation. |
| **5** | **Infinite Scroll Feed** | \`IntersectionObserver\` API, loading skeletons, avoiding duplicate requests. |
| **6** | **Pagination Component** | Dynamic page number windowing, boundary conditions, query param sync. |
| **7** | **Interactive Star Rating** | Hover states, click persistence, precision half-star ratings. |
| **8** | **Animated Progress Bar** | Smooth CSS transitions, accessibility \`aria-valuenow\`, dynamic updates. |
| **9** | **Countdown Timer / Stopwatch** | \`setInterval\` cleanup, start/pause/reset, drift correction. |
| **10** | **Tic-Tac-Toe Game** | 2D matrix state, winning combination calculations, undo move history. |
| **11** | **Multi-Step Form with Zod Validation** | Multi-step state, client-side schema validation, error display. |
| **12** | **Nested Comments / Reddit-style Thread** | Recursive component rendering, adding child replies, voting counters. |
| **13** | **File Explorer Tree** | Recursive tree structures, expand/collapse folder state, adding files. |
| **14** | **Shopping Cart with Optimistic Updates**| Quantity increments, price aggregations, rollback on network failure. |

---

## 3. Frontend System Design Framework: The RADIO Framework
1. **Requirements Exploration:** Functional & non-functional requirements.
2. **Architecture & Component Hierarchy:** Diagramming state ownership.
3. **Data Model & API Design:** REST/GraphQL payloads, cache keys.
4. **Interface & Interaction Details:** Edge cases, offline support, error boundaries.
5. **Optimization & Performance:** Virtualization, lazy loading, metrics (LCP, INP, CLS).`,
            codeSnippets: [],
            externalLinks: []
          }
        ]
      }
    ]
  }
];

module.exports = phasesPreview;
