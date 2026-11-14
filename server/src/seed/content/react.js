// React content tree for HttpTechNex.
// Covers Phase 0 (JavaScript Prerequisites) and Phase 1 (React Fundamentals) in complete depth,
// with overview placeholders for Phases 2-9 for the full roadmap.

const react = {
  subject: {
    name: 'React',
    description: 'Master React 18 and 19 from JavaScript prerequisites to concurrent features, modern hooks, ecosystem architecture, and interview machine-coding mastery.',
    icon: 'globe',
    color: '#61DAFB',
    order: 4,
    hasRoadmap: true,
    hasCheatsheet: true,
  },
  topics: [
    // ══════════════════════════════════════════════════════════════════════════
    // ROADMAP OVERVIEW
    // ══════════════════════════════════════════════════════════════════════════
    {
      name: 'React Developer Roadmap Overview',
      description: 'The master blueprint: 10 structured phases, estimated hours, checkpoints, and career competencies.',
      order: 1,
      difficulty: 'beginner',
      estimatedMinutes: 20,
      tracks: [
        {
          name: 'Deep Analysis',
          chapters: [
            {
              title: 'The Complete 10-Phase React Learning Path',
              isFreePreview: true,
              estimatedMinutes: 20,
              content: `# The Complete 10-Phase React Developer Roadmap (React 18 & 19)

> **Level:** Beginner to Advanced | **Estimated Total Time:** ~120 Hours | **Target:** Production Ready & Interview Prepared

Welcome to the **HttpTechNex React Track**. This curriculum is engineered to take you from core JavaScript fundamentals to senior-level React mental models, concurrent rendering features, and interview machine-coding rounds.

---

### The 10 Phases of the Roadmap

| Phase | Focus Area | Goal | Estimated Hours | Milestone Project |
| :--- | :--- | :--- | :---: | :--- |
| **Phase 0** | **JavaScript You Must Know First** | Master ES6+, immutability, closures, async/await, and event loops before touching JSX. | 12 hrs | Async Data Filter & Dashboard |
| **Phase 1** | **React Fundamentals** | Understand components, JSX, props, state, keys, events, controlled forms, and styling. | 14 hrs | Stateful Todo & Task Manager |
| **Phase 2** | **Hooks in Depth** | Master all standard hooks, custom hooks, and new React 19 hooks (\`use\`, \`useActionState\`, \`useOptimistic\`). | 16 hrs | Debounced Search & Theme Switcher |
| **Phase 3** | **Routing & Navigation** | Client-side routing with React Router v6/v7, nested layouts, protected routes, and loaders. | 10 hrs | Multi-Page Engineering Blog |
| **Phase 4** | **Data Fetching & Server State** | TanStack Query, Axios interceptors, cache invalidation, and secure JWT auth flows. | 14 hrs | Full-Stack MERN CRUD Application |
| **Phase 5** | **Global State Management** | When to use Context, Redux Toolkit, or Zustand. Server state vs client state boundaries. | 12 hrs | E-Commerce Cart & Wishlist System |
| **Phase 6** | **Performance & Rendering** | Re-render mechanics, \`React.memo\`, profiler tools, code-splitting, and list virtualization. | 12 hrs | 10,000-Item Virtualized Table |
| **Phase 7** | **Advanced Architecture & Patterns**| Compound components, render props, error boundaries, hydration, and SSR/SSG concepts. | 12 hrs | Headless UI Component Library |
| **Phase 8** | **TypeScript, Testing & Tooling** | Strictly typed props/hooks, React Testing Library, Vitest, and ESLint configs. | 10 hrs | Production Test Suite with RTL |
| **Phase 9** | **Interview Preparation Hub** | 100+ questions, machine coding rounds, output prediction, and front-end system design. | 18 hrs | 14 Machine-Coding Implementations |

---

### Real-Life Analogy: Learning React vs Building a Skyscraper
Learning React without understanding modern JavaScript is like building a skyscraper on loose sand. The concrete foundation is **JavaScript (ES6+, closures, array pipelines)**. The steel scaffolding is **React Fundamentals (JSX, components, state)**. The internal electrical and plumbing systems are **Hooks & Routing**. Once that foundation is solid, your building easily withstands any interview or production scale requirements.

---

### Phase 0 & Phase 1 Highlights
- In **Phase 0**, you cement every JavaScript pattern that React heavily relies on daily (\`map\`, \`filter\`, \`reduce\`, object immutability, closures, and Promises).
- In **Phase 1**, you build components using modern functional patterns, understand the Virtual DOM without mystical buzzwords, and construct a production-ready Todo application.`,
              codeSnippets: [
                {
                  language: 'jsx',
                  caption: 'Modern React 19 functional component entrypoint',
                  code: `import React, { useState } from 'react';

export default function WelcomeTrack() {
  const [enrolled, setEnrolled] = useState(false);

  return (
    <div className="p-6 bg-slate-900 text-white rounded-xl">
      <h2 className="text-xl font-bold text-cyan-400">Welcome to React on HttpTechNex</h2>
      <p className="mt-2 text-slate-300">Phase 0 and Phase 1 are active. Ready to begin?</p>
      <button 
        onClick={() => setEnrolled(true)}
        className="mt-4 px-4 py-2 bg-cyan-500 text-slate-950 font-bold rounded-lg hover:bg-cyan-400 transition"
      >
        {enrolled ? "Enrolled! Let's Code" : 'Start Learning'}
      </button>
    </div>
  );
}`
                }
              ],
              externalLinks: [
                { label: 'React Official Documentation', url: 'https://react.dev', source: 'other' }
              ]
            }
          ]
        }
      ]
    },

    // ══════════════════════════════════════════════════════════════════════════
    // PHASE 0: JAVASCRIPT YOU MUST KNOW FIRST
    // ══════════════════════════════════════════════════════════════════════════
    {
      name: 'Phase 0: JavaScript You Must Know First',
      description: 'Master ES6+, immutability, array methods, closures, this, promises, and the event loop.',
      order: 2,
      difficulty: 'beginner',
      estimatedMinutes: 75,
      tracks: [
        {
          name: 'Deep Analysis',
          chapters: [
            // Chapter 1: ES6+ Essentials
            {
              title: 'ES6+ Essentials for React Developers',
              isFreePreview: true,
              estimatedMinutes: 15,
              content: `# ES6+ Essentials for React Developers

> **Level:** Beginner | **Estimated Reading Time:** 15 mins | **Prerequisites:** Basic JavaScript variables

### Why It Matters
90% of React syntax is modern JavaScript. If you do not understand destructuring, arrow functions, and spread syntax, React code looks like magic. In technical interviews, interviewers check your ES6+ fluency before even asking React questions.

### Plain English Explanation & Real-Life Analogy
Think of **destructuring** like receiving a gift basket containing fruit, chocolate, and tea. Instead of carrying the entire heavy basket into every room, you unpack just the chocolate and tea into your pocket. Destructuring extracts only the properties you need from an object or array directly into distinct variables.

### Key Concepts

| Syntax | What It Does | Why React Relies On It |
| :--- | :--- | :--- |
| **\`const\` / \`let\`** | Block-scoped variable declarations | Prevents accidental variable reassignments in renders. |
| **Arrow Functions** | Concise function syntax with lexical \`this\` | Standard way to write components and event handlers. |
| **Template Literals** | String interpolation via backticks (\`\${val}\`) | Dynamically constructs CSS classes and strings. |
| **Destructuring** | Unpacks arrays and objects into variables | Cleanly reads component \`props\` and hook values: \`const [val, setVal] = useState()\`. |
| **Spread / Rest (\`...\`)** | Expands or collects elements | Clones objects/arrays immutably when updating state. |
| **Default Parameters** | Provides fallback values for arguments | Used for optional component props. |
| **ES Modules (\`import\`/\`export\`)** | Modular code organization | Splits components into separate clean files. |

### Runnable Code Examples

\`\`\`javascript
// 1. Object and Array Destructuring
const user = { id: 101, name: 'Tanish', role: 'Engineer', city: 'Bengaluru' };
const { name, role, ...otherDetails } = user;
console.log(name); // "Tanish"
console.log(otherDetails); // { id: 101, city: "Bengaluru" }

// Array destructuring - foundational to React hooks!
const coordinates = [12.9716, 77.5946];
const [latitude, longitude] = coordinates;
console.log(\`Lat: \${latitude}, Long: \${longitude}\`);

// 2. Spread Syntax for State Immutability
const prevSettings = { theme: 'dark', notifications: true };
const newSettings = { ...prevSettings, theme: 'midnight-blue' };
console.log(newSettings); 
// { theme: "midnight-blue", notifications: true } - original untouched!
\`\`\`

### Common Mistakes & Gotchas
1. **Mutating with Object spread shallowly:** The spread operator (\`...\`) only creates a **shallow copy**. If an object contains nested objects or arrays, the nested references are still shared!
2. **Confusing \`const\` with immutability:** \`const\` prevents re-assigning the variable name, but you can still mutate properties inside a \`const\` object. Always create new object references for React state updates.

### Interview Questions & Model Answers

#### 1. Why are arrow functions preferred over traditional function declarations in React components?
**Level:** Beginner  
**Model Answer:** Arrow functions have a cleaner, more concise syntax and automatically bind \`this\` lexically to their surrounding scope. In functional components and inline event handlers, this eliminates bugs where \`this\` is undefined.  
*Follow-up question:* When might an inline arrow function in JSX cause unnecessary child re-renders?

#### 2. What is the difference between shallow copy and deep copy, and which does spread syntax produce?
**Level:** Intermediate  
**Model Answer:** A shallow copy duplicates top-level properties; any nested objects or arrays still point to their original memory references. A deep copy recursively duplicates all levels of hierarchy. Spread syntax (\`{ ...obj }\`) creates only a shallow copy.  
*Follow-up question:* How do you safely deep clone an object in modern JavaScript without external libraries? (\`structuredClone(obj)\`).

#### 3. How does array destructuring enable the React \`useState\` naming convention?
**Level:** Beginner  
**Model Answer:** Because array destructuring assigns names based on **positional order** rather than fixed property keys, developers can name their state variable and setter function whatever they want (e.g. \`[count, setCount]\` vs \`[isOpen, setIsOpen]\`) without collisions.

### Practice Tasks
1. Write a function that takes a person object with nested address details and updates the \`city\` property immutably using the spread operator.
2. Given an array of student marks, use array destructuring with rest syntax to pull out the highest mark into \`topScore\` and all remaining marks into an array called \`others\`.

### Quick Recap
- Always use \`const\` by default; use \`let\` only when reassignment is mandatory.
- Spread syntax (\`...\`) is essential for immutable state updates.
- Destructuring simplifies props and hook consumption.`,
              codeSnippets: [
                {
                  language: 'javascript',
                  caption: 'ES6+ destructuring and immutability demonstration',
                  code: `// Practical demonstration of immutable state updating
function updateProfile(currentProfile, newBio) {
  return {
    ...currentProfile,
    bio: newBio,
    lastUpdated: new Date().toISOString()
  };
}

const profile = { username: 'alex', bio: 'Junior Dev' };
const updated = updateProfile(profile, 'Frontend Engineer');
console.log(updated.bio); // "Frontend Engineer"
console.log(profile.bio); // "Junior Dev" (Unchanged!)`
                }
              ],
              externalLinks: [
                { label: 'MDN: Destructuring Assignment', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring_assignment', source: 'other' }
              ]
            },

            // Chapter 2: Array Methods
            {
              title: 'Array Methods for UI Rendering: map, filter, reduce',
              isFreePreview: true,
              estimatedMinutes: 15,
              content: `# Array Methods for UI Rendering: map, filter, reduce, find, some, every

> **Level:** Beginner | **Estimated Reading Time:** 15 mins | **Prerequisites:** ES6+ basics

### Why It Matters
In React, you almost never use \`for\` loops in JSX. Instead, you transform data arrays into lists of UI components using functional array methods. \`map\` renders lists, \`filter\` handles search and categories, and \`reduce\` aggregates numbers.

### Plain English Explanation & Real-Life Analogy
Imagine a factory conveyor belt of raw t-shirts:
- **\`map()\`**: Stencils a logo onto every single shirt. You get the exact same number of shirts back, but each one is transformed.
- **\`filter()\`**: An inspector throws out any shirt that has a tear. You get fewer shirts back, only those that pass the test.
- **\`reduce()\`**: The accountant counts all the shirts and produces a single summary receipt at the end of the day.

### Key Concepts

| Method | Returns | Mutates Original? | Common React Use Case |
| :--- | :--- | :---: | :--- |
| **\`map()\`** | New array of transformed items | **No** | Rendering an array of data into JSX elements. |
| **\`filter()\`** | New array of matching items | **No** | Search bars, category filtering, deleting an item by ID. |
| **\`reduce()\`** | Single accumulated value | **No** | Calculating shopping cart total price, grouping items. |
| **\`find()\`** | First matching item (or \`undefined\`) | **No** | Finding a selected item by its ID. |
| **\`some()\`** | \`true\` if at least one matches | **No** | Checking if any cart items are out of stock. |
| **\`every()\`** | \`true\` if all items match | **No** | Validating that all required form fields are filled. |

### Runnable Code Examples

\`\`\`javascript
const products = [
  { id: 1, name: 'Mechanical Keyboard', price: 90, inStock: true },
  { id: 2, name: 'Wireless Mouse', price: 40, inStock: false },
  { id: 3, name: 'USB-C Monitor', price: 320, inStock: true },
];

// 1. filter() to get only in-stock items
const availableProducts = products.filter(item => item.inStock);

// 2. map() to format titles for UI display
const productLabels = availableProducts.map(item => \`\${item.name} - $\${item.price}\`);
console.log(productLabels);
// Output: ["Mechanical Keyboard - $90", "USB-C Monitor - $320"]

// 3. reduce() to calculate total cart value
const totalPrice = availableProducts.reduce((sum, item) => sum + item.price, 0);
console.log(\`Total: $\${totalPrice}\`); // "Total: $410"

// 4. Deleting an item immutably by ID (standard React pattern)
const idToDelete = 2;
const remainingProducts = products.filter(item => item.id !== idToDelete);
\`\`\`

### Common Mistakes & Gotchas
1. **Forgetting to \`return\` inside \`map()\`:** If you use curly braces \`items.map(item => { item.name })\` without the \`return\` keyword, you end up with an array of \`undefined\`!
2. **Mutating inside \`filter\` or \`map\`:** Calling \`item.price += 10\` inside a \`map\` callback directly mutates the original object. Always return a newly created object using spread: \`return { ...item, price: item.price + 10 }\`.

### Interview Questions & Model Answers

#### 1. Why does React require pure functions inside array \`map()\`?
**Level:** Intermediate  
**Model Answer:** React requires rendering to be predictable and side-effect free. If array transformations mutate external state or variables during \`map()\`, concurrent renders and React Strict Mode double-invocations can cause unexpected bugs, stale state, and rendering race conditions.

#### 2. How do you delete an item from an array in React state without mutating it?
**Level:** Beginner  
**Model Answer:** By using \`array.filter()\`:
\`setItems(prevItems => prevItems.filter(item => item.id !== targetId))\`.
Because \`filter()\` creates a brand new array leaving the original array intact, React detects the reference change and schedules a re-render.

### Practice Tasks
1. Given an array of products, write a pipeline that filters out out-of-stock items and calculates the total price with an 18% tax applied.
2. Use \`find\` to locate a user by email, and \`some\` to verify if any user has an admin role.`,
              codeSnippets: [
                {
                  language: 'javascript',
                  caption: 'Array transformation pipeline example',
                  code: `const techBooks = [
  { id: 'b1', title: 'Eloquent JavaScript', rating: 4.8 },
  { id: 'b2', title: 'React Design Patterns', rating: 4.9 },
  { id: 'b3', title: 'Legacy Code', rating: 3.2 }
];

// Pipeline: Filter top-rated books and return formatted strings
const recommendations = techBooks
  .filter(book => book.rating >= 4.5)
  .map(book => \`Recommended: "\${book.title}" (\${book.rating}/5)\`);

console.log(recommendations);`
                }
              ],
              externalLinks: [
                { label: 'MDN: Array.prototype.map', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map', source: 'other' }
              ]
            },

            // Chapter 3: Objects, Closures & Async/Await
            {
              title: 'Closures, Event Loop & Async JavaScript',
              isFreePreview: true,
              estimatedMinutes: 20,
              content: `# Closures, Event Loop, Promises & Async/Await

> **Level:** Intermediate | **Estimated Reading Time:** 20 mins | **Prerequisites:** JavaScript functions

### Why It Matters
Hooks like \`useState\` and \`useEffect\` are powered entirely by JavaScript **closures**. When you experience "stale state" in React, it is almost always a closure misconception. Furthermore, fetching API data in React relies directly on Promises and async/await.

### Plain English Explanation & Real-Life Analogy
- **A Closure** is like a student who graduates from school and moves away, but keeps a small backpack containing their hometown memories. Even though the school (the outer function) has closed, the student (the inner function) still carries and accesses the backpack (variables from the outer scope).
- **The Event Loop** is like a restaurant kitchen. The chef (JavaScript's single thread) prepares orders continuously. If an order needs 20 minutes in the oven (an API call or timer), the chef puts it in the oven and keeps chopping vegetables. When the oven bell rings (microtask/macrotask), the chef plates the dish only when the cutting board is free.

### Key Concepts

| Concept | Explanation | Direct React Relevance |
| :--- | :--- | :--- |
| **Closure** | Inner function retains access to outer variables even after outer function returns. | How \`useState\` remembers your state across multiple renders. |
| **Call Stack** | Single-threaded synchronous execution queue. | React rendering runs on this stack. |
| **Microtask Queue** | High-priority queue for Promises and \`queueMicrotask\`. | Runs before the browser paints. |
| **Macrotask Queue** | Queue for \`setTimeout\`, \`setInterval\`, UI events. | Asynchronous timers and user interactions. |
| **Promises / Async Await** | Elegant handling of asynchronous operations. | Standard method for data fetching inside \`useEffect\` or actions. |

### Runnable Code Examples

\`\`\`javascript
// 1. Understanding Closures
function makeCounter() {
  let count = 0; // State in closure
  return {
    increment: () => ++count,
    getValue: () => count,
  };
}

const counter = makeCounter();
console.log(counter.increment()); // 1
console.log(counter.increment()); // 2
console.log(counter.getValue());  // 2 - count is protected inside the closure!

// 2. Clean Async/Await with Error Handling
async function fetchUserStories(userId) {
  try {
    const response = await fetch(\`https://api.example.com/users/\${userId}/stories\`);
    if (!response.ok) {
      throw new Error(\`HTTP Error: \${response.status}\`);
    }
    const data = await response.json();
    return { success: true, stories: data };
  } catch (error) {
    return { success: false, message: error.message };
  }
}
\`\`\`

### Common Mistakes & Gotchas
1. **The Stale Closure Bug in React:** If you use a variable from state inside a \`setInterval\` or callback without including it in dependencies or using functional updates, the closure captures the old value from when it was created and never sees the updated state!
2. **Forgetting that async functions always return a Promise:** An \`async\` function *always* returns a Promise, even if you return a primitive string or number.

### Interview Questions & Model Answers

#### 1. What is a closure in JavaScript, and where is it used in React?
**Level:** Intermediate  
**Model Answer:** A closure is the combination of a function bundled together with references to its surrounding lexical state. In React, closures are fundamental: every custom hook and built-in hook (such as \`useState\` and \`useEffect\`) relies on closures to retain values between render cycles.

#### 2. What is the difference between the Microtask Queue and the Macrotask Queue?
**Level:** Advanced  
**Model Answer:** Both hold callbacks waiting for the call stack to clear, but microtasks (such as Promise \`.then\` handlers and \`queueMicrotask\`) have higher priority and are executed immediately after the current operation finishes and before the browser renders. Macrotasks (like \`setTimeout\` and \`setInterval\`) are executed one per event loop cycle after all microtasks have drained.

### Checkpoint Quiz (Phase 0)
1. *What does the spread operator do when applied to an object?* (Creates a shallow copy of its enumerable own properties).
2. *Which array method should you use to render a list in JSX?* (\`map\`).
3. *What does \`[].filter()\` return if no items pass the condition?* (An empty array \`[]\`).
4. *What happens to unhandled Promise rejections?* (They trigger an unhandledrejection event and can crash Node.js or log console errors in browsers).`,
              codeSnippets: [
                {
                  language: 'javascript',
                  caption: 'Demonstration of closure retaining state',
                  code: `function createMultiplier(multiplier) {
  // 'multiplier' is enclosed in lexical scope
  return function(value) {
    return value * multiplier;
  };
}

const double = createMultiplier(2);
const triple = createMultiplier(3);

console.log(double(15)); // 30
console.log(triple(15)); // 45`
                }
              ],
              externalLinks: [
                { label: 'MDN: Closures', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures', source: 'other' }
              ]
            }
          ]
        }
      ]
    },

    // ══════════════════════════════════════════════════════════════════════════
    // PHASE 1: REACT FUNDAMENTALS
    // ══════════════════════════════════════════════════════════════════════════
    {
      name: 'Phase 1: React Fundamentals',
      description: 'Components, JSX, Props, State, Keys, Events, Controlled Forms, and Architecture.',
      order: 3,
      difficulty: 'beginner',
      estimatedMinutes: 90,
      tracks: [
        {
          name: 'Deep Analysis',
          chapters: [
            // Chapter 1: What React Is, SPA vs MPA & Virtual DOM
            {
              title: 'What React Is, SPA vs MPA, and the Virtual DOM',
              isFreePreview: true,
              estimatedMinutes: 18,
              content: `# What React Is, SPA vs MPA, and the Virtual DOM

> **Level:** Beginner | **Estimated Reading Time:** 18 mins | **Prerequisites:** HTML, CSS, JavaScript basics

### Why It Matters
Interviewers constantly open frontend rounds with: *"What problem does React solve?"* or *"Explain reconciliation and the Virtual DOM."* Memorizing buzzwords will get you rejected. You must understand why traditional DOM manipulation is slow and how React computes the minimal set of browser updates.

### Plain English Explanation & Real-Life Analogy
- **Traditional MPA (Multi-Page Application):** Imagine ordering clothes by mail. Every time you ask for a different color shirt, the catalog company tears down your house, ships you a completely new house, and installs the new shirt in the closet. That is what a full-page reload feels like.
- **SPA (Single-Page Application):** A seamstress stands in your room. When you want a blue shirt instead of white, she simply unbuttons the white shirt and puts on the blue one. The house (HTML shell) never reloads.
- **The Virtual DOM:** Before touching your actual walls, the architect sketches the change on a cheap paper blueprint (in-memory JavaScript tree). Once the optimal changes are drafted (diffing algorithm), only the exact nail that moved is hammered into the real wall.

### Key Concepts

| Term | Technical Meaning | Practical Benefit |
| :--- | :--- | :--- |
| **Declarative UI** | You declare *what* the UI should look like for a given state; React figures out *how* to update the DOM. | No manual \`document.getElementById\` or fragile DOM mutation code. |
| **Component-Based** | Self-contained, reusable blocks of markup, styling, and behavior. | High reusability, testability, and isolated bugs. |
| **Virtual DOM (VDOM)** | Lightweight JavaScript representation of the actual DOM in memory. | Avoids expensive direct layout recalculations and browser repaints. |
| **Reconciliation** | The algorithm React uses to diff one Virtual DOM tree against another. | Computes the shortest path of DOM updates. |
| **React Fiber** | React's core reconciliation engine introduced in React 16. | Enables incremental rendering, pausing, and prioritized concurrent updates in React 18 & 19. |

### Runnable Code Examples

\`\`\`jsx
// Declarative React Component:
// We just describe the state (isOnline), React updates the DOM seamlessly!
import React, { useState } from 'react';

export function UserStatusBadge({ username }) {
  const [isOnline, setIsOnline] = useState(true);

  return (
    <div className="flex items-center gap-3 p-4 rounded-xl bg-slate-900 border border-slate-800">
      <span className={\`w-3 h-3 rounded-full \${isOnline ? 'bg-emerald-500' : 'bg-rose-500'}\`} />
      <span className="font-medium text-white">{username}</span>
      <button
        onClick={() => setIsOnline(!isOnline)}
        className="ml-auto text-xs px-3 py-1 rounded bg-slate-800 text-slate-300 hover:text-white"
      >
        Toggle Status
      </button>
    </div>
  );
}
\`\`\`

### Common Mistakes & Gotchas
1. **Believing the Virtual DOM is faster than direct optimized native DOM manipulation:** Hand-tuned, artisanal native DOM operations can theoretically be faster. React's Virtual DOM is designed for **developer ergonomics, maintainability, and consistent, predictably fast performance** at scale without manual DOM micromanagement.
2. **Confusing browser DOM with React elements:** A React element (\`<h1 />\`) is just a plain JavaScript object (\`{ type: 'h1', props: {} }\`), not an actual HTML element on your screen.

### Interview Questions & Model Answers

#### 1. What is the difference between an SPA (Single Page Application) and an MPA (Multi Page Application)?
**Level:** Beginner  
**Model Answer:** In an MPA, every page transition requires requesting a complete new HTML document from the server, causing browser refreshes. In an SPA, a single HTML shell is loaded once; client-side JavaScript intercepts navigation and dynamically re-renders parts of the view without reloading the page.  
*Follow-up question:* What is one downside of traditional SPAs, and how do modern frameworks address it? (Initial bundle size and SEO; addressed via Server-Side Rendering / Next.js).

#### 2. Explain how the Virtual DOM and Reconciliation work in React.
**Level:** Intermediate  
**Model Answer:** When a component's state changes, React builds a new Virtual DOM tree representing the updated UI in memory. It then compares this new tree with the previous Virtual DOM snapshot using a heuristic $O(n)$ diffing algorithm. It identifies precisely what changed and batches only those specific changes to the real browser DOM, minimizing expensive layout reflows and repaints.`,
              codeSnippets: [
                {
                  language: 'jsx',
                  caption: 'Declarative component state representation',
                  code: `// React Element as a Plain Object
// What JSX compiles to under the hood:
const element = {
  type: 'h1',
  props: {
    className: 'title',
    children: 'Hello HttpTechNex'
  }
};`
                }
              ],
              externalLinks: [
                { label: 'React Docs: Describing the UI', url: 'https://react.dev/learn/describing-the-ui', source: 'other' }
              ]
            },

            // Chapter 2: JSX, Components, Props & Children
            {
              title: 'JSX Syntax, Components, Props and Children',
              isFreePreview: true,
              estimatedMinutes: 20,
              content: `# JSX Syntax Rules, Functional Components, Props and Children

> **Level:** Beginner | **Estimated Reading Time:** 20 mins | **Prerequisites:** React concepts

### Why It Matters
JSX is the language of React components. Understanding how JSX compiles to JavaScript (\`jsx-runtime\`), how props flow top-down, and how the \`children\` prop enables composition is essential for building scalable component hierarchies.

### Plain English Explanation & Real-Life Analogy
- **Components** are like LEGO bricks. A single blue 2x4 brick can be reused to build a castle, a car, or a rocket ship.
- **Props (Properties)** are the custom stickers or paint you give to that LEGO brick. One brick can be labeled "Submit" while an identical brick is labeled "Cancel".
- **The \`children\` prop** is like an open picture frame. The frame provides the border, glass, and hanging bracket, but you can place any picture or nested widget inside it.

### Key Concepts

| Rule / Feature | Explanation | Correct Syntax |
| :--- | :--- | :--- |
| **Single Root Element** | JSX must return a single top-level tag (or Fragment). | \`<> <Header /> <Main /> </>\` |
| **All Tags Must Close** | Self-closing tags must end with a forward slash. | \`<img src="..." alt="" />\`, \`<br />\` |
| **camelCase Attributes** | HTML attributes use camelCase in JSX. | \`className\`, \`htmlFor\`, \`onClick\`, \`tabIndex\` |
| **JavaScript Expressions** | Any valid JS expression can be embedded inside single curly braces \`{}\`. | \`<h1>Hello, {user.name.toUpperCase()}</h1>\` |
| **Props are Read-Only** | A child component must never mutate the props it receives. | One-way data flow from parent to child. |
| **Composition with \`children\`** | Any elements placed between \`<Card>...</Card>\` are passed as \`props.children\`. | Highly flexible component layouts. |

### Runnable Code Examples

\`\`\`jsx
import React from 'react';

// Reusable Card container using composition and the 'children' prop
export function MetricCard({ title, value, trend, children }) {
  return (
    <div className="p-5 rounded-2xl bg-[#161B22] border border-[#2D3342] shadow-md">
      <div className="flex items-center justify-between text-xs text-neutral-400">
        <span className="uppercase font-mono tracking-wider">{title}</span>
        {trend && <span className="text-emerald-400 font-bold font-mono">+{trend}%</span>}
      </div>
      <div className="text-2xl font-bold font-mono text-white mt-2 mb-4">{value}</div>
      {/* Renders any custom elements passed inside the component */}
      {children}
    </div>
  );
}

// Consuming the component:
export function DashboardMetrics() {
  return (
    <MetricCard title="Active Learners" value="1,420" trend={12}>
      <p className="text-xs text-neutral-400">Daily active students across DSA and React tracks.</p>
    </MetricCard>
  );
}
\`\`\`

### Common Mistakes & Gotchas
1. **Returning multiple adjacent tags without a Fragment:**
   \`return <h1>Title</h1><p>Text</p>;\` // ❌ Syntax error!
   Wrap with fragments: \`return <><h1>Title</h1><p>Text</p></>;\` // ✅ Clean & adds no extra DOM node!
2. **Directly mutating props inside a child:**
   \`props.count = 10;\` // ❌ React props are immutable! Mutating causes silent bugs.

### Interview Questions & Model Answers

#### 1. What does JSX compile to in modern React?
**Level:** Beginner  
**Model Answer:** JSX compiles into function calls. In modern React (React 17+ and React 18/19), the JSX transform automatically converts \`<div className="box">Text</div>\` into \`_jsx('div', { className: 'box', children: 'Text' })\` from \`react/jsx-runtime\` without needing to import \`React\` manually in every file.

#### 2. What is the difference between props and state?
**Level:** Beginner  
**Model Answer:** **Props** are read-only inputs passed from a parent component down to a child (external configuration). **State** is private, mutable data managed internally within a component that can change over time in response to user events, triggering re-renders.`,
              codeSnippets: [
                {
                  language: 'jsx',
                  caption: 'Fragment syntax avoiding extra wrapper div nodes',
                  code: `function Layout() {
  return (
    <React.Fragment>
      <header>Navigation</header>
      <main>Content</main>
    </React.Fragment>
  );
}`
                }
              ],
              externalLinks: [
                { label: 'React Docs: Passing Props to a Component', url: 'https://react.dev/learn/passing-props-to-a-component', source: 'other' }
              ]
            },

            // Chapter 3: State, Events, Lists & Keys
            {
              title: 'State with useState, Event Handling, Lists and Keys',
              isFreePreview: true,
              estimatedMinutes: 25,
              content: `# State Basics, SyntheticEvents, Rendering Lists and the Importance of Keys

> **Level:** Beginner | **Estimated Reading Time:** 25 mins | **Prerequisites:** JSX & Props

### Why It Matters
Interactive web applications require tracking user actions and maintaining dynamic lists. \`useState\` is the most frequently used hook in React. Understanding why array \`index\` should not be used as a key is one of the top five interview questions for junior and mid-level developers.

### Plain English Explanation & Real-Life Analogy
- **React State** is like a scoreboard in a cricket or football stadium. When a team scores a goal, the referee updates the score (calls \`setScore\`). The giant digital screen immediately updates for thousands of fans in the stadium (re-renders the component).
- **Keys in Lists** are like luggage tags at an airport baggage carousel. If three black suitcases look identical, the baggage handler uses the unique barcode tag on each suitcase to know whose suitcase was added, moved, or lost. If you just number them by their position on the carousel (index), removing suitcase #1 causes all remaining suitcases to get re-labeled incorrectly!

### Key Concepts

| Concept | Golden Rule | Why It Matters |
| :--- | :--- | :--- |
| **\`useState()\`** | \`const [state, setState] = useState(initialVal);\` | Manages reactive state that triggers component re-renders. |
| **Functional State Updates** | \`setCount(prev => prev + 1);\` | Guarantees you are updating the latest state, even during batching. |
| **SyntheticEvents** | Cross-browser wrapper over native browser events. | Provides consistent event properties across Chrome, Safari, Firefox. |
| **List Keys** | Must be unique and stable across re-renders (e.g. database ID). | Tells React's diffing engine which specific DOM node to create, move, or delete. |
| **Controlled Inputs** | Form input whose \`value\` is bound to React state. | Single source of truth for all form values. |

### Runnable Code Examples

\`\`\`jsx
import React, { useState } from 'react';

export function TodoApp() {
  const [todos, setTodos] = useState([
    { id: 't1', text: 'Master JavaScript ES6+', completed: true },
    { id: 't2', text: 'Build React Fundamentals Todo', completed: false }
  ]);
  const [inputText, setInputText] = useState('');

  const handleAddTodo = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const newTodo = {
      id: \`todo-\${Date.now()}\`, // Unique stable identifier!
      text: inputText.trim(),
      completed: false
    };

    setTodos(prev => [newTodo, ...prev]);
    setInputText('');
  };

  const toggleTodo = (id) => {
    setTodos(prev => prev.map(todo => 
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  };

  const deleteTodo = (id) => {
    setTodos(prev => prev.filter(todo => todo.id !== id));
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-[#161B22] border border-[#2D3342] rounded-2xl text-white">
      <h2 className="text-xl font-bold font-display mb-4">React State Todo</h2>
      
      {/* Controlled Input Form */}
      <form onSubmit={handleAddTodo} className="flex gap-2 mb-6">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Add a new skill..."
          className="flex-1 px-4 py-2 bg-[#0E1015] border border-[#2D3342] rounded-xl text-sm focus:outline-none focus:border-cyan-400"
        />
        <button type="submit" className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-xl text-sm">
          Add
        </button>
      </form>

      {/* Rendered List with Stable Keys */}
      <ul className="space-y-2">
        {todos.map(item => (
          <li key={item.id} className="flex items-center justify-between p-3 rounded-xl bg-[#0E1015] border border-white/5">
            <span 
              onClick={() => toggleTodo(item.id)}
              className={\`cursor-pointer text-sm \${item.completed ? 'line-through text-neutral-500' : 'text-neutral-200'}\`}
            >
              {item.text}
            </span>
            <button onClick={() => deleteTodo(item.id)} className="text-xs text-rose-400 hover:text-rose-300">
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
\`\`\`

### Common Mistakes & Gotchas
1. **Using array index as key for dynamic lists:**
   \`items.map((item, index) => <li key={index}>{item.text}</li>)\` // ❌ Dangerous if items are sorted, added, or deleted! Input fields and animations can lose their state.
2. **Mutating state directly without setter function:**
   \`todos.push(newItem);\` // ❌ React will NOT detect the change and will NOT re-render!
   Always use: \`setTodos(prev => [...prev, newItem]);\` // ✅

### Interview Questions & Model Answers

#### 1. Why should you NOT use array index as a \`key\` in React?
**Level:** Intermediate  
**Model Answer:** When items are added, removed, or re-ordered in a list, their indices shift. If React relies on index as key, it associates existing component state and DOM elements with the wrong data item, resulting in subtle rendering bugs, broken form inputs, and ruined animation transitions.

#### 2. What is automatic state batching in React 18 & 19?
**Level:** Advanced  
**Model Answer:** React batches multiple state updates into a single re-render to optimize performance. In React 18 and 19, **automatic batching** applies across all contexts—including promises, \`setTimeout\`, and native event handlers—not just React synthetic event callbacks.

### Mini Project Brief: Stateful Interactive Todo
- **Acceptance Criteria:**
  1. Add, toggle complete, and delete items immutably.
  2. Filter by All, Active, and Completed.
  3. Controlled input with validation preventing empty strings.
  4. Counter displaying remaining active tasks.`,
              codeSnippets: [
                {
                  language: 'jsx',
                  caption: 'Correct functional state update pattern',
                  code: `// Ensuring batch-safe state incrementing
function incrementTwice() {
  setCount(prev => prev + 1);
  setCount(prev => prev + 1);
  // Results in +2 as expected!
}`
                }
              ],
              externalLinks: [
                { label: 'React Docs: Rendering Lists', url: 'https://react.dev/learn/rendering-lists', source: 'other' }
              ]
            }
          ]
        }
      ]
    },

    // ══════════════════════════════════════════════════════════════════════════
    // PHASES 2 - 9 OVERVIEW SUMMARY TOPICS
    // ══════════════════════════════════════════════════════════════════════════
    {
      name: 'Phase 2: Hooks in Depth (Roadmap Preview)',
      description: 'useState, useEffect, useRef, useContext, useReducer, useMemo, useCallback, and React 19 additions.',
      order: 4,
      difficulty: 'intermediate',
      estimatedMinutes: 20,
      tracks: [
        {
          name: 'Deep Analysis',
          chapters: [
            {
              title: 'Hooks Architecture & React 19 Additions Preview',
              isFreePreview: true,
              estimatedMinutes: 20,
              content: `# Phase 2 Preview: Complete Hooks Architecture

> **Upcoming in Batch 2:** Complete deep dives into \`useState\`, \`useEffect\`, \`useRef\`, \`useContext\`, \`useReducer\`, \`useMemo\`, \`useCallback\`, custom hooks, and React 19 additions (\`use\`, \`useActionState\`, \`useOptimistic\`).

### Key Milestones in Phase 2
- Rules of Hooks & Call-Stack Ordering
- The Complete Guide to \`useEffect\` dependencies and cleanup functions
- Avoiding Infinite Re-render Loops
- Memoization Strategies: When to use (and when NOT to use) \`useMemo\` and \`useCallback\`
- React 19 Actions and \`useOptimistic\` for instant UI responses
- Mini-Project: Debounced Search & Persistent Context Theme Switcher`,
              codeSnippets: [],
              externalLinks: []
            }
          ]
        }
      ]
    },
    {
      name: 'Phase 3: Routing & Navigation (Roadmap Preview)',
      description: 'React Router setup, nested routes, dynamic params, protected routes, and 404 handling.',
      order: 5,
      difficulty: 'intermediate',
      estimatedMinutes: 15,
      tracks: [
        {
          name: 'Deep Analysis',
          chapters: [
            {
              title: 'React Router Architecture Preview',
              isFreePreview: true,
              estimatedMinutes: 15,
              content: `# Phase 3 Preview: Client-Side Routing

> **Upcoming in Batch 2:** Routing with React Router v6 & v7.

### Key Milestones in Phase 3
- Single-page navigation mechanics with \`BrowserRouter\` and \`Routes\`
- Nested layouts with \`<Outlet />\`
- Dynamic URL parameters: \`useParams()\` and search parameters: \`useSearchParams()\`
- Protected route wrappers for authentication
- Mini-Project: Multi-Page Engineering Blog with breadcrumbs and tag filters`,
              codeSnippets: [],
              externalLinks: []
            }
          ]
        }
      ]
    },
    {
      name: 'Phases 4 - 9: Enterprise Ecosystem & Interview Hub',
      description: 'Data fetching, State management, Performance, Architecture, Testing, and Machine-Coding Practice.',
      order: 6,
      difficulty: 'advanced',
      estimatedMinutes: 25,
      tracks: [
        {
          name: 'Deep Analysis',
          chapters: [
            {
              title: 'Advanced React & Machine-Coding Interview Hub Overview',
              isFreePreview: true,
              estimatedMinutes: 25,
              content: `# Phases 4 - 9: Enterprise Ecosystem & Machine-Coding Hub

### Upcoming Batches Overview

- **Batch 3 (Phases 4 & 5):** Data Fetching (TanStack Query, Axios, JWT flows) and State Management (Redux Toolkit, Zustand, Context limits).
- **Batch 4 (Phases 6 & 7):** Rendering Mechanics, Virtualization, Profiler, and Advanced Patterns (Compound Components, Error Boundaries, Next.js introduction).
- **Batch 5 (Phases 8 & 9):** TypeScript integration, React Testing Library, and the **Machine-Coding Interview Hub** featuring 14 production solutions:
  1. Accordion
  2. Tabs
  3. Modal Dialog
  4. Debounced Search / Autocomplete
  5. Infinite Scroll
  6. Pagination
  7. Star Rating
  8. Progress Bar
  9. Countdown Timer
  10. Tic-Tac-Toe
  11. Form with Zod Validation
  12. Nested Comments / Discussions
  13. File Explorer Tree
  14. Shopping Cart with Optimistic Updates`,
              codeSnippets: [],
              externalLinks: []
            }
          ]
        }
      ]
    }
  ]
};

module.exports = react;
