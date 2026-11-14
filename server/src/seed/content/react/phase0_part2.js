// Phase 0: Part 2 - Advanced JS, Asynchronous & Checkpoint (Topics 6 - 11)
const phase0_part2 = [
  // ──────────────────────────────────────────────────────────────────────────
  // Topic 6: Closures & Lexical Scope
  // ──────────────────────────────────────────────────────────────────────────
  {
    name: 'JavaScript Prerequisites: Closures & Lexical Scope',
    description: 'Master execution contexts, lexical scope chains, closures, and the mental model powering React Hooks.',
    order: 7,
    difficulty: 'intermediate',
    estimatedMinutes: 30,
    tracks: [
      {
        name: 'Deep Analysis',
        chapters: [
          {
            title: 'Closures, Lexical Scoping and the React Hook Mental Model',
            isFreePreview: true,
            estimatedMinutes: 30,
            content: `# Closures, Lexical Scoping and the React Hook Mental Model

> **Level:** Intermediate | **Estimated Reading Time:** 30 mins | **Prerequisites:** JavaScript Functions & Variables

---

## 1. Title & Prerequisites
Closures are the single most important computer science concept in React. Every functional component, custom hook, and event handler relies on closures. Understanding closures demystifies how \`useState\` persists variables between renders and why "stale closures" cause state bugs in \`useEffect\`.

---

## 2. Why It Matters
Technical interviewers at Tier-1 companies (Google, Meta, Microsoft, Uber) use closures as the ultimate test of JavaScript seniority. Furthermore, diagnosing why a timer or event listener in \`useEffect\` logs an outdated state value is impossible without understanding lexical environment capture.

---

## 3. Explanation in Plain English & Real-Life Analogy
Imagine a secret agent dispatched on a covert mission:
- **The Outer Function (Headquarters):** Headquarters equips the agent with a top-secret briefcase containing spy gear and codes (variables in outer lexical scope).
- **The Closure (The Secret Agent):** Headquarters then closes its doors and shuts down (outer function finishes executing and pops off the call stack). However, the agent is already in the field operating independently. Wherever the agent travels across the world (inner function called elsewhere), the agent **still has access to that briefcase**.
- **A Closure** is simply a function that remembers and accesses variables from its outer enclosing scope, even after that outer function has finished executing.

---

## 4. Key Concepts: The Mechanics of Closures

| Concept | Explanation | Direct React Significance |
| :--- | :--- | :--- |
| **Lexical Scoping** | Scope is determined by the physical placement of variables and blocks in code during write time. | Components can access variables in their parent files and outer functions. |
| **Execution Context** | The environment in which code is evaluated (Call Stack frame). | Created on function invocation and destroyed on return. |
| **Closure** | The combination of a function bundled with references to its surrounding state (**Lexical Environment**). | How \`useState\` and \`useRef\` retain values across renders. |
| **Stale Closure** | When a closure captures an old snapshot of state and never gets updated because dependencies were omitted. | The classic \`useEffect\` / \`setInterval\` bug where count remains stuck at 0. |

### How Closures Power React Hooks
Behind the scenes, React maintains a hidden fiber node with a linked list of hook states. When your component re-runs, \`useState\` returns the value preserved in React's closure index:

\`\`\`javascript
// Simplified conceptual model of React's useState closure
const ReactInternals = (() => {
  let stateMemory = [];
  let cursor = 0;

  function useState(initialVal) {
    const currentCursor = cursor;
    stateMemory[currentCursor] = stateMemory[currentCursor] ?? initialVal;

    const setState = (newVal) => {
      stateMemory[currentCursor] = newVal;
      // In real React, triggers component re-render here!
    };

    cursor++;
    return [stateMemory[currentCursor], setState];
  }

  function resetCursor() {
    cursor = 0;
  }

  return { useState, resetCursor };
})();
\`\`\`

---

## 5. Minimal, Runnable Code Examples

\`\`\`javascript
// Example 1: Classic Closure - Private Counter
function createBankVault(initialBalance) {
  let balance = initialBalance; // Private variable trapped inside closure!

  return {
    deposit(amount) {
      balance += amount;
      return \`Deposited \${amount}. New balance: \${balance}\`;
    },
    withdraw(amount) {
      if (amount > balance) return 'Insufficient funds!';
      balance -= amount;
      return \`Withdrew \${amount}. Remaining: \${balance}\`;
    },
    getBalance() {
      return balance;
    }
  };
}

const myVault = createBankVault(1000);
console.log(myVault.deposit(500)); // New balance: 1500
console.log(myVault.withdraw(200)); // Remaining: 1300
console.log(myVault.balance); // undefined! Cannot access balance directly!

// Example 2: The Stale Closure Bug (Simulating useEffect with setInterval)
function simulateStaleClosure() {
  let count = 0;

  // Closure captures 'count' when it is 0
  const timerCallback = () => {
    console.log(\`Captured count inside closure: \${count}\`);
  };

  setInterval(timerCallback, 1000);

  // External code updates count, but timerCallback closure was already sealed!
  setTimeout(() => {
    count = 100;
  }, 2000);
}
\`\`\`

---

## 6. Common Mistakes & Gotchas

### Mistake 1: Memory Leaks through Unintended Large Closures
\`\`\`javascript
function setupEventListener() {
  const hugeDataPayload = new Array(1000000).fill('Heavy Data');
  
  return function smallHandler() {
    // Even if smallHandler doesn't use hugeDataPayload, some older engines
    // retain the whole lexical scope if an eval or shared scope exists!
    console.log('Handler executed');
  };
}
\`\`\`

### Mistake 2: Stale Closures in React \`useEffect\`
\`\`\`javascript
// ❌ WRONG: Missing dependency causes count to be frozen at 0 inside the interval:
useEffect(() => {
  const interval = setInterval(() => {
    setCount(count + 1); // Reads stale 'count' (always 0 + 1 = 1)
  }, 1000);
  return () => clearInterval(interval);
}, []); // Empty deps captures initial render only!

// ✅ FIX: Use the functional state updater to bypass closures!
useEffect(() => {
  const interval = setInterval(() => {
    setCount(prev => prev + 1); // Always receives fresh latest state!
  }, 1000);
  return () => clearInterval(interval);
}, []);
\`\`\`

---

## 7. Interview Questions & Model Answers

### Q1: What is a closure in JavaScript, and what problem does it solve?
**Level:** Beginner  
**Model Answer:** A closure is a function bundled together with references to its surrounding lexical environment. It allows an inner function to access variables from an outer function even after the outer function has returned and exited the call stack. Closures solve problems such as data encapsulation (private variables), function factories, and state persistence in React hooks.

### Q2: What is a "stale closure" in the context of React?
**Level:** Intermediate  
**Model Answer:** A stale closure occurs when a callback function (e.g. inside \`useEffect\`, \`useCallback\`, or an asynchronous handler) captures a snapshot of state or props from an earlier render cycle. If the effect’s dependency array is empty or missing that variable, the callback continues executing with the outdated values instead of the latest component state.

### Q3: How do functional updates (\`setCount(c => c + 1)\`) fix stale closures?
**Level:** Intermediate  
**Model Answer:** Functional updates pass a callback function to the state updater instead of a static value. React queues this callback and, during processing, passes the exact latest, freshly resolved state value as the argument. This eliminates reliance on the variable captured by the surrounding closure.

### Q4: Do closures consume extra memory, and can they cause memory leaks?
**Level:** Advanced  
**Model Answer:** Yes. Because closures maintain references to variables in their outer lexical environment, the JavaScript Garbage Collector (GC) cannot reclaim that memory as long as the closure itself is reachable (e.g., attached to a global event listener, timer, or long-lived React component). If closures hold large objects and are not cleaned up (e.g. in \`useEffect\` cleanup returns), memory leaks occur.

---

## 8. Practice Tasks
1. **Task 1 (Warmup):** Write a function \`createMultiplier(factor)\` that returns another function that multiplies any number passed to it by \`factor\`.
2. **Task 2 (Intermediate):** Create an auto-incrementing ID generator \`createIdGenerator(prefix)\` using a closure, ensuring the counter cannot be modified directly from the outside.

---

## 9. Quick Recap
- Closures give inner functions access to outer lexical scope variables even after execution ends.
- React hooks depend completely on closures.
- Always use functional state updates (\`prev => prev + 1\`) to defend against stale closure bugs.

---

## 10. Navigation
- **Previous Topic:** [Array Methods Pipeline](/learn/react/array-methods-for-ui-pipelines-map-filter-reduce-find-some-every)
- **Next Topic:** [The 'this' Keyword & Context](/learn/react/the-this-keyword-execution-context-call-apply-and-bind)`
          }
        ]
      }
    ]
  },

  // ──────────────────────────────────────────────────────────────────────────
  // Topic 7: The 'this' Keyword & Context
  // ──────────────────────────────────────────────────────────────────────────
  {
    name: 'JavaScript Prerequisites: The this Keyword',
    description: 'Master execution contexts, default binding, implicit binding, explicit binding (call/apply/bind), and class components.',
    order: 8,
    difficulty: 'intermediate',
    estimatedMinutes: 25,
    tracks: [
      {
        name: 'Deep Analysis',
        chapters: [
          {
            title: 'The this Keyword, Execution Context, Call, Apply and Bind',
            isFreePreview: true,
            estimatedMinutes: 25,
            content: `# The this Keyword, Execution Context, Call, Apply and Bind

> **Level:** Intermediate | **Estimated Reading Time:** 25 mins | **Prerequisites:** JavaScript Functions & Objects

---

## 1. Title & Prerequisites
Even though modern React uses functional components, understanding the \`this\` keyword is critical for reading legacy codebases, mastering JavaScript fundamentals, and succeeding in technical interviews.

---

## 2. Why It Matters
For over 6 years (from React 0.14 through React 16.7), React was built entirely on ES6 Class components where developers had to manually write \`this.handleClick = this.handleClick.bind(this)\` in every constructor. Interviewers frequently test legacy class component mechanics to test full-stack depth.

---

## 3. Explanation in Plain English & Real-Life Analogy
Imagine the word **"here"**:
- If you text your friend *"I am here"*, what does "here" mean?
- If you are standing in a coffee shop, "here" means the coffee shop. If you are standing in the airport, "here" means the airport.
- In JavaScript, **\`this\` is the word "here"**. Its meaning changes based on **who called the function** and **where it was called**.

---

## 4. Key Concepts: The 4 Rules of \`this\` Binding

| Rule | How It Works | Example |
| :--- | :--- | :--- |
| **1. Default Binding** | Standalone function call; \`this\` refers to global object (\`window\`) or \`undefined\` in strict mode. | \`show();\` -> \`undefined\` |
| **2. Implicit Binding** | Function invoked as a method of an object; \`this\` is the object before the dot. | \`user.greet();\` -> \`user\` |
| **3. Explicit Binding** | Manually specifying \`this\` using \`.call()\`, \`.apply()\`, or \`.bind()\`. | \`greet.call(admin);\` |
| **4. \`new\` Binding** | Function invoked as a constructor with \`new\`; \`this\` is the newly created instance. | \`new Component();\` |

### Explicit Binding: \`call\` vs \`apply\` vs \`bind\`

- **\`.call(thisArg, arg1, arg2)\`**: Invokes the function immediately, passing arguments individually.
- **\`.apply(thisArg, [argsArray])\`**: Invokes the function immediately, passing arguments as an array.
- **\`.bind(thisArg, arg1, arg2)\`**: Does **not** invoke immediately; returns a brand-new function with \`this\` permanently bound!

---

## 5. Minimal, Runnable Code Examples

\`\`\`javascript
// Example 1: Implicit Binding
const instructor = {
  name: 'Tanish',
  teach() {
    console.log(\`Instructor \${this.name} is teaching React.\`);
  }
};
instructor.teach(); // "Instructor Tanish is teaching React."

// Example 2: Losing 'this' (The Classic Class Component Bug!)
const detachedTeach = instructor.teach;
// detachedTeach(); // In strict mode: TypeError: Cannot read properties of undefined (reading 'name')

// Example 3: Explicit Binding with call, apply, and bind
const guestSpeaker = { name: 'Karthik' };

// .call(): pass args one by one
instructor.teach.call(guestSpeaker); // "Instructor Karthik is teaching React."

// .bind(): creates a permanent bound function
const boundTeach = instructor.teach.bind(guestSpeaker);
boundTeach(); // "Instructor Karthik is teaching React."

// Example 4: Why Class Components Needed Binding
class LegacyReactButton {
  constructor(label) {
    this.label = label;
    // Without this binding, passing this.handleClick to onClick loses 'this'!
    this.handleClick = this.handleClick.bind(this);
  }

  handleClick() {
    console.log(\`Clicked button: \${this.label}\`);
  }
}

const btn = new LegacyReactButton('Submit Form');
const clickCallback = btn.handleClick;
clickCallback(); // Successfully prints: "Clicked button: Submit Form"
\`\`\`

---

## 6. Common Mistakes & Gotchas

### Mistake: Trying to re-bind an Arrow Function
\`\`\`javascript
const greetArrow = () => console.log(this);
const customObj = { id: 99 };

// ❌ Arrow functions ignore call, apply, and bind! Their 'this' is permanently lexical!
greetArrow.call(customObj); // Still logs global window or module scope!
\`\`\`

---

## 7. Interview Questions & Model Answers

### Q1: What are the differences between \`call()\`, \`apply()\`, and \`bind()\`?
**Level:** Beginner  
**Model Answer:** \`call\` and \`apply\` immediately invoke the function with a custom \`this\` context; \`call\` accepts arguments as a comma-separated list, whereas \`apply\` takes them as an array. \`bind\` does not execute the function immediately; it returns a new function with \`this\` and optional preset arguments permanently locked.

### Q2: Why did React class components require \`this.handleClick = this.handleClick.bind(this)\`?
**Level:** Intermediate  
**Model Answer:** When a method from a class is passed as a callback prop to JSX (e.g. \`<button onClick={this.handleClick}>\`), the method is passed as a bare function reference. When the browser triggers the click event, the function is invoked without its parent object reference, causing \`this\` to become \`undefined\` in JavaScript strict mode. Binding it in the constructor guarantees \`this\` always references the component instance.

### Q3: What is the precedence order among the 4 rules of \`this\`?
**Level:** Advanced  
**Model Answer:** In order from highest to lowest precedence:
1. \`new\` binding (constructor invocation)
2. Explicit binding (\`bind\`, \`call\`, \`apply\`)
3. Implicit binding (called via object method: \`obj.func()\`)
4. Default binding (standalone invocation: \`func()\`)

---

## 8. Practice Tasks
1. **Task 1 (Warmup):** Write your own polyfill for \`Function.prototype.myBind\`.
2. **Task 2 (Intermediate):** Refactor a mock class component with 3 bound methods into a functional component using hooks.

---

## 9. Quick Recap
- \`this\` depends on **how** a function is invoked, not where it was declared.
- Arrow functions bypass these rules by inheriting \`this\` lexically.
- \`bind\` returns a new function; \`call\` and \`apply\` invoke immediately.

---

## 10. Navigation
- **Previous Topic:** [Closures & Lexical Scoping](/learn/react/closures-lexical-scoping-and-the-react-hook-mental-model)
- **Next Topic:** [Asynchronous JS, Promises & Async/Await](/learn/react/asynchronous-javascript-promises-and-async-await)`
          }
        ]
      }
    ]
  },

  // ──────────────────────────────────────────────────────────────────────────
  // Topic 8: Asynchronous JS: Promises & Async/Await
  // ──────────────────────────────────────────────────────────────────────────
  {
    name: 'JavaScript Prerequisites: Asynchronous Programming',
    description: 'Master Promises, async/await, error handling, Promise.all, and concurrent API requests for React apps.',
    order: 9,
    difficulty: 'intermediate',
    estimatedMinutes: 30,
    tracks: [
      {
        name: 'Deep Analysis',
        chapters: [
          {
            title: 'Asynchronous JavaScript: Promises and Async/Await',
            isFreePreview: true,
            estimatedMinutes: 30,
            content: `# Asynchronous JavaScript: Promises and Async/Await

> **Level:** Intermediate | **Estimated Reading Time:** 30 mins | **Prerequisites:** JavaScript Functions & Callbacks

---

## 1. Title & Prerequisites
Web development is fundamentally asynchronous. Fetching user profiles, loading images, querying databases, and sending form submissions all happen asynchronously. In this chapter, you will master the 3 states of Promises, error handling, \`async/await\`, and parallel execution with \`Promise.all\`.

---

## 2. Why It Matters
In React, virtually every data fetch happens asynchronously inside \`useEffect\`, custom hooks, or Server Actions. Handling loading states, catching network errors, and preventing race conditions requires an rock-solid understanding of Promises.

---

## 3. Explanation in Plain English & Real-Life Analogy
Imagine ordering a meal at a fast-food restaurant counter:
- **Synchronous Execution:** You order a burger, and the cashier forces you to stand motionless at the register for 10 minutes while the burger cooks. The line behind you is completely frozen; nobody else can order.
- **Asynchronous Execution with a Promise:** You order the burger, the cashier hands you a digital buzzer (a **Promise**), and tells you to sit down. The buzzer starts in a **pending** state. You can check your phone, talk to friends, and relax (non-blocking). When the buzzer vibrates and flashes green, your order is **fulfilled** (resolved). If the kitchen ran out of beef, the buzzer flashes red and buzzes rapidly (**rejected**).

---

## 4. Key Concepts: The Lifecycle of a Promise

A Promise has three mutually exclusive states:
1. **\`pending\`**: Initial state; neither fulfilled nor rejected.
2. **\`fulfilled\`**: The operation completed successfully; produces a **resolved value**.
3. **\`rejected\`**: The operation failed; produces a **rejection reason (error)**.

### Promise Combinators for Multiple Requests

| Combinator | Behavior | When to Use in React |
| :--- | :--- | :--- |
| **\`Promise.all([p1, p2])\`** | Fails fast: resolves if **all** succeed; rejects immediately if **any one** fails. | When a dashboard page strictly requires all data widgets before rendering. |
| **\`Promise.allSettled([p1, p2])\`** | Always waits for all promises to finish, returning an array of objects \`{ status, value/reason }\`. | When loading independent widgets where partial success is acceptable. |
| **\`Promise.race([p1, p2])\`** | Resolves or rejects as soon as the **first** promise settles. | Implementing network request timeouts. |
| **\`Promise.any([p1, p2])\`** | Resolves as soon as the **first** promise successfully fulfills; ignores rejections unless all reject. | Fetching from multiple CDN mirrors to get the fastest response. |

---

## 5. Minimal, Runnable Code Examples

\`\`\`javascript
// Example 1: Creating a Custom Promise
function fetchUserData(userId) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (userId > 0) {
        resolve({ id: userId, name: 'Siddharth', role: 'Full Stack Dev' });
      } else {
        reject(new Error('Invalid User ID: ID must be a positive number'));
      }
    }, 500);
  });
}

// Example 2: Consuming with async/await and try/catch
async function loadDashboard(userId) {
  console.log('Fetching user profile...');
  try {
    const user = await fetchUserData(userId);
    console.log(\`Welcome back, \${user.name} (\${user.role})\`);
    return user;
  } catch (error) {
    console.error('Failed to load profile:', error.message);
  } finally {
    console.log('Fetch attempt completed.');
  }
}
loadDashboard(42);

// Example 3: Parallel Requests with Promise.all
async function fetchCompleteDashboardData() {
  try {
    const [userRes, postsRes, notificationsRes] = await Promise.all([
      fetch('https://jsonplaceholder.typicode.com/users/1').then(r => r.json()),
      fetch('https://jsonplaceholder.typicode.com/posts?userId=1').then(r => r.json()),
      fetch('https://jsonplaceholder.typicode.com/todos?userId=1').then(r => r.json())
    ]);

    console.log(\`Loaded User: \${userRes.name}\`);
    console.log(\`Loaded \${postsRes.length} posts and \${notificationsRes.length} todos.\`);
  } catch (err) {
    console.error('One of the parallel requests failed:', err);
  }
}
\`\`\`

---

## 6. Common Mistakes & Gotchas

### Mistake 1: Making \`useEffect\` callback directly \`async\`
\`\`\`javascript
// ❌ WRONG: useEffect callback must return either nothing or a cleanup function!
// An async function returns a Promise, not a cleanup function!
useEffect(async () => { // 💥 Warning in React console!
  const data = await fetchPosts();
}, []);

// ✅ CORRECT: Define the async function inside the effect and call it:
useEffect(() => {
  let isMounted = true;
  async function load() {
    const data = await fetchPosts();
    if (isMounted) setPosts(data);
  }
  load();
  return () => { isMounted = false; }; // Proper cleanup!
}, []);
\`\`\`

### Mistake 2: The Waterfall Fetching anti-pattern
\`\`\`javascript
// ❌ Slow sequential waterfall: Total time = 1s + 1s = 2 seconds!
const user = await fetchUser();
const settings = await fetchSettings();

// ✅ Fast parallel execution: Total time = max(1s, 1s) = 1 second!
const [user, settings] = await Promise.all([fetchUser(), fetchSettings()]);
\`\`\`

---

## 7. Interview Questions & Model Answers

### Q1: What is the difference between \`Promise.all()\` and \`Promise.allSettled()\`?
**Level:** Intermediate  
**Model Answer:** \`Promise.all()\` rejects immediately as soon as any single promise in the iterable rejects (short-circuit on failure). \`Promise.allSettled()\` never short-circuits; it waits for every promise to either fulfill or reject and returns an array of outcome objects describing whether each individual promise succeeded or failed.

### Q2: Can you cancel a Promise in standard JavaScript?
**Level:** Intermediate  
**Model Answer:** Native JavaScript Promises cannot be canceled once initiated; they will run to completion. However, in modern web development, network requests initiated with the \`fetch\` API can be canceled using the **\`AbortController\`** API by passing its \`signal\` to the fetch configuration.

### Q3: What happens if an error is thrown inside an \`async\` function without a \`try/catch\` block?
**Level:** Beginner  
**Model Answer:** The \`async\` function automatically returns a rejected Promise containing the thrown error. If the calling code does not catch this rejection with \`.catch()\` or an outer \`try/catch\`, the runtime triggers an \`UnhandledPromiseRejection\` event.

### Q4: Why can't you use \`await\` outside of an \`async\` function in older scripts?
**Level:** Beginner  
**Model Answer:** \`await\` pauses the execution of its surrounding function until the promise settles. In older scripts, allowing this at the top level would freeze the entire script parsing. In modern ES Modules (ES2022+ and Vite), **Top-Level Await** is officially supported at the module root.

---

## 8. Practice Tasks
1. **Task 1 (Warmup):** Write a function \`delay(ms)\` that returns a promise resolving after \`ms\` milliseconds.
2. **Task 2 (Intermediate):** Implement a \`fetchWithTimeout(url, ms)\` utility using \`Promise.race\` that rejects with a "Request Timed Out" error if the server does not respond within \`ms\` ms.

---

## 9. Quick Recap
- A Promise is \`pending\`, \`fulfilled\`, or \`rejected\`.
- Use \`async/await\` with \`try/catch/finally\` for clean asynchronous code.
- Avoid waterfall fetches by using \`Promise.all\` for independent requests.

---

## 10. Navigation
- **Previous Topic:** [The 'this' Keyword & Context](/learn/react/the-this-keyword-execution-context-call-apply-and-bind)
- **Next Topic:** [Event Loop & Call Stack](/learn/react/the-javascript-event-loop-call-stack-and-task-queues)`
          }
        ]
      }
    ]
  },

  // ──────────────────────────────────────────────────────────────────────────
  // Topic 9: Event Loop, Call Stack & Task Queues
  // ──────────────────────────────────────────────────────────────────────────
  {
    name: 'JavaScript Prerequisites: The Event Loop',
    description: 'Master the single-threaded JavaScript runtime, Call Stack, Microtasks vs Macrotasks, and render cycles.',
    order: 10,
    difficulty: 'advanced',
    estimatedMinutes: 30,
    tracks: [
      {
        name: 'Deep Analysis',
        chapters: [
          {
            title: 'The JavaScript Event Loop, Call Stack and Task Queues',
            isFreePreview: true,
            estimatedMinutes: 30,
            content: `# The JavaScript Event Loop, Call Stack and Task Queues

> **Level:** Advanced | **Estimated Reading Time:** 30 mins | **Prerequisites:** Asynchronous JavaScript

---

## 1. Title & Prerequisites
JavaScript is single-threaded: it has exactly one Call Stack and executes one command at a time. Yet web applications handle clicks, streaming video, animations, and database calls concurrently without locking up. In this chapter, you will master the Event Loop, Microtask Queue, Macrotask Queue, and how they relate to React's automatic batching.

---

## 2. Why It Matters
"Predict the output order of this script" is one of the most infamous interview questions asked at top tech companies. Furthermore, understanding the microtask queue explains why React 18 & 19 batches state updates before the browser repaints the screen.

---

## 3. Explanation in Plain English & Real-Life Analogy
Imagine a master chef running a gourmet restaurant kitchen alone (JavaScript's single thread):
- **The Call Stack (The Chopping Board):** The chef can only chop one carrot or flip one steak at any single instant.
- **Web APIs (The Oven & Delivery Truck):** When bread needs baking for 30 minutes, the chef doesn't stand staring at the oven. The oven is a background helper (Web API). The chef returns to chopping on the board.
- **The Microtask Queue (VIP Urgent Orders):** When an oven timer rings, if a VIP customer orders caviar (Promise \`.then\`), the chef serves the VIP **immediately** before doing anything else.
- **The Macrotask Queue (Regular Customer Orders):** General tasks (\`setTimeout\`, \`setInterval\`) wait in line. The chef only takes one regular order after the cutting board is clear AND all VIP microtasks are served.
- **The Browser Paint:** The browser checks if it needs to update the display (paint at 60Hz/120Hz) right after all microtasks finish.

---

## 4. Key Concepts: The Architecture of Execution

\`\`\`
  +-------------------------------------------------------+
  |                     CALL STACK                        |
  |  (Synchronous execution: function frames push & pop)  |
  +-------------------------------------------------------+
                             |
             When Call Stack is totally empty
                             v
  +-------------------------------------------------------+
  |                  MICROTASK QUEUE                      |
  |  (Promises .then, queueMicrotask, MutationObserver)   |
  |  * EMPTIED COMPLETELY before moving to next step! *   |
  +-------------------------------------------------------+
                             |
                             v
  +-------------------------------------------------------+
  |                   BROWSER RENDER                      |
  |          (Recalculate Style, Layout, Paint)           |
  +-------------------------------------------------------+
                             |
                             v
  +-------------------------------------------------------+
  |                   MACROTASK QUEUE                     |
  |       (setTimeout, setInterval, setImmediate, I/O)    |
  |           * EXACTLY ONE task processed per loop! *    |
  +-------------------------------------------------------+
\`\`\`

---

## 5. Minimal, Runnable Code Examples: The Classic Output Puzzle

\`\`\`javascript
console.log('1: Synchronous Script Start');

setTimeout(() => {
  console.log('2: Macrotask (setTimeout)');
}, 0);

Promise.resolve().then(() => {
  console.log('3: Microtask 1 (Promise .then)');
}).then(() => {
  console.log('4: Microtask 2 (Chained Promise)');
});

queueMicrotask(() => {
  console.log('5: Microtask 3 (Explicit queueMicrotask)');
});

console.log('6: Synchronous Script End');

// PREDICTED CONSOLE OUTPUT:
// 1: Synchronous Script Start
// 6: Synchronous Script End
// 3: Microtask 1 (Promise .then)
// 5: Microtask 3 (Explicit queueMicrotask)
// 4: Microtask 2 (Chained Promise)
// 2: Macrotask (setTimeout)
\`\`\`

### Why this exact output order occurs:
1. \`'1'\` logs synchronously.
2. \`setTimeout(..., 0)\` is offloaded to the browser timer Web API. When completed, its callback is placed in the **Macrotask Queue**.
3. \`Promise.resolve().then(...)\` enqueues its callback into the **Microtask Queue**.
4. \`queueMicrotask(...)\` enqueues its callback directly into the **Microtask Queue**.
5. \`'6'\` logs synchronously.
6. The synchronous Call Stack is now completely empty.
7. The Event Loop prioritizes the **Microtask Queue**: it runs \`'3'\`, enqueues chained \`'4'\`, runs \`'5'\`, then executes \`'4'\`.
8. The Microtask Queue is now empty. The browser can paint if needed.
9. Finally, the Event Loop takes the first item from the **Macrotask Queue**, logging \`'2'\`.

---

## 6. Common Mistakes & Gotchas

### Mistake: Starving the Event Loop with Infinite Microtasks
\`\`\`javascript
// ❌ DANGEROUS: Recursively enqueuing microtasks freezes the browser tab!
// The macrotask queue and UI rendering will NEVER run because microtasks never drain!
function infiniteMicrotasks() {
  Promise.resolve().then(infiniteMicrotasks);
}
// infiniteMicrotasks(); // Freezes page completely!
\`\`\`

---

## 7. Interview Questions & Model Answers

### Q1: What is the priority difference between the Microtask Queue and the Macrotask Queue?
**Level:** Intermediate  
**Model Answer:** Microtasks (Promises, \`queueMicrotask\`) have strictly higher priority than macrotasks (\`setTimeout\`, \`setInterval\`). When the synchronous call stack empties, the event loop drains the **entire** microtask queue until it is completely empty before executing the next macrotask or performing a browser paint.

### Q2: Why does \`setTimeout(fn, 0)\` not execute in zero milliseconds?
**Level:** Beginner  
**Model Answer:** \`setTimeout(fn, 0)\` does not guarantee immediate execution; it guarantees that the callback will not execute *before* 0ms. In reality, HTML5 specifies a minimum 4ms clamp for nested timers. More importantly, the callback must wait in the macrotask queue until the current call stack clears and all pending microtasks have finished executing.

### Q3: How does React 18 automatic batching leverage the event loop?
**Level:** Advanced  
**Model Answer:** In React 18 & 19, multiple state updates are batched together into a single render pass regardless of where they originate (inside promises, \`setTimeout\`, or native handlers). React coordinates this by queuing the render pass as a microtask at the end of the current JavaScript execution frame, ensuring intermediate state changes do not cause multiple wasteful browser layout recalculations.

---

## 8. Practice Tasks
1. **Task 1 (Warmup):** Predict the console output of a snippet containing 2 promises, 2 nested \`setTimeout\` calls, and synchronous statements, then verify in Node.js.
2. **Task 2 (Advanced):** Write a rate-limiting queue that executes at most 3 asynchronous tasks concurrently, queuing subsequent tasks until an active slot frees up.

---

## 9. Quick Recap
- The Call Stack executes synchronous code first.
- Microtasks (Promises) run next and drain completely.
- Macrotasks (\`setTimeout\`) run one per turn of the event loop.

---

## 10. Navigation
- **Previous Topic:** [Asynchronous JavaScript & Promises](/learn/react/asynchronous-javascript-promises-and-async-await)
- **Next Topic:** [DOM Basics & Fetch API](/learn/react/dom-tree-basics-fetch-api-and-json-handling)`
          }
        ]
      }
    ]
  },

  // ──────────────────────────────────────────────────────────────────────────
  // Topic 10: DOM Basics, Fetch API & JSON Handling
  // ──────────────────────────────────────────────────────────────────────────
  {
    name: 'JavaScript Prerequisites: DOM & Fetch API',
    description: 'Master the DOM tree, layout reflow and repaint costs, fetch requests, HTTP headers, and JSON parsing.',
    order: 11,
    difficulty: 'beginner',
    estimatedMinutes: 25,
    tracks: [
      {
        name: 'Deep Analysis',
        chapters: [
          {
            title: 'DOM Tree Basics, Fetch API and JSON Handling',
            isFreePreview: true,
            estimatedMinutes: 25,
            content: `# DOM Tree Basics, Fetch API and JSON Handling

> **Level:** Beginner | **Estimated Reading Time:** 25 mins | **Prerequisites:** Asynchronous JavaScript

---

## 1. Title & Prerequisites
Before understanding why React's Virtual DOM exists, you must understand the real browser DOM (Document Object Model), why direct DOM manipulation is computationally expensive, and how to communicate with backend REST APIs using the native \`fetch\` API.

---

## 2. Why It Matters
Every React component ultimately outputs real browser DOM nodes. Interviewers frequently ask: *"Why did we invent React when we already had \`document.createElement\`?"* The answer lies in understanding **Reflow** (Layout recalculation) and **Repaint** costs.

---

## 3. Explanation in Plain English & Real-Life Analogy
- **The DOM Tree:** Imagine an upside-down family tree starting from the ancestral patriarch (\`<html>\`), branching into two children (\`<head>\` and \`<body>\`), which then branch into grandchildren (\`<div>\`, \`<p>\`, \`<button>\`).
- **Reflow & Repaint:** Imagine an art gallery with 500 framed paintings hung on a wall in precise rows. If someone asks you to change the text on painting #500, you just dab a brush of paint (**Repaint** - fast). But if someone asks you to insert a giant new painting right in the middle between painting #2 and #3, you must unhook, measure, and shift all 497 paintings down the wall (**Reflow / Layout calculation** - very slow and heavy!).

---

## 4. Key Concepts: DOM Operations & The Fetch API

| Concept | Explanation | Performance Impact |
| :--- | :--- | :--- |
| **Reflow (Layout)** | Browser calculates the exact physical dimensions and positions of all nodes on screen. | **High cost.** Triggered by changing \`width\`, \`margin\`, font size, or adding/removing DOM nodes. |
| **Repaint** | Browser redraws pixels on the screen without changing geometry. | **Moderate cost.** Triggered by changing \`color\`, \`background-color\`, or \`visibility\`. |
| **\`fetch(url, options)\`** | Modern Promise-based HTTP client built into browsers and Node 18+. | Non-blocking network streaming. |
| **Two-Step Fetch** | 1st step: awaits HTTP response headers (\`res.ok\`, \`res.status\`). 2nd step: parses body stream (\`await res.json()\`). | Standard Web API design. |

---

## 5. Minimal, Runnable Code Examples

\`\`\`javascript
// Example 1: Robust Fetch Utility with Error Handling
async function fetchProductsByCategory(category) {
  const url = \`https://fakestoreapi.com/products/category/\${encodeURIComponent(category)}\`;
  
  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json'
      }
    });

    // ⚠️ CRITICAL: fetch() DOES NOT reject on HTTP 404 or 500 errors!
    // You MUST check response.ok!
    if (!response.ok) {
      throw new Error(\`HTTP Error \${response.status}: \${response.statusText}\`);
    }

    const products = await response.json();
    return { success: true, data: products };
  } catch (error) {
    console.error('Network or Parsing Error:', error.message);
    return { success: false, error: error.message };
  }
}

// Example 2: POST Request with JSON Body
async function createNewPost(postPayload) {
  try {
    const response = await fetch('https://jsonplaceholder.typicode.com/posts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json' // Tells backend body contains JSON string!
      },
      body: JSON.stringify(postPayload) // Must serialize JavaScript object to JSON string!
    });

    const createdPost = await response.json();
    console.log('Post created successfully:', createdPost);
  } catch (err) {
    console.error('Failed to create post:', err);
  }
}
createNewPost({ title: 'Mastering React 19', body: 'Deep dive track', userId: 1 });
\`\`\`

---

## 6. Common Mistakes & Gotchas

### Mistake 1: Assuming \`fetch()\` rejects on HTTP 404 or 500
\`\`\`javascript
// ❌ WRONG: A 404 Not Found or 500 Server Error will NOT jump to the catch block!
try {
  const res = await fetch('/api/non-existent');
  const data = await res.json(); // May fail parsing if backend returns HTML error page!
} catch (err) {
  // This ONLY runs on network disconnects or DNS failure, NOT HTTP 404!
}

// ✅ CORRECT: Always inspect response.ok!
const res = await fetch('/api/non-existent');
if (!res.ok) {
  throw new Error(\`Request failed with status \${res.status}\`);
}
\`\`\`

---

## 7. Interview Questions & Model Answers

### Q1: What is the difference between Reflow and Repaint in browser rendering?
**Level:** Intermediate  
**Model Answer:** A **reflow** (layout phase) occurs when changes affect the geometry, size, or structural position of elements on the page, forcing the browser to recalculate the layout tree for all affected elements. A **repaint** occurs when visual appearances (such as background color or outline) change without altering geometry. Reflow is significantly more computationally expensive than repaint.

### Q2: Why does \`fetch()\` require two \`await\` statements to read JSON data?
**Level:** Beginner  
**Model Answer:** The first \`await fetch(url)\` resolves as soon as the server sends back HTTP response headers, allowing you to inspect \`res.status\` and headers before downloading the payload. The second \`await res.json()\` asynchronously reads and streams the response body to completion and parses the incoming text stream into a JavaScript object.

### Q3: How do you cancel an in-flight \`fetch()\` request when a React component unmounts?
**Level:** Intermediate  
**Model Answer:** Create an instance of \`AbortController\` (\`const controller = new AbortController()\`) and pass its signal into the fetch options: \`fetch(url, { signal: controller.signal })\`. In the cleanup return function of \`useEffect\`, call \`controller.abort()\`. This immediately terminates the network connection and prevents memory leaks and state updates on unmounted components.

---

## 8. Practice Tasks
1. **Task 1 (Warmup):** Write an async function that sends a GET request to GitHub's public API to retrieve user repositories and returns an array of repository names.
2. **Task 2 (Intermediate):** Implement an \`AbortController\` timeout wrapper that automatically aborts any fetch request taking longer than 3000ms.

---

## 9. Quick Recap
- Direct DOM mutations cause expensive Reflows and Repaints.
- \`fetch\` does not reject on 4xx/5xx responses; always check \`response.ok\`.
- Always serialize POST request payloads with \`JSON.stringify()\`.

---

## 10. Navigation
- **Previous Topic:** [The Event Loop & Task Queues](/learn/react/the-javascript-event-loop-call-stack-and-task-queues)
- **Next Topic:** [Phase 0 Checkpoint Quiz & Mini Project](/learn/react/phase-0-checkpoint-quiz-and-mini-project)`
          }
        ]
      }
    ]
  },

  // ──────────────────────────────────────────────────────────────────────────
  // Topic 11: Phase 0 Checkpoint Quiz & Mini-Project
  // ──────────────────────────────────────────────────────────────────────────
  {
    name: 'Phase 0 Checkpoint: Quiz & Capstone Project',
    description: 'Test your JavaScript prerequisites with 10 comprehensive MCQs and build the Async Multi-Source Data Dashboard.',
    order: 12,
    difficulty: 'intermediate',
    estimatedMinutes: 45,
    tracks: [
      {
        name: 'Deep Analysis',
        chapters: [
          {
            title: 'Phase 0 Checkpoint Quiz and Capstone Project: Async Data Dashboard',
            isFreePreview: true,
            estimatedMinutes: 45,
            content: `# Phase 0 Checkpoint: 10-Question Knowledge Exam & Mini-Project

> **Target:** Cement JavaScript fluency before advancing to Phase 1 (React Fundamentals)

---

## Part A: 10 Comprehensive Checkpoint Questions with Explanations

### Question 1: Temporal Dead Zone
**What is the logged output of the following code?**
\`\`\`javascript
var x = 10;
function test() {
  console.log(x);
  let x = 20;
}
test();
\`\`\`
- **A)** \`10\`
- **B)** \`undefined\`
- **C)** \`ReferenceError: Cannot access 'x' before initialization\`
- **D)** \`20\`
> **Correct Answer:** **C**  
> **Detailed Explanation:** Inside \`test()\`, the declaration \`let x\` is hoisted to the top of its block scope. This shadows the outer \`var x = 10\`. Because \`let\` variables remain in the **Temporal Dead Zone (TDZ)** from the start of the block until the declaration line is executed, attempting to access \`x\` throws a \`ReferenceError\`.

---

### Question 2: Object Spread & Shallow Mutability
**Given the code below, what is \`personA.skills[0]\`?**
\`\`\`javascript
const personA = { name: 'Dev', skills: ['JavaScript'] };
const personB = { ...personA };
personB.skills[0] = 'React';
console.log(personA.skills[0]);
\`\`\`
- **A)** \`'JavaScript'\`
- **B)** \`'React'\`
- **C)** \`undefined\`
- **D)** \`TypeError\`
> **Correct Answer:** **B**  
> **Detailed Explanation:** The spread operator \`{ ...personA }\` performs only a **shallow copy**. The top-level properties are copied, but the nested \`skills\` array reference is shared between both objects. Mutating \`personB.skills\` directly mutates the same array referenced by \`personA\`.

---

### Question 3: Array Method Return Types
**Which array method returns \`undefined\` if no element satisfies the condition?**
- **A)** \`filter()\`
- **B)** \`map()\`
- **C)** \`find()\`
- **D)** \`some()\`
> **Correct Answer:** **C**  
> **Detailed Explanation:** \`find()\` returns the first matching element, or \`undefined\` if no elements match. In contrast, \`filter()\` returns an empty array \`[]\`, \`some()\` returns \`false\`, and \`map()\` always returns an array of equal length.

---

### Question 4: Closures in Event Loops
**What does this loop print to the console?**
\`\`\`javascript
for (var i = 1; i <= 3; i++) {
  setTimeout(() => console.log(i), 0);
}
\`\`\`
- **A)** \`1, 2, 3\`
- **B)** \`3, 3, 3\`
- **C)** \`4, 4, 4\`
- **D)** \`undefined, undefined, undefined\`
> **Correct Answer:** **C**  
> **Detailed Explanation:** Because \`var\` is function-scoped, a single variable \`i\` is shared across all iterations. The loop terminates when \`i <= 3\` becomes false, which occurs after \`i++\` increments it to \`4\`. When the three \`setTimeout\` callbacks execute from the macrotask queue, they all access the same variable \`i\`, which is now 4.

---

### Question 5: Promise Settling
**Which Promise combinator rejects immediately if ANY of the input promises reject?**
- **A)** \`Promise.allSettled\`
- **B)** \`Promise.all\`
- **C)** \`Promise.any\`
- **D)** \`Promise.race\`
> **Correct Answer:** **B**  
> **Detailed Explanation:** \`Promise.all()\` employs a "fail-fast" mechanism: if even one promise in the array rejects, \`Promise.all\` immediately rejects with that error without waiting for other promises to resolve.

---

### Question 6: Arrow Function Context
**What does \`user.getAge()\` return?**
\`\`\`javascript
const user = {
  age: 24,
  getAge: () => this.age
};
\`\`\`
- **A)** \`24\`
- **B)** \`undefined\`
- **C)** \`TypeError\`
- **D)** \`null\`
> **Correct Answer:** **B**  
> **Detailed Explanation:** Arrow functions do not bind their own \`this\`; they capture \`this\` from their enclosing lexical context (the global or module scope where \`user\` is defined). In the global/module scope, \`this.age\` is \`undefined\`.

---

### Question 7: Destructuring Fallbacks
**What is the value of \`theme\` after destructuring?**
\`\`\`javascript
const settings = { theme: null };
const { theme = 'dark' } = settings;
\`\`\`
- **A)** \`'dark'\`
- **B)** \`null\`
- **C)** \`undefined\`
- **D)** \`TypeError\`
> **Correct Answer:** **B**  
> **Detailed Explanation:** Default values in destructuring are only triggered when the property is strictly \`undefined\`. Because \`null\` is an intentional value, the fallback is ignored and \`theme\` remains \`null\`.

---

### Question 8: Event Loop Priority
**In what order are the numbers logged?**
\`\`\`javascript
console.log(1);
setTimeout(() => console.log(2), 0);
Promise.resolve().then(() => console.log(3));
console.log(4);
\`\`\`
- **A)** \`1, 4, 2, 3\`
- **B)** \`1, 2, 3, 4\`
- **C)** \`1, 4, 3, 2\`
- **D)** \`3, 1, 4, 2\`
> **Correct Answer:** **C**  
> **Detailed Explanation:** Synchronous statements run first: \`1\` and \`4\`. Next, the microtask queue is emptied before any macrotasks: logging \`3\`. Finally, the macrotask queue executes: logging \`2\`.

---

### Question 9: Fetch Response Checking
**How does the native \`fetch()\` API report an HTTP 500 Internal Server Error?**
- **A)** It automatically throws a network rejection caught by \`.catch()\`.
- **B)** It resolves normally with \`response.ok === false\` and \`response.status === 500\`.
- **C)** It returns \`null\`.
- **D)** It hangs indefinitely.
> **Correct Answer:** **B**  
> **Detailed Explanation:** \`fetch()\` only rejects on true network failures (such as DNS failure or lost connection). For HTTP status codes like 404 or 500, the promise resolves successfully, requiring the developer to inspect \`response.ok\`.

---

### Question 10: Array Immutability in State
**Which of the following operations mutates an array in place?**
- **A)** \`array.concat([newItem])\`
- **B)** \`array.slice(1)\`
- **C)** \`array.splice(1, 1)\`
- **D)** \`[...array, newItem]\`
> **Correct Answer:** **C**  
> **Detailed Explanation:** \`splice()\` mutates the original array in place by removing or inserting elements. In contrast, \`concat()\`, \`slice()\`, and array spread (\`[...array]\`) return newly allocated array references, making them safe for React state.

---

## Part B: Capstone Mini-Project Brief: Async Multi-Source Data Dashboard

### Objective
Before writing JSX in Phase 1, prove your JavaScript mastery by building a pure JavaScript asynchronous data dashboard that fetches data from multiple external endpoints and updates the DOM cleanly.

### Project Requirements & Acceptance Criteria
1. **Parallel Data Fetching:** Fetch data simultaneously from two public REST endpoints (e.g. \`https://jsonplaceholder.typicode.com/users\` and \`https://jsonplaceholder.typicode.com/posts\`) using \`Promise.all()\`.
2. **Data Transformation Pipeline:**
   - Combine each user with their corresponding list of posts.
   - Use \`.filter()\` to isolate users who have authored more than 3 posts.
   - Use \`.map()\` to format user summary cards with total post counts.
   - Use \`.reduce()\` to calculate total combined comments across all displayed users.
3. **Robust Error Handling:** Include a visual error banner if either network request fails or if \`response.ok\` is false.
4. **Search Filter:** Implement a debounced search input that filters users in real-time using \`.filter()\` without re-fetching from the network.
5. **Immutability Guarantee:** All array and object manipulations must be strictly immutable; no use of \`push\`, \`splice\`, or object property mutations on original data.`,
            codeSnippets: [],
            externalLinks: []
          }
        ]
      }
    ]
  }
];

module.exports = phase0_part2;
