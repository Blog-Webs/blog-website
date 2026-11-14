// Chapters 27 through 34: Full In-Depth Production Curriculum for Phases 2 - 9
// Written to the strict 10-part template with lengthy, detailed explanations, runnable code, common mistakes, and interview Q&As.

const phasesPreview = [
  // ──────────────────────────────────────────────────────────────────────────
  // Chapter 27 (Phase 2): Hooks in Depth
  // ──────────────────────────────────────────────────────────────────────────
  {
    name: 'React Hooks: useState, useEffect, useRef & React 19',
    description: 'Master the rules of hooks, useEffect synchronization, useRef, useMemo, useCallback, custom hooks, and React 19 additions.',
    order: 27,
    difficulty: 'intermediate',
    estimatedMinutes: 35,
    tracks: [
      {
        name: 'Deep Analysis',
        chapters: [
          {
            title: 'Hooks in Depth: useEffect, useRef, useMemo & React 19',
            isFreePreview: true,
            estimatedMinutes: 35,
            content: `> **Level:** Intermediate to Advanced | **Estimated Reading Time:** 35 mins | **Prerequisites:** React Fundamentals & Closures

---

## 1. Title & Prerequisites
React Hooks revolutionized how we write UI logic by allowing functional components to access state, lifecycle events, and refs. In this comprehensive guide, you will master the internal fiber linked-list mechanics of hooks, the Rules of Hooks, deep \`useEffect\` synchronization patterns, \`useRef\`, memoization with \`useMemo\` and \`useCallback\`, custom hooks engineering, and the newest React 19 hooks (\`use\`, \`useActionState\`, \`useOptimistic\`).

---

## 2. Why It Matters
Hooks are the heart of every modern React codebase. Over 70% of technical interview questions for frontend developers center on hooks: *"How does useEffect differ from componentDidMount?"*, *"Why can't hooks be called inside if-statements?"*, *"When does useMemo actually hurt performance?"*, and *"How do you write a custom useDebounce hook?"*. Mastering hooks separates developers who memorize recipes from true frontend architects.

---

## 3. Explanation in Plain English & Real-Life Analogy
Imagine a Swiss Army knife:
- In the old class component days, whenever you needed scissors or a screwdriver, you had to inherit a giant mechanical toolbox (\`React.Component\`) that weighed 10 pounds and came with dozens of rigid compartments you didn't need.
- **Hooks** are modular, pocket-sized tools you snap on only when you need them. Need state? Snap on \`useState\`. Need to talk to an outside system like an API or timer? Snap on \`useEffect\`. Need a persistent pointer that doesn't trigger re-renders? Snap on \`useRef\`.
- **The Linked-List Rule:** Inside the knife handle, the tools are lined up in a strict, fixed slot order (Slot 1, Slot 2, Slot 3). If you conditionally omit a tool on Tuesday, the knife handle's internal mechanism jams and crashes because Slot 2 tries to open where Slot 3 was expected. That is why hooks **must never be called inside conditionals or loops**.

---

## 4. Key Concepts: The React Hook Arsenal

| Hook | Primary Responsibility | Re-renders Component? | Common Production Use Case |
| :--- | :--- | :---: | :--- |
| **\`useState\`** | Component memory and reactive state | **Yes** | User inputs, toggle flags, selected items |
| **\`useEffect\`** | Synchronizing with external systems | No (runs **after** render) | API data fetching, subscriptions, DOM listeners |
| **\`useRef\`** | Mutable pointer persisting across renders | **No** | DOM node focus, storing timer IDs, previous state values |
| **\`useMemo\`** | Caching the calculated result of an expensive function | No | Filtering 10,000 items, complex mathematical calculations |
| **\`useCallback\`** | Caching a function reference between renders | No | Passing stable callbacks to memoized child components |
| **\`useReducer\`** | Managing state via actions and pure reducers | **Yes** | Complex forms, multi-step checkout state |
| **\`useContext\`** | Reading data from a Context provider | **Yes** (when context changes) | Global theme, authenticated user profile, localization |
| **\`use\`** *(React 19)* | Reading Promises and Context conditionally | Depends on resource | Reading async data streams and context inside branches |
| **\`useOptimistic\`** *(React 19)*| Showing immediate optimistic UI updates | **Yes** | Instant like counts, instant chat messages before server confirm |

**The 2 Inviolable Rules of Hooks:**
1. **Only call hooks at the top level:** Do not call hooks inside loops, conditions, or nested functions. This ensures hooks are called in the exact same order on every render.
2. **Only call hooks from React function components or custom hooks:** Never call hooks from regular plain JavaScript functions.

---

## 5. Minimal, Runnable Code Examples

\`\`\`jsx
import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';

// Custom Hook: useDebounce
export function useDebounce(value, delayMs = 500) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delayMs);

    // Cleanup function: cancels timer if value changes before delayMs finishes!
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debouncedValue;
}

// Production Component Demonstrating useEffect, useRef & Memoization
export function LiveSearchWidget() {
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const inputRef = useRef(null);

  // Debounced search term prevents spamming the API on every single keystroke
  const debouncedQuery = useDebounce(searchTerm, 400);

  // Auto-focus the input on mount using useRef
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Fetch data only when debouncedQuery changes
  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setResults([]);
      return;
    }

    let isSubscribed = true;
    setIsSearching(true);

    fetch(\`https://jsonplaceholder.typicode.com/posts?q=\${encodeURIComponent(debouncedQuery)}\`)
      .then(res => res.json())
      .then(data => {
        if (isSubscribed) {
          setResults(data.slice(0, 5));
          setIsSearching(false);
        }
      })
      .catch(() => {
        if (isSubscribed) setIsSearching(false);
      });

    // Cleanup cancels state setting if query changes before response arrives (prevents race conditions!)
    return () => {
      isSubscribed = false;
    };
  }, [debouncedQuery]);

  return (
    <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl max-w-lg mx-auto text-white">
      <h3 className="font-bold text-lg mb-3">Live Debounced Search</h3>
      <input
        ref={inputRef}
        type="text"
        value={searchTerm}
        onChange={e => setSearchTerm(e.target.value)}
        placeholder="Type to search articles..."
        className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-sm focus:border-cyan-400 focus:outline-none"
      />

      {isSearching && <p className="text-xs text-cyan-400 mt-2 font-mono animate-pulse">Searching...</p>}

      <ul className="mt-4 space-y-2">
        {results.map(post => (
          <li key={post.id} className="p-3 bg-slate-800/60 rounded-xl border border-white/5 text-sm">
            <span className="font-medium text-cyan-300">{post.title}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
\`\`\`

---

## 6. Common Mistakes & Gotchas

**Mistake 1: Infinite re-render loop inside useEffect**
\`\`\`jsx
// ❌ CRASH: Mutating state inside effect without proper dependencies:
useEffect(() => {
  setCount(count + 1); // Triggers re-render -> runs effect -> triggers re-render -> INFINITE LOOP!
}, [count]);

// ✅ FIX: Use functional state update with empty deps (if timer) or separate trigger:
useEffect(() => {
  const timer = setInterval(() => {
    setCount(prev => prev + 1);
  }, 1000);
  return () => clearInterval(timer);
}, []);
\`\`\`

**Mistake 2: Missing Cleanup Functions in Timers and Subscriptions**
\`\`\`jsx
// ❌ Memory Leak: Timer continues running in background even after component unmounts!
useEffect(() => {
  setInterval(syncData, 5000);
}, []);

// ✅ CORRECT: Always return a cleanup function:
useEffect(() => {
  const id = setInterval(syncData, 5000);
  return () => clearInterval(id);
}, []);
\`\`\`

---

## 7. Interview Questions & Model Answers

**Q1: How does React internally track which hook corresponds to which state variable?**  
**Level:** Advanced  
**Model Answer:** React maintains an internal singly-linked list of fiber hook objects on the currently rendering fiber node. Every time a hook is invoked (\`useState\`, \`useEffect\`), React advances an internal cursor to the next hook in the linked list. This is why the Rules of Hooks require hooks to never be placed inside conditionals or loops: if a hook is conditionally skipped, the cursor becomes misaligned with the linked list, causing subsequent hooks to receive the wrong state.

**Q2: What is the difference between useEffect and useLayoutEffect?**  
**Level:** Intermediate  
**Model Answer:** Both have identical signatures, but execute at different times. \`useEffect\` is asynchronous and runs **after** the browser has painted the screen, ensuring non-blocking performance. \`useLayoutEffect\` executes synchronously **before** the browser paints, immediately after DOM mutations are committed. It is used exclusively for reading DOM measurements (e.g., scroll position or element dimensions) and making immediate mutations to avoid visual layout flickering.

**Q3: When should you use useMemo and useCallback, and when should you NOT use them?**  
**Level:** Intermediate  
**Model Answer:** Use them when passing callbacks or calculated objects to child components wrapped in \`React.memo\` to preserve referential equality, or when caching computationally expensive algorithms ($O(n^2)$ or heavy data transformations). Do **not** wrap every simple function or primitive value in \`useCallback\`/\`useMemo\`; memoization itself has a memory and comparison overhead that can exceed the cost of re-creating a simple function.

**Q4: What is the new \`use\` hook in React 19?**  
**Level:** Advanced  
**Model Answer:** The \`use\` hook in React 19 is a new primitive that reads the value of a resource (like a Promise or a Context). Unlike all previous hooks, \`use\` can be called conditionally inside \`if\` statements and loops. When passed a Promise, it integrates directly with React Suspense, suspending the component until the Promise resolves.

---

## 8. Practice Tasks
1. **Task 1 (Warmup):** Build a \`useWindowSize\` custom hook that returns \`{ width, height }\` and cleans up its \`window.addEventListener('resize')\` listener.
2. **Task 2 (Intermediate):** Implement a \`useLocalStorage(key, initialValue)\` hook that keeps component state synchronized with browser \`localStorage\`.

---

## 9. Quick Recap
- Hooks rely on an internal linked list; never call them conditionally.
- \`useEffect\` is for synchronization with external systems; always supply cleanups.
- \`useRef\` holds mutable values across renders without causing re-renders.

---

## 10. Navigation
- **Previous Topic:** [React Fundamentals Checkpoint Quiz](/learn/react/react-fundamentals-checkpoint-quiz-and-taskmaster-project)
- **Next Topic:** [React Router: Routing & Navigation](/learn/react/react-router-client-side-routing-outlets-and-loaders)`
          }
        ]
      }
    ]
  },

  // ──────────────────────────────────────────────────────────────────────────
  // Chapter 28 (Phase 3): Routing & Navigation
  // ──────────────────────────────────────────────────────────────────────────
  {
    name: 'React Router: Routing & Navigation',
    description: 'Master client-side routing with React Router v6 & v7, nested layouts, Outlets, dynamic params, and protected routes.',
    order: 28,
    difficulty: 'intermediate',
    estimatedMinutes: 30,
    tracks: [
      {
        name: 'Deep Analysis',
        chapters: [
          {
            title: 'React Router: Client-Side Routing, Outlets and Loaders',
            isFreePreview: true,
            estimatedMinutes: 30,
            content: `> **Level:** Intermediate | **Estimated Reading Time:** 30 mins | **Prerequisites:** React Fundamentals & Hooks

---

## 1. Title & Prerequisites
Real-world web applications are rarely single-screen pages. In this chapter, you will master client-side routing with **React Router v6 and v7**, understanding how the browser History API works, designing nested layouts with \`<Outlet />\`, dynamic URL parameters (\`useParams\`), query strings (\`useSearchParams\`), programmatic navigation, and building secure authenticated route shields.

---

## 2. Why It Matters
In traditional websites, navigating between pages triggers a full-page reload. In a React Single-Page Application (SPA), navigation must feel instant, maintain client-side memory, and allow bookmarkable, shareable URLs. Technical interviews consistently test your ability to structure multi-role dashboard routing, handle 404 pages, and protect private routes from unauthorized users.

---

## 3. Explanation in Plain English & Real-Life Analogy
Imagine a modern international airport terminal:
- **Traditional Server Navigation (Full Reload):** To look at the duty-free shop, you must exit the airport, hail a taxi, drive back into the airport through the main highway gates, pass through TSA security again, and walk back in.
- **Client-Side Routing (React Router):** You stay inside the secure departure concourse. When you want to visit Gate 24, you simply walk down Hallway B. The roof, heating, and floor remain the same (the shared Layout shell); only the gate sign and waiting area in front of you change (\`<Outlet />\`).

---

## 4. Key Concepts: The React Router Navigation Primitives

| Component / Hook | Role | Practical Example |
| :--- | :--- | :--- |
| **\`BrowserRouter\`** | Provides routing context using the HTML5 History API | Wraps your root application in \`main.jsx\` |
| **\`Routes\` & \`Route\`** | Defines path-to-component mappings | \`<Route path="/dashboard" element={<Dashboard />} />\` |
| **\`Link\` & \`NavLink\`** | Accessible client-side navigation links | \`<NavLink className={({isActive}) => isActive ? 'active' : ''}>\` |
| **\`<Outlet />\`** | Placeholder in parent layout where child routes render | Allows shared persistent navigation bars and sidebars |
| **\`useParams()\`** | Reads dynamic URL segments | Reads \`:id\` from \`/users/:id\` |
| **\`useSearchParams()\`**| Reads and writes query strings | Reads \`?sort=asc&page=2\` |
| **\`useNavigate()\`** | Programmatic navigation | \`navigate('/checkout')\` after form submission |
| **\`<Navigate />\`** | Declarative redirection component | Used in authentication guards: \`<Navigate to="/login" replace />\` |

---

## 5. Minimal, Runnable Code Examples

\`\`\`jsx
import React from 'react';
import { BrowserRouter, Routes, Route, Link, Outlet, useParams, Navigate } from 'react-router-dom';

// 1. Shared Layout Shell with persistent Header and dynamic <Outlet />
export function AppLayout() {
  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans">
      <header className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-900">
        <h1 className="font-bold text-cyan-400">HttpTechNex Learn</h1>
        <nav className="flex gap-4 text-sm">
          <Link to="/" className="hover:text-cyan-300">Home</Link>
          <Link to="/courses" className="hover:text-cyan-300">Courses</Link>
          <Link to="/dashboard" className="hover:text-cyan-300">Dashboard</Link>
        </nav>
      </header>
      <main className="p-6">
        {/* Child route components render right here! */}
        <Outlet />
      </main>
    </div>
  );
}

// 2. Dynamic Route Component reading useParams
export function CourseDetailPage() {
  const { courseSlug } = useParams();
  return (
    <div>
      <h2 className="text-2xl font-bold capitalize">Course: {courseSlug}</h2>
      <p className="text-slate-400 mt-2">Mastering {courseSlug} with HttpTechNex interview roadmaps.</p>
    </div>
  );
}

// 3. Protected Route Authentication Shield
export function ProtectedRoute({ isAuthenticated, children }) {
  if (!isAuthenticated) {
    // Redirect unauthenticated user to login while preserving history
    return <Navigate to="/login" replace />;
  }
  return children;
}

// 4. Complete Application Route Tree
export function AppRouter() {
  const userLoggedIn = true;

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AppLayout />}>
          <Route index element={<h3>Welcome to the Developer Portal</h3>} />
          <Route path="courses/:courseSlug" element={<CourseDetailPage />} />
          
          {/* Protected Dashboard Route */}
          <Route 
            path="dashboard" 
            element={
              <ProtectedRoute isAuthenticated={userLoggedIn}>
                <h3>Private Student Dashboard</h3>
              </ProtectedRoute>
            } 
          />
          
          {/* 404 Catch-All Route */}
          <Route path="*" element={<div>Page Not Found (404)</div>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
\`\`\`

---

## 6. Common Mistakes & Gotchas

**Mistake 1: Using native \`<a href="...">\` tags instead of \`<Link>\`**
\`\`\`jsx
// ❌ WRONG: Triggers a full browser reload, discarding all React state and memory!
<a href="/dashboard">Dashboard</a>

// ✅ CORRECT: Intercepts navigation client-side, preserving state:
<Link to="/dashboard">Dashboard</Link>
\`\`\`

**Mistake 2: Forgetting \`<Outlet />\` in parent layout components**
If you define nested routes (e.g. \`<Route path="/admin" element={<AdminLayout>}>\`) but omit \`<Outlet />\` inside \`AdminLayout\`, child routes will match in the URL but nothing will render on the screen!

---

## 7. Interview Questions & Model Answers

**Q1: How does client-side routing work under the hood in React Router?**  
**Level:** Intermediate  
**Model Answer:** React Router uses the browser's HTML5 History API (\`pushState\`, \`replaceState\`, and the \`popstate\` event). When a user clicks a \`<Link>\`, React Router prevents the browser's default reload, updates the URL in the address bar using \`history.pushState()\`, and updates its internal route state. This causes the router to re-render and match the new URL path against its \`<Route>\` definitions, mounting the corresponding component instantly.

**Q2: What is the purpose of the \`<Outlet />\` component in React Router v6 & v7?**  
**Level:** Beginner  
**Model Answer:** The \`<Outlet />\` component acts as a placeholder inside parent layout routes to render their matching child route components. It allows multiple nested routes to share a common outer UI structure (like sidebars, navigation bars, and footers) without unmounting or re-rendering the layout when transitioning between child pages.

**Q3: How do you implement a Protected Route in React Router?**  
**Level:** Intermediate  
**Model Answer:** Create a wrapper component (e.g. \`<ProtectedRoute>\`) that inspects the current authentication state from Context or a global store. If the user is authenticated, it returns \`children\` or an \`<Outlet />\`. If not authenticated, it returns a \`<Navigate to="/login" replace />\` component, optionally passing the current \`location\` in state so the login page can redirect the user back upon successful authentication.

---

## 8. Practice Tasks
1. **Task 1 (Warmup):** Build a 3-tab navigation system using \`NavLink\` that highlights the active tab in cyan using the \`isActive\` boolean.
2. **Task 2 (Intermediate):** Implement a search page with pagination using \`useSearchParams\` that synchronizes \`?query=...&page=...\` with input fields.

---

## 9. Quick Recap
- Use \`<Link>\` and \`<NavLink>\`; never use raw \`<a>\` tags in SPAs.
- Use \`<Outlet />\` for persistent nested layouts.
- Guard sensitive routes with declarative \`<Navigate />\` wrappers.

---

## 10. Navigation
- **Previous Topic:** [Hooks in Depth & React 19](/learn/react/hooks-in-depth-useeffect-useref-usememo-and-react-19)
- **Next Topic:** [Data Fetching: TanStack Query & Axios](/learn/react/data-fetching-tanstack-query-axios-and-mutations)`
          }
        ]
      }
    ]
  },

  // ──────────────────────────────────────────────────────────────────────────
  // Chapter 29 (Phase 4): Data Fetching & Server State
  // ──────────────────────────────────────────────────────────────────────────
  {
    name: 'Data Fetching: TanStack Query & Server State',
    description: 'Master enterprise server state, TanStack Query (React Query), Axios interceptors, caching, and optimistic mutations.',
    order: 29,
    difficulty: 'advanced',
    estimatedMinutes: 30,
    tracks: [
      {
        name: 'Deep Analysis',
        chapters: [
          {
            title: 'Data Fetching: TanStack Query, Axios and Mutations',
            isFreePreview: true,
            estimatedMinutes: 30,
            content: `> **Level:** Advanced | **Estimated Reading Time:** 30 mins | **Prerequisites:** Promises & React Hooks

---

## 1. Title & Prerequisites
Fetching data using raw \`useEffect\` and \`useState\` in enterprise applications results in boilerplate, race conditions, stale data, and missing cache invalidation. In this chapter, you will master **TanStack Query (React Query)**, the industry standard for managing asynchronous server state in React.

---

## 2. Why It Matters
Technical leads and interviewers at top tech companies strongly discourage manual data fetching with \`useEffect\`. Understanding **server state** (caching, deduplication, background refetching, mutations, optimistic updates) vs **client state** is a hallmark requirement for senior frontend engineering roles.

---

## 3. Explanation in Plain English & Real-Life Analogy
Imagine grocery shopping:
- **Raw useEffect (The Primitive Trip):** Every single time you want a glass of milk, you put on your shoes, drive 5 miles to the dairy farm, milk a cow, drive home, and drink. If three family members want milk at the same time, three cars drive to the farm independently.
- **TanStack Query (The Smart Refrigerator):** You have a refrigerator at home (the cache). When you want milk, you open the fridge and drink immediately (**instant cached UI**). Meanwhile, the smart fridge checks if the milk is more than 3 days old (**staleTime**). If stale, it silently orders a fresh bottle from the delivery service in the background (**stale-while-revalidate**).

---

## 4. Key Concepts: The TanStack Query Model

| Concept | Explanation | Production Value |
| :--- | :--- | :--- |
| **Server State** | Data that lives on a remote database, owned and mutated by external actors. | Needs caching, background syncing, and invalidation. |
| **\`queryKey\`** | Unique array identifying the cached query (e.g. \`['users', userId]\`). | Automatic cache isolation and dependency tracking. |
| **\`staleTime\`** | Duration before cached data is considered stale (defaults to 0ms). | Prevents unnecessary duplicate network requests. |
| **\`gcTime\` (Garbage Collection)**| Duration unused cached data stays in memory before deletion. | Keeps RAM lightweight while preserving instant back-navigation. |
| **\`useMutation\`** | Hook for creating, updating, or deleting server data (POST/PUT/DELETE). | Provides loading, error, and success callbacks. |
| **Optimistic Updates** | Updating the UI immediately before the server responds. | Gives users the perception of zero latency. |

---

## 5. Minimal, Runnable Code Examples

\`\`\`jsx
import React, { useState } from 'react';
// import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

// Mock implementation demonstrating TanStack Query patterns:
export function ProductListWidget() {
  const [products, setProducts] = useState([
    { id: 1, name: 'Mechanical Keyboard', inStock: true }
  ]);

  // Conceptual useMutation with Optimistic Update
  const toggleStock = (productId) => {
    // 1. Snapshot previous state for rollback
    const previousProducts = [...products];

    // 2. Optimistically update UI immediately!
    setProducts(prev => prev.map(p => 
      p.id === productId ? { ...p, inStock: !p.inStock } : p
    ));

    // 3. Send server request in background
    fetch(\`/api/products/\${productId}/toggle\`, { method: 'POST' })
      .catch(() => {
        // Rollback on server failure!
        alert('Server failed to update! Rolling back.');
        setProducts(previousProducts);
      });
  };

  return (
    <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl max-w-md mx-auto text-white">
      <h3 className="font-bold text-lg mb-4">Inventory Manager (Optimistic)</h3>
      {products.map(item => (
        <div key={item.id} className="flex items-center justify-between p-3 bg-slate-800 rounded-xl">
          <span>{item.name}</span>
          <button
            onClick={() => toggleStock(item.id)}
            className={\`px-3 py-1 text-xs rounded-lg font-bold \${item.inStock ? 'bg-emerald-500 text-slate-950' : 'bg-rose-500 text-white'}\`}
          >
            {item.inStock ? 'In Stock' : 'Out of Stock'}
          </button>
        </div>
      ))}
    </div>
  );
}
\`\`\`

---

## 6. Common Mistakes & Gotchas

**Mistake 1: Treating Query Keys as static strings instead of arrays**
\`\`\`javascript
// ❌ WRONG in modern TanStack Query:
useQuery('todos', fetchTodos); // Type error in v5!

// ✅ CORRECT: Query keys must ALWAYS be arrays:
useQuery({ queryKey: ['todos', filterCategory], queryFn: () => fetchTodos(filterCategory) });
\`\`\`

---

## 7. Interview Questions & Model Answers

**Q1: Why is TanStack Query preferred over fetching data inside useEffect?**  
**Level:** Intermediate  
**Model Answer:** Fetching inside \`useEffect\` requires extensive boilerplate to track loading, error, and data states, does not cache data across component unmounts, causes network waterfalls, lacks automatic background re-fetching, and suffers from race conditions if responses return out of order. TanStack Query solves all of these issues out of the box with query caching, automatic deduplication, and stale-while-revalidate mechanics.

**Q2: What is an Optimistic Update and how do you handle failures?**  
**Level:** Advanced  
**Model Answer:** An optimistic update updates the client-side UI immediately when a user triggers an action (like liking a post), before the backend API confirms success. In TanStack Query, you snapshot the existing cache in \`onMutate\`, update the cache with the expected result, and if the mutation fails in \`onError\`, you restore the cache to the snapshotted state and notify the user with a toast.

---

## 8. Practice Tasks
1. **Task 1 (Warmup):** Configure an Axios client instance with a request interceptor that automatically attaches an \`Authorization: Bearer <token>\` header from \`localStorage\`.
2. **Task 2 (Intermediate):** Build a mutation that deletes a todo item optimistically with rollback on network failure.

---

## 9. Quick Recap
- Separate Server State (TanStack Query) from Client State (Zustand/useState).
- Query keys must be arrays and include all dynamic filter variables.
- Optimistic updates provide instant perceived performance.

---

## 10. Navigation
- **Previous Topic:** [React Router & Navigation](/learn/react/react-router-client-side-routing-outlets-and-loaders)
- **Next Topic:** [Global State: Context, Redux & Zustand](/learn/react/global-state-management-context-api-redux-toolkit-and-zustand)`
          }
        ]
      }
    ]
  },

  // ──────────────────────────────────────────────────────────────────────────
  // Chapter 30 (Phase 5): Global State Management
  // ──────────────────────────────────────────────────────────────────────────
  {
    name: 'Global State: Context, Redux Toolkit & Zustand',
    description: 'Master global state architecture, React Context limits, Redux Toolkit slices, and lightweight Zustand stores.',
    order: 30,
    difficulty: 'advanced',
    estimatedMinutes: 30,
    tracks: [
      {
        name: 'Deep Analysis',
        chapters: [
          {
            title: 'Global State Management: Context API, Redux Toolkit and Zustand',
            isFreePreview: true,
            estimatedMinutes: 30,
            content: `> **Level:** Advanced | **Estimated Reading Time:** 30 mins | **Prerequisites:** React State & Hooks

---

## 1. Title & Prerequisites
As React applications scale, sharing state between deeply nested, unrelated components becomes necessary. In this chapter, you will master the state management landscape: understanding the limits of the native **Context API**, implementing predictable unidirectional state with **Redux Toolkit (RTK)**, and building lightweight stores with modern **Zustand**.

---

## 2. Why It Matters
"When should you use Context vs Redux vs Zustand?" is a classic system design and architecture question. Choosing the wrong tool can cause severe performance bugs (the Context re-render cascade) or unnecessary boilerplate.

---

## 3. Explanation in Plain English & Real-Life Analogy
- **React Context API (The Building Intercom):** When the manager speaks into the intercom, every single speaker in every room turns on and broadcasts the message. If the message only matters to the 5th floor, all 20 floors are still interrupted. It is designed for low-frequency global settings (dark mode, logged-in user).
- **Zustand (The Direct Radio Channel):** You give specialized walkie-talkies to only the security guards. When a security alert fires, only the security guards' radios beep. The rest of the building is not disturbed.
- **Redux Toolkit (The Corporate Legal Department):** Every single action must be typed into a formal request memo (Action), timestamped, sent to the central archive (Store), and processed by a certified auditor (Reducer). It provides complete audit trails and time-travel debugging for complex financial apps.

---

## 4. Key Concepts: Global State Comparison Matrix

| Dimension | React Context API | Zustand | Redux Toolkit (RTK) |
| :--- | :--- | :--- | :--- |
| **Boilerplate** | Very Low (built into React) | **Minimal** (1 hook, no Provider!) | Moderate (slices, store config) |
| **Re-render Optimization**| ❌ Weak: all consumers re-render on value change | **Excellent: atomic selectors** | **Excellent: fine-grained selectors** |
| **Provider Required?** | **Yes** (\`<Context.Provider>\`) | **No** (stores live outside React tree) | **Yes** (\`<Provider store={store}>\`) |
| **DevTools Support** | Basic React DevTools | Redux DevTools middleware support | Native Redux DevTools with time-travel |
| **Best For** | Theme, current user, localization | **90%+ of modern React applications** | Massive enterprise apps with strict audit needs |

---

## 5. Minimal, Runnable Code Examples: Zustand Store

\`\`\`jsx
import React from 'react';
// import { create } from 'zustand';

// Conceptual Zustand Store implementation:
// Stores live outside the component tree, accessible anywhere!
const useCartStore = {
  items: [
    { id: 'p1', name: 'React Architecture Guide', price: 29, qty: 1 }
  ],
  addItem(item) {
    this.items.push(item);
  },
  getTotal() {
    return this.items.reduce((sum, i) => sum + i.price * i.qty, 0);
  }
};

export function ShoppingCartWidget() {
  const total = useCartStore.getTotal();

  return (
    <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl max-w-sm mx-auto text-white">
      <h3 className="font-bold text-lg mb-3">Cart Summary (Zustand)</h3>
      <ul className="space-y-2 mb-4">
        {useCartStore.items.map(item => (
          <li key={item.id} className="flex justify-between text-sm">
            <span>{item.name}</span>
            <span className="font-mono text-cyan-400">\${item.price}</span>
          </li>
        ))}
      </ul>
      <div className="pt-3 border-t border-white/10 flex justify-between font-bold">
        <span>Total:</span>
        <span className="text-emerald-400 font-mono">\${total}</span>
      </div>
    </div>
  );
}
\`\`\`

---

## 6. Common Mistakes & Gotchas

**Mistake: Using Context for rapidly changing values (like mouse coordinates or text typing)**
When any property inside a Context value object changes, **every single component that calls \`useContext(MyContext)\` will re-render**, even if it only uses an untouched property. For rapid state updates, use Zustand selectors or split into multiple smaller contexts.

---

## 7. Interview Questions & Model Answers

**Q1: What is the Context Re-render problem and how do you mitigate it?**  
**Level:** Advanced  
**Model Answer:** When a Context Provider’s \`value\` changes (by reference), React unconditionally re-renders all consumer components subscribed to that Context, bypassing \`React.memo\`. Mitigations include:
1. Splitting state into separate contexts (e.g., separating \`UserContext\` from \`ThemeContext\`).
2. Separating state from dispatch functions (e.g., \`StateContext\` and \`DispatchContext\`).
3. Migrating high-frequency state to **Zustand** or **Redux**, which use atomic selectors that only re-render components when their specific selected property changes.

**Q2: What is the difference between client state and server state?**  
**Level:** Intermediate  
**Model Answer:** **Client state** is UI-only data owned entirely by the browser session (like modal open/closed status, active tab, draft text in a form). **Server state** is data persisted on a remote server that must be fetched asynchronously, cached, and kept in sync (like product catalogs or user profiles). Modern React applications use **TanStack Query** for server state and lightweight stores like **Zustand** for client state.

---

## 8. Practice Tasks
1. **Task 1 (Warmup):** Build a theme switcher using the native React Context API.
2. **Task 2 (Intermediate):** Implement an authenticated user store using Zustand with persistent \`localStorage\` middleware.

---

## 9. Quick Recap
- Context is a dependency injection tool, not a high-frequency state engine.
- Use Zustand for simple, high-performance client state without boilerplate.
- Use TanStack Query for server data; do not duplicate server cache in Redux.

---

## 10. Navigation
- **Previous Topic:** [Data Fetching: TanStack Query](/learn/react/data-fetching-tanstack-query-axios-and-mutations)
- **Next Topic:** [Performance: Profiler, Memo & Virtualization](/learn/react/performance-tuning-profiler-memo-and-virtualization)`
          }
        ]
      }
    ]
  },

  // ──────────────────────────────────────────────────────────────────────────
  // Chapter 31 (Phase 6): Performance & Optimization
  // ──────────────────────────────────────────────────────────────────────────
  {
    name: 'Performance: Profiler, Memo & Virtualization',
    description: 'Master React re-render mechanics, React.memo, useMemo/useCallback trade-offs, list virtualization, and Suspense code splitting.',
    order: 31,
    difficulty: 'advanced',
    estimatedMinutes: 30,
    tracks: [
      {
        name: 'Deep Analysis',
        chapters: [
          {
            title: 'Performance Tuning: Profiler, Memo and Virtualization',
            isFreePreview: true,
            estimatedMinutes: 30,
            content: `> **Level:** Advanced | **Estimated Reading Time:** 30 mins | **Prerequisites:** React Fundamentals & Hooks

---

## 1. Title & Prerequisites
High-performance React applications maintain smooth 60 FPS interactions even when rendering complex dashboards and massive data sets. In this chapter, you will master profiling re-renders with the React DevTools Profiler, when to use \`React.memo\`, list virtualization with \`react-window\`, code-splitting with \`React.lazy\`, and non-blocking transitions with \`useTransition\`.

---

## 2. Why It Matters
Sluggish interfaces cause user churn and failed technical screens. Senior frontend interview rounds specifically test your ability to diagnose why a component is re-rendering, identify rendering bottlenecks, and virtualize massive DOM tables without dropping animation frames.

---

## 3. Explanation in Plain English & Real-Life Analogy
Imagine a massive library with 100,000 physical books:
- **Un-virtualized DOM:** You demand that all 100,000 books be stacked in the main lobby at the same time. The floor collapses under the physical weight (the browser runs out of memory, DOM layout takes 3 seconds, and the page freezes).
- **List Virtualization (\`react-window\`):** The librarian installs a revolving book display stand that holds **only 15 books** (the visible viewport height). As you spin the stand (scroll), the librarian swaps out the titles seamlessly. To the reader, it feels like all 100,000 books are right there, but the browser only ever renders 15 HTML nodes.

---

## 4. Key Concepts: Performance Optimization Toolkit

| Technique | Problem It Solves | Tool / API |
| :--- | :--- | :--- |
| **Profiler** | Finding slow components and identifying why they re-rendered | React DevTools Profiler |
| **Pure Component Memoization** | Skipping child re-renders when props have not changed | \`React.memo(Component)\` |
| **List Virtualization** | Rendering thousands of rows without browser lag | \`react-window\` / \`@tanstack/react-virtual\` |
| **Code Splitting** | Reducing initial JavaScript bundle size | \`React.lazy()\` and \`<Suspense>\` |
| **Concurrent Transitions** | Keeping inputs responsive while heavy UI updates calculate | \`useTransition()\` (React 18 & 19) |

---

## 5. Minimal, Runnable Code Examples

\`\`\`jsx
import React, { useState, useTransition } from 'react';

// Example: useTransition for Non-Blocking Filtering (React 18/19)
export function ConcurrentFilterDemo() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredList, setFilteredList] = useState([]);
  const [isPending, startTransition] = useTransition();

  // Simulated massive list of 10,000 items
  const allItems = Array.from({ length: 10000 }, (_, i) => \`Item #\${i + 1}\`);

  const handleInputChange = (e) => {
    const value = e.target.value;
    // 1. High priority urgent update: input updates instantly!
    setSearchTerm(value);

    // 2. Low priority non-blocking transition: heavy filtering calculation
    startTransition(() => {
      const matches = allItems.filter(item => 
        item.toLowerCase().includes(value.toLowerCase())
      );
      setFilteredList(matches);
    });
  };

  return (
    <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl max-w-md mx-auto text-white">
      <h3 className="font-bold text-lg mb-2">Concurrent Filter (useTransition)</h3>
      <input
        type="text"
        value={searchTerm}
        onChange={handleInputChange}
        placeholder="Type to filter 10,000 items..."
        className="w-full px-3 py-2 bg-slate-800 rounded-xl border border-slate-700 text-sm focus:border-cyan-400"
      />
      {isPending && <p className="text-xs text-amber-400 mt-2 font-mono">Filtering list in background...</p>}
      <p className="text-xs text-slate-400 mt-2">Showing {filteredList.length} matches.</p>
    </div>
  );
}
\`\`\`

---

## 6. Common Mistakes & Gotchas

**Mistake: Wrapping components in \`React.memo\` but passing unmemoized inline functions**
\`\`\`jsx
// ❌ FAILS: An inline arrow function creates a fresh reference on every render,
// causing React.memo to see changed props and re-render anyway!
const MemoizedButton = React.memo(({ onClick }) => <button onClick={onClick}>Click</button>);

function Parent() {
  return <MemoizedButton onClick={() => console.log('Clicked')} />;
}
\`\`\`

---

## 7. Interview Questions & Model Answers

**Q1: Why do React components re-render?**  
**Level:** Beginner  
**Model Answer:** A component re-renders when:
1. Its internal state changes via a \`useState\` or \`useReducer\` updater.
2. Its parent component re-renders.
3. A Context value it consumes changes.
4. Its props change (or if its parent re-renders, unless protected by \`React.memo\`).

**Q2: How does List Virtualization work?**  
**Level:** Advanced  
**Model Answer:** List virtualization calculates the visible height of the container window and renders only the small subset of items that currently fit within that viewport (plus a small buffer above and below). As the user scrolls, the library calculates the new scroll offset, removes elements that exited the viewport, and mounts the newly visible elements, keeping total active DOM nodes constant (e.g. 20–30 nodes instead of 100,000).

---

## 8. Practice Tasks
1. **Task 1 (Warmup):** Record a 5-second interaction in the React DevTools Profiler and identify which component triggered the most re-renders.
2. **Task 2 (Intermediate):** Implement code-splitting on a heavy chart component using \`React.lazy\` and \`Suspense\`.

---

## 9. Quick Recap
- Profile first before optimizing; avoid premature memoization.
- Virtualize any list exceeding a few hundred items.
- Use \`useTransition\` to keep typing interactions responsive during heavy renders.

---

## 10. Navigation
- **Previous Topic:** [Global State: Context, Redux & Zustand](/learn/react/global-state-management-context-api-redux-toolkit-and-zustand)
- **Next Topic:** [Advanced Component Patterns & RSC](/learn/react/advanced-component-patterns-error-boundaries-and-rsc)`
          }
        ]
      }
    ]
  },

  // ──────────────────────────────────────────────────────────────────────────
  // Chapter 32 (Phase 7): Advanced Architecture & Patterns
  // ──────────────────────────────────────────────────────────────────────────
  {
    name: 'Advanced Patterns: Compound Components & RSC',
    description: 'Master compound components, render props, error boundaries, hydration, and React Server Components (RSC).',
    order: 32,
    difficulty: 'advanced',
    estimatedMinutes: 30,
    tracks: [
      {
        name: 'Deep Analysis',
        chapters: [
          {
            title: 'Advanced Component Patterns, Error Boundaries and RSC',
            isFreePreview: true,
            estimatedMinutes: 30,
            content: `> **Level:** Advanced | **Estimated Reading Time:** 30 mins | **Prerequisites:** React Fundamentals & Hooks

---

## 1. Title & Prerequisites
Senior frontend engineers design component systems that are flexible, accessible, resilient to crashes, and architected for modern server rendering. In this chapter, you will master the **Compound Component Pattern**, **Class-based Error Boundaries**, and the architectural paradigm of **React Server Components (RSC)**.

---

## 2. Why It Matters
When building design systems or component libraries (like Radix UI, Shadcn, or Headless UI), the Compound Component pattern is the industry standard. Furthermore, understanding the boundary between Server Components and Client Components (\`'use client'\`) is the foundation of modern Next.js and React 19 architecture.

---

## 3. Explanation in Plain English & Real-Life Analogy
- **Compound Components (HTML \`<select>\` & \`<option>\`):** In native HTML, you don't write \`<select options={['A', 'B']} />\`. You write \`<select><option>A</option><option>B</option></select>\`. The parent and children share implicit state behind the scenes. You have total freedom over markup while the components coordinate automatically.
- **Error Boundaries (Electrical Circuit Breakers):** If the microwave in your kitchen sparks a short circuit, you don't want the power to shut down across the entire city. The kitchen circuit breaker trips, isolating the failure to the microwave while your living room lights stay on.
- **React Server Components (The Food Delivery Kitchen):** Instead of shipping you raw ingredients and cooking instructions in a 50MB JavaScript bundle, the chef prepares the heavy meal on the server and delivers the ready-to-eat HTML stream with zero JavaScript weight.

---

## 4. Key Concepts: Advanced Component Architecture

| Pattern / Concept | How It Works | Primary Benefit |
| :--- | :--- | :--- |
| **Compound Components** | A group of components sharing implicit state via React Context | Highly declarative, flexible APIs with zero prop drilling |
| **Error Boundary** | Class component implementing \`componentDidCatch\` | Catches runtime errors in child trees and renders fallback UI |
| **React Server Components (RSC)**| Components that execute strictly on the server | **Zero client bundle size**, direct backend/database access |
| **Client Components (\`'use client'\`)**| Components that execute in the browser | Required for interactivity, state (\`useState\`), and DOM events |

---

## 5. Minimal, Runnable Code Examples: Compound Accordion

\`\`\`jsx
import React, { useState, createContext, useContext } from 'react';

// 1. Create Context for internal communication
const AccordionContext = createContext();

// 2. Parent Container Component
export function Accordion({ children }) {
  const [openIndex, setOpenIndex] = useState(null);

  const toggleIndex = (index) => {
    setOpenIndex(prev => prev === index ? null : index);
  };

  return (
    <AccordionContext.Provider value={{ openIndex, toggleIndex }}>
      <div className="space-y-2 max-w-md mx-auto">{children}</div>
    </AccordionContext.Provider>
  );
}

// 3. Child Item Component
Accordion.Item = function AccordionItem({ index, title, children }) {
  const { openIndex, toggleIndex } = useContext(AccordionContext);
  const isOpen = openIndex === index;

  return (
    <div className="border border-slate-800 rounded-xl overflow-hidden bg-slate-900 text-white">
      <button
        onClick={() => toggleIndex(index)}
        className="w-full p-4 text-left font-bold flex justify-between items-center hover:bg-slate-800"
      >
        <span>{title}</span>
        <span>{isOpen ? '▲' : '▼'}</span>
      </button>
      {isOpen && <div className="p-4 text-sm text-slate-300 border-t border-slate-800">{children}</div>}
    </div>
  );
};

// 4. Consuming the Compound Component: Clean & Intuitive!
export function AccordionDemo() {
  return (
    <Accordion>
      <Accordion.Item index={0} title="What is React Server Components?">
        RSC allows components to render strictly on the server with zero client-side JavaScript.
      </Accordion.Item>
      <Accordion.Item index={1} title="Why use Error Boundaries?">
        Error boundaries prevent an unexpected runtime error in one component from crashing the entire app.
      </Accordion.Item>
    </Accordion>
  );
}
\`\`\`

---

## 6. Common Mistakes & Gotchas

**Mistake: Thinking Error Boundaries catch asynchronous errors**
Error Boundaries catch errors during rendering, in lifecycle methods, and in constructors. They do **NOT** catch errors inside event handlers (\`onClick\`), asynchronous callbacks (\`setTimeout\`, \`fetch\`), or server-side rendering. For asynchronous errors, use \`try/catch\` blocks.

---

## 7. Interview Questions & Model Answers

**Q1: What is the Compound Component pattern and why is it useful?**  
**Level:** Advanced  
**Model Answer:** The Compound Component pattern is an architectural design where multiple related components work together to form a cohesive UI unit while sharing implicit state through React Context. Instead of passing dozens of props into a monolithic component, developers compose separate subcomponents (e.g. \`<Select><Select.Option /></Select>\`), offering maximum layout flexibility and clean separation of concerns.

**Q2: What is the fundamental difference between React Server Components (RSC) and traditional SSR?**  
**Level:** Advanced  
**Model Answer:** Traditional SSR renders HTML on the server, but still sends the entire JavaScript bundle for all components to the client for "hydration". React Server Components (RSC) run **exclusively** on the server and never ship their JavaScript code or dependencies to the client bundle, reducing bundle sizes to zero for static sections. Client Components (\`'use client'\`) are used only when interactivity or browser APIs are required.

---

## 8. Practice Tasks
1. **Task 1 (Warmup):** Build a Compound \`<Tabs>\` component with \`<Tabs.List>\`, \`<Tabs.Tab>\`, and \`<Tabs.Panel>\`.
2. **Task 2 (Intermediate):** Implement a class-based \`ErrorBoundary\` that catches render crashes and renders a "Reload Component" button.

---

## 9. Quick Recap
- Compound components share implicit state via Context for flexible APIs.
- Error boundaries catch rendering errors and prevent white-screen crashes.
- React Server Components never ship their code to the client bundle.

---

## 10. Navigation
- **Previous Topic:** [Performance Optimization & Profiler](/learn/react/performance-tuning-profiler-memo-and-virtualization)
- **Next Topic:** [TypeScript & Testing with RTL](/learn/react/typescript-and-testing-with-react-testing-library)`
          }
        ]
      }
    ]
  },

  // ──────────────────────────────────────────────────────────────────────────
  // Chapter 33 (Phase 8): TypeScript, Testing & Production Tooling
  // ──────────────────────────────────────────────────────────────────────────
  {
    name: 'TypeScript & Testing with React Testing Library',
    description: 'Master strictly typed React props, hooks, and events; write production unit and integration tests with Vitest and RTL.',
    order: 33,
    difficulty: 'advanced',
    estimatedMinutes: 30,
    tracks: [
      {
        name: 'Deep Analysis',
        chapters: [
          {
            title: 'TypeScript and Testing with React Testing Library',
            isFreePreview: true,
            estimatedMinutes: 30,
            content: `> **Level:** Advanced | **Estimated Reading Time:** 30 mins | **Prerequisites:** React Fundamentals & Hooks

---

## 1. Title & Prerequisites
Shipping reliable React applications requires strict type safety and automated testing. In this chapter, you will master typing React components, props, hooks, and events with **TypeScript**, and write user-centric automated unit and integration tests with **Vitest** and **React Testing Library (RTL)**.

---

## 2. Why It Matters
Over 85% of modern commercial React codebases use TypeScript. In technical interviews, writing components with proper type definitions and authoring test cases that simulate user clicks and asynchronous data loading proves your engineering maturity.

---

## 3. Explanation in Plain English & Real-Life Analogy
- **TypeScript (The Laser Precision Blueprint):** Before assembling a vehicle on the factory floor, every bolt, screw, and piston has an exact millimeter specification. If an engineer accidentally grabs a 12mm nut for a 10mm bolt, the blueprint machine buzzes in red before the part is installed (compile-time error), rather than the wheel falling off on the highway (runtime crash).
- **React Testing Library (The Blindfolded User Test):** Instead of inspecting the internal engine wiring (testing internal component state), the tester sits in the driver's seat, turns the key, steps on the gas pedal (\`userEvent.click\`), and checks if the speedometer moves (\`screen.getByText\`). RTL tests **what the user sees and does**, not how the component is coded internally.

---

## 4. Key Concepts: TypeScript Definitions & RTL Queries

### 1. Common React TypeScript Types
- \`React.ReactNode\`: Anything renderable (strings, numbers, JSX elements, fragments).
- \`React.CSSProperties\`: Inline style object.
- \`React.ChangeEvent<HTMLInputElement>\`: Typed input change event.
- \`React.MouseEvent<HTMLButtonElement>\`: Typed button click event.

### 2. RTL Query Priority Order (Accessible Testing)
1. **\`getByRole\`** (Top Priority: \`screen.getByRole('button', { name: /submit/i })\`)
2. **\`getByLabelText\`** (Form inputs with associated labels)
3. **\`getByPlaceholderText\`** (Input fallback)
4. **\`getByText\`** (Non-interactive text content)
5. **\`getByTestId\`** (Last resort when accessibility roles are unavailable)

---

## 5. Minimal, Runnable Code Examples: TypeScript + RTL Test

\`\`\`tsx
// Component: UserProfileCard.tsx (Strictly Typed)
import React from 'react';

interface UserProfileProps {
  name: string;
  role: 'admin' | 'developer' | 'guest';
  isActive?: boolean;
  onStatusToggle?: (newStatus: boolean) => void;
}

export const UserProfileCard: React.FC<UserProfileProps> = ({
  name,
  role,
  isActive = false,
  onStatusToggle
}) => {
  return (
    <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl text-white">
      <h3 className="font-bold text-lg">{name}</h3>
      <p className="text-xs text-slate-400 capitalize">Role: {role}</p>
      <button
        role="button"
        onClick={() => onStatusToggle?.(!isActive)}
        className="mt-3 px-3 py-1 bg-cyan-500 text-slate-950 font-bold rounded text-xs"
      >
        {isActive ? 'Deactivate' : 'Activate'}
      </button>
    </div>
  );
};
\`\`\`

### Accompanying Test Suite with Vitest & RTL:
\`\`\`tsx
// UserProfileCard.test.tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { UserProfileCard } from './UserProfileCard';

describe('UserProfileCard Component', () => {
  it('renders user details correctly', () => {
    render(<UserProfileCard name="Tanish" role="developer" isActive={true} />);

    // Query by Accessible Role and Text
    expect(screen.getByText('Tanish')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /deactivate/i })).toBeInTheDocument();
  });

  it('triggers onStatusToggle callback when button is clicked', async () => {
    const handleToggle = vi.fn();
    render(<UserProfileCard name="Tanish" role="developer" isActive={false} onStatusToggle={handleToggle} />);

    const user = userEvent.setup();
    const button = screen.getByRole('button', { name: /activate/i });
    await user.click(button);

    // Verify mock function called with expected toggle value
    expect(handleToggle).toHaveBeenCalledWith(true);
  });
});
\`\`\`

---

## 6. Common Mistakes & Gotchas

**Mistake 1: Using \`fireEvent\` instead of \`userEvent\`**
\`fireEvent.click\` only dispatches a synthetic DOM click. \`userEvent.click\` accurately simulates the full browser interaction pipeline (hover, focus, mouse down, mouse up, click), exposing realistic UI bugs that \`fireEvent\` misses.

**Mistake 2: Testing component state directly instead of DOM output**
Never test \`wrapper.state('count')\`. Test that the text \`Count: 5\` appears on the screen after clicking the button. Implementation details can change without breaking user experience.

---

## 7. Interview Questions & Model Answers

**Q1: Why does React Testing Library prioritize querying elements by Role (\`getByRole\`)?**  
**Level:** Intermediate  
**Model Answer:** Querying by role (\`screen.getByRole('button', { name: /submit/i })\`) mimics how real users and assistive technologies (like screen readers) interact with your application. It verifies that your markup is semantically correct and accessible, ensuring that tests fail if an interactive element lacks accessible labels.

**Q2: What is the difference between \`getBy\`, \`queryBy\`, and \`findBy\` in RTL?**  
**Level:** Intermediate  
**Model Answer:**
- **\`getBy*\`**: Returns the element; throws an immediate error if not found (used for elements expected on screen).
- **\`queryBy*\`**: Returns \`null\` if not found (used to assert that an element is **not** in the DOM: \`expect(screen.queryByText('Error')).toBeNull()\`).
- **\`findBy*\`**: Returns a Promise that waits up to 1000ms for an element to appear (used for testing asynchronous data loading).

---

## 8. Practice Tasks
1. **Task 1 (Warmup):** Write strict TypeScript interfaces for a component receiving an array of products, an optional callback, and children.
2. **Task 2 (Intermediate):** Write an RTL test that asserts a loading spinner appears, disappears, and renders fetched data using \`findByText\`.

---

## 9. Quick Recap
- Type props and hooks strictly; avoid \`any\`.
- Test user interactions with \`userEvent\`, not implementation details.
- Use \`findBy\` for async assertions and \`queryBy\` to verify absence.

---

## 10. Navigation
- **Previous Topic:** [Advanced Patterns & RSC](/learn/react/advanced-component-patterns-error-boundaries-and-rsc)
- **Next Topic:** [Frontend System Design & Machine Coding](/learn/react/frontend-system-design-and-14-machine-coding-solutions)`
          }
        ]
      }
    ]
  },

  // ──────────────────────────────────────────────────────────────────────────
  // Chapter 34 (Phase 9): Machine-Coding Hub & System Design
  // ──────────────────────────────────────────────────────────────────────────
  {
    name: 'Frontend System Design & 14 Machine-Coding Solutions',
    description: 'Master the RADIO frontend system design framework and 14 production machine-coding interview implementations.',
    order: 34,
    difficulty: 'advanced',
    estimatedMinutes: 40,
    tracks: [
      {
        name: 'Deep Analysis',
        chapters: [
          {
            title: 'Frontend System Design and 14 Machine-Coding Solutions',
            isFreePreview: true,
            estimatedMinutes: 40,
            content: `> **Level:** Senior / Interview Master | **Estimated Reading Time:** 40 mins | **Target:** Clearing L4/L5 Frontend Rounds

---

## 1. Title & Prerequisites
The final barrier in frontend engineering interviews at top product companies (Swiggy, Uber, Flipkart, Atlassian, Google) is the **Machine-Coding Round** (building a working React component in 60–90 minutes) and the **Frontend System Design Round**. In this master guide, you will master the RADIO design framework and complete architectural solutions for the 14 standard machine-coding problems.

---

## 2. Why It Matters
Interviewers evaluate code structure, edge-case resilience, accessibility (ARIA), separation of state, and clean styling under time pressure. Mastering standard patterns guarantees you can deliver a production-ready component within the interview time limit.

---

## 3. Explanation in Plain English & Real-Life Analogy
Imagine participating in a master culinary competition:
- Amateurs jump in and start chopping randomly without measuring ingredients, running out of salt at minute 55.
- Master chefs use a standardized mise en place framework (**RADIO**): clarify requirements in 5 minutes, design the data structure in 5 minutes, build the core functional loop in 30 minutes, and polish edge cases and seasoning in the final 15 minutes.

---

## 4. Key Concepts: The RADIO System Design Framework

1. **Requirements Exploration (5 mins):** Scope core features, non-functional requirements (offline, latency, mobile), and boundary limits.
2. **Architecture & Component Diagram (10 mins):** Draw the component tree, designate state owners, and define data flow (props vs context).
3. **Data Model & Schema (5 mins):** Define state schemas, API payload structures, and cache keys.
4. **Interface & Interaction Contract (10 mins):** Plan loading, empty, and error states, keyboard shortcuts, and accessibility.
5. **Optimization & Performance (10 mins):** Plan virtualization, debouncing, memoization, and bundle size control.

---

## 5. The 14 Standard Machine-Coding Problems & Architectural Blueprints

### Problem 1: Accordion (Single & Multi-Open)
- **Key State:** \`openIndexes: Set<number>\` or \`activeId: string | null\`.
- **Core Edge Case:** Toggling the currently open item closes it.
- **Accessibility:** \`aria-expanded={isOpen}\`, \`aria-controls={panelId}\`.

### Problem 2: Tabs Component
- **Key State:** \`activeTabId: string\`.
- **Core Feature:** Keyboard arrow navigation (\`ArrowLeft\`, \`ArrowRight\`) across tab headers.

### Problem 3: Accessible Modal Dialog
- **Key State:** \`isOpen: boolean\`.
- **Core Requirements:**
  1. Render via **\`ReactDOM.createPortal\`** to \`document.body\`.
  2. Close on ESC key press.
  3. Close on backdrop overlay click.
  4. Trap focus inside modal while open.

### Problem 4: Debounced Autocomplete / Search
- **Key State:** \`query: string\`, \`suggestions: string[]\`, \`highlightedIndex: number\`.
- **Core Requirements:**
  1. Debounce input by 300ms using \`useDebounce\`.
  2. Cancel pending network requests via \`AbortController\`.
  3. Support \`ArrowUp\` and \`ArrowDown\` keyboard selection and \`Enter\` to submit.

### Problem 5: Infinite Scroll Feed
- **Key Architecture:** Use **\`IntersectionObserver\`** on a sentinel \`<div>\` placed at the bottom of the list.
- **Core Edge Case:** Preventing duplicate fetch calls while a request is in flight (\`isFetching\` guard).

### Problem 6: Pagination Component
- **Key Logic:** Windowing formula to display \`1, 2, ..., 7, 8, 9, ..., 20\` with boundary clamps.

### Problem 7: Interactive Star Rating
- **Key State:** \`rating: number\`, \`hoverRating: number\`.
- **Core Mechanics:** Displays \`hoverRating || rating\` to give instant feedback on mouse hover.

### Problem 8: Animated Progress Bar
- **Key Accessibility:** \`role="progressbar"\`, \`aria-valuenow={progress}\`, \`aria-valuemin={0}\`, \`aria-valuemax={100}\`.

### Problem 9: Countdown Timer / Stopwatch
- **Key Architecture:** Use \`requestAnimationFrame\` or \`setInterval\` with timestamp difference (\`Date.now() - startTime\`) to prevent timer drift.

### Problem 10: Tic-Tac-Toe Game
- **Key Architecture:** Array of 9 cells (\`Array(9).fill(null)\`), pure winning lines checker, history array for "Time Travel" undo.

### Problem 11: Multi-Step Form with Schema Validation
- **Key State:** \`currentStep: number\`, \`formData: object\`, \`errors: object\`. Validate step before incrementing.

### Problem 12: Nested Comments / Threaded Discussions
- **Key Architecture:** Recursive component rendering (\`<CommentItem comment={child} />\`) with immutable tree updates.

### Problem 13: File Explorer Tree View
- **Key Architecture:** Recursive tree component with expand/collapse folder state and add file/folder callbacks.

### Problem 14: Shopping Cart with Optimistic Updates
- **Key Architecture:** Immutably incrementing item quantities with subtotal, tax, and discount coupon calculations.

---

## 6. Minimal, Runnable Code Examples: Production Star Rating Component

\`\`\`jsx
import React, { useState } from 'react';

export function StarRating({ totalStars = 5, onRate }) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);

  const handleClick = (value) => {
    setRating(value);
    onRate?.(value);
  };

  return (
    <div className="flex items-center gap-1 p-4 bg-slate-900 rounded-xl border border-slate-800 w-fit">
      {Array.from({ length: totalStars }, (_, index) => {
        const starValue = index + 1;
        const isFilled = starValue <= (hoverRating || rating);

        return (
          <button
            key={starValue}
            type="button"
            onClick={() => handleClick(starValue)}
            onMouseEnter={() => setHoverRating(starValue)}
            onMouseLeave={() => setHoverRating(0)}
            className="text-2xl transition-transform hover:scale-125 focus:outline-none"
            aria-label={\`Rate \${starValue} of \${totalStars} stars\`}
          >
            <span className={isFilled ? 'text-amber-400' : 'text-slate-600'}>
              ★
            </span>
          </button>
        );
      })}
      <span className="ml-3 text-xs text-slate-400 font-mono">
        Rating: {rating}/{totalStars}
      </span>
    </div>
  );
}
\`\`\`

---

## 7. Common Mistakes in Machine-Coding Interviews
1. **Diving into code without clarifying requirements:** Always spend the first 3 minutes confirming requirements (e.g. *"Should the accordion allow multiple sections open simultaneously?"*).
2. **Neglecting Edge Cases:** Empty data lists, network failure, very long strings causing overflow, and rapid clicking.
3. **Hardcoding magic numbers:** Always define props with sensible defaults (\`totalStars = 5\`, \`delayMs = 300\`).

---

## 8. Top Interview Questions & Model Answers

**Q1: How do you prevent layout shifts (CLS) when rendering dynamic image feeds?**  
**Level:** Advanced  
**Model Answer:** Set explicit \`aspect-ratio\` or \`width\` and \`height\` attributes on image containers so the browser allocates the required space in the layout tree before the image downloads. Combine this with skeleton placeholders matching the exact card dimensions to ensure zero Cumulative Layout Shift (CLS).

**Q2: How do you build a focus trap for an accessible Modal dialog?**  
**Level:** Advanced  
**Model Answer:** Query all focusable elements (\`button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])\`) inside the modal. In a \`keydown\` listener, if \`e.key === 'Tab'\`, check if the active element is the last focusable element; if so, prevent default and focus the first element. If \`Shift + Tab\` is pressed on the first element, wrap focus to the last element.

---

## 9. Quick Recap
- Follow the RADIO framework to structure system design answers.
- Master the 14 standard machine coding components.
- Always include accessibility attributes (\`aria-*\`) and edge case handling.

---

## 10. Navigation
- **Previous Topic:** [TypeScript & Testing with RTL](/learn/react/typescript-and-testing-with-react-testing-library)
- **First Track Topic:** [Master React Roadmap Overview](/learn/react/the-complete-10-phase-react-developer-roadmap-react-18-and-19)`
          }
        ]
      }
    ]
  }
];

module.exports = phasesPreview;
