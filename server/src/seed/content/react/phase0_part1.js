// Phase 0: Part 1 - JavaScript Essentials (Topics 1 - 5)
const phase0_part1 = [
  // ──────────────────────────────────────────────────────────────────────────
  // Topic 1: Variables, Scope & Temporal Dead Zone
  // ──────────────────────────────────────────────────────────────────────────
  {
    name: 'JavaScript Prerequisites: Variables & Scoping',
    description: 'Master var vs let vs const, execution contexts, lexical scoping, hoisting, and the Temporal Dead Zone.',
    order: 2,
    difficulty: 'beginner',
    estimatedMinutes: 25,
    tracks: [
      {
        name: 'Deep Analysis',
        chapters: [
          {
            title: 'ES6+ Variable Declarations: var vs let vs const & The Temporal Dead Zone',
            isFreePreview: true,
            estimatedMinutes: 25,
            content: `# ES6+ Variable Declarations: var vs let vs const & The Temporal Dead Zone

> **Level:** Beginner | **Estimated Reading Time:** 25 mins | **Prerequisites:** Basic programming syntax

---

## 1. Title & Prerequisites
Mastering modern variable declaration in JavaScript is non-negotiable for React developers. Before building components, you must clearly distinguish how memory is allocated, how scopes are isolated, and why \`var\` introduces dangerous bugs in asynchronous renders.

---

## 2. Why It Matters
In React, components re-render whenever state or props change. If you use variables with unintended scope (such as leaking \`var\` across component iterations), your application will suffer from stale values and memory leaks. In frontend technical interviews (Amazon, Flipkart, Swiggy), questions about hoisting, closure scoping with \`var\` inside loops, and the Temporal Dead Zone are guaranteed filter rounds.

---

## 3. Explanation in Plain English & Real-Life Analogy
Imagine three types of storage lockers in a university library:
- **\`var\` (The Old Open Mail Slot):** Anyone in the entire building (function scope) can reach in, change the envelope, or even check it before the mail carrier arrives (hoisting with \`undefined\`). If you put mail in a mail slot inside a specific study room (block), it magically belongs to the whole floor anyway.
- **\`let\` (The Private Rented Locker):** You rent a locker strictly inside Room 302 (block scope). Nobody outside Room 302 can open it. If you try to open the locker before your rental starts (Temporal Dead Zone), an alarm immediately triggers a runtime error (\`ReferenceError\`). You can swap the contents of the locker anytime.
- **\`const\` (The Sealed Display Vault):** Located strictly inside Room 302. Once you place an item inside and lock the glass door, you can never replace the entire item with something else. However, if the item is a backpack (an object or array), you can still reach into the backpack pockets and add pencils (mutate properties).

---

## 4. Key Concepts: var vs let vs const

| Feature | \`var\` | \`let\` | \`const\` |
| :--- | :--- | :--- | :--- |
| **Scope** | Function-scoped | **Block-scoped** (\`{ ... }\`) | **Block-scoped** (\`{ ... }\`) |
| **Hoisting** | Hoisted and initialized with \`undefined\` | Hoisted, but placed in the **Temporal Dead Zone (TDZ)** | Hoisted, but placed in the **Temporal Dead Zone (TDZ)** |
| **Re-declaration** | Allowed in the same scope (dangerous!) | SyntaxError | SyntaxError |
| **Re-assignment** | Allowed | Allowed | TypeError (Identifier cannot be reassigned) |
| **Global Window Attachment** | Attaches to \`window\` in browsers | Does **not** attach to \`window\` | Does **not** attach to \`window\` |
| **Initial Value Required?** | No (defaults to \`undefined\`) | No (defaults to \`undefined\`) | **Yes** (must be initialized on declaration) |

### What is the Temporal Dead Zone (TDZ)?
The **Temporal Dead Zone** is the period of execution between entering a block scope and the actual line where a \`let\` or \`const\` variable is declared. Accessing the variable during this window throws a \`ReferenceError\`.

\`\`\`javascript
{
  // <--- TDZ for 'developer' starts here!
  // console.log(developer); // ❌ ReferenceError: Cannot access 'developer' before initialization
  
  let developer = 'Tanish'; // <--- TDZ ends here
  console.log(developer);   // ✅ 'Tanish'
}
\`\`\`

---

## 5. Minimal, Runnable Code Examples

\`\`\`javascript
// Example 1: Block Scope vs Function Scope
function scopeDemo() {
  if (true) {
    var functionScoped = 'I leak outside this if-block';
    let blockScoped = 'I am trapped safely inside';
    const permanent = 'I am also trapped safely inside';
  }
  
  console.log(functionScoped); // ✅ Prints message!
  // console.log(blockScoped);  // ❌ ReferenceError: blockScoped is not defined
  // console.log(permanent);    // ❌ ReferenceError: permanent is not defined
}
scopeDemo();

// Example 2: The Classic Interview Loop Trap
console.log('--- The var Loop Trap ---');
for (var i = 0; i < 3; i++) {
  setTimeout(() => {
    // Because 'var i' is shared across all iterations, by the time setTimeout runs, i is 3!
    console.log('var iteration:', i); // Prints: 3, 3, 3
  }, 100);
}

console.log('--- The let Loop Solution ---');
for (let j = 0; j < 3; j++) {
  setTimeout(() => {
    // 'let' creates a fresh lexical binding for each loop iteration!
    console.log('let iteration:', j); // Prints: 0, 1, 2
  }, 100);
}

// Example 3: const with Objects and Arrays
const userConfig = {
  theme: 'dark',
  version: '1.0.0'
};

// Allowed: Modifying existing properties or adding new keys
userConfig.theme = 'midnight';
userConfig.language = 'en';
console.log(userConfig); // { theme: 'midnight', version: '1.0.0', language: 'en' }

// Not Allowed: Reassigning the reference
// userConfig = { theme: 'light' }; // ❌ TypeError: Assignment to constant variable.
\`\`\`

---

## 6. Common Mistakes & Gotchas

### Mistake 1: Assuming \`const\` makes objects immutable
\`\`\`javascript
// ❌ Dangerous assumption:
const state = { count: 0 };
state.count = 1; // Works fine! const does NOT freeze the object!

// ✅ To make an object genuinely immutable:
const frozenState = Object.freeze({ count: 0 });
// frozenState.count = 1; // Throws error in strict mode; silently fails otherwise
\`\`\`

### Mistake 2: Accidentally relying on hoisting in React helper functions
\`\`\`javascript
// ❌ Will crash at runtime if invoked before declaration:
console.log(formatCurrency(50)); // ReferenceError in TDZ!
const formatCurrency = (amt) => \`$\${amt.toFixed(2)}\`;

// ✅ Function declarations ARE hoisted:
console.log(formatScore(95)); // Works! Output: "Score: 95"
function formatScore(score) {
  return \`Score: \${score}\`;
}
\`\`\`

---

## 7. Interview Questions & Model Answers

### Q1: What is the Temporal Dead Zone (TDZ) and why does it exist in JavaScript?
**Level:** Intermediate  
**Model Answer:** The TDZ is the region of code from the start of a block until a \`let\` or \`const\` variable is declared. Accessing the variable within this zone throws a \`ReferenceError\`. It was introduced in ES6 to prevent bugs caused by accessing uninitialized variables (which \`var\` permits by returning \`undefined\`), encouraging cleaner, top-to-bottom variable initialization.  
*Follow-up:* Does hoisting still happen for \`let\` and \`const\`? (*Yes, JavaScript engine hoists the identifier into lexical memory during the creation phase, but does not initialize it until execution hits the declaration.*)

### Q2: Why did \`for (var i = 0; i < 3; i++)\` print \`3, 3, 3\` in the setTimeout example?
**Level:** Beginner  
**Model Answer:** Because \`var\` is function-scoped (or globally scoped), only a single variable \`i\` exists in memory across all iterations. When the asynchronous \`setTimeout\` callbacks finally execute from the macrotask queue, the loop has already completed and \`i\` has incremented to 3. Replacing \`var\` with \`let\` creates a new block-scoped binding of \`i\` for each iteration.  
*Follow-up:* How could you fix this using ES5 without \`let\`? (*By wrapping \`setTimeout\` in an IIFE—Immediately Invoked Function Expression—to create a closure capturing each value.*)

### Q3: What is the difference between \`Object.freeze()\` and \`const\`?
**Level:** Intermediate  
**Model Answer:** \`const\` applies to variable bindings; it prevents the variable name from being reassigned to a new memory address. However, it does not prevent mutation of the object's properties. \`Object.freeze()\` applies to the object values in memory; it makes the properties read-only and prevents new properties from being added (shallow freeze).  
*Follow-up:* Is \`Object.freeze()\` deep or shallow? (*It is shallow. Nested objects inside a frozen object can still be mutated unless recursively frozen.*)

### Q4: When should you use \`let\` vs \`const\` in a React component?
**Level:** Beginner  
**Model Answer:** Use \`const\` for 95%+ of declarations: components, props, hooks, imported modules, and derived calculations. Use \`let\` only when you have a local variable that must be reassigned, such as an accumulator in an imperative algorithm or a loop counter. For values that trigger UI re-renders, neither should be used alone—use \`useState\` instead.

### Q5: What happens if you declare a variable with neither \`var\`, \`let\`, nor \`const\`?
**Level:** Beginner  
**Model Answer:** In non-strict mode, assigning to an undeclared variable creates an accidental global property on the \`window\` object, causing pollution and silent bugs. In modern strict mode (\`'use strict'\`, standard in React and ES modules), it throws a \`ReferenceError\`.

---

## 8. Practice Tasks
1. **Task 1 (Warmup):** Refactor a legacy ES5 snippet using \`var\` and an IIFE into clean, modern ES6+ using \`const\` and \`let\`.
2. **Task 2 (Intermediate):** Write a recursive function \`deepFreeze(obj)\` that freezes an object and all of its nested child objects, preventing any deep property mutations.

---

## 9. Quick Recap
- Use \`const\` by default; switch to \`let\` only if reassignment is required. Never use \`var\`.
- \`let\` and \`const\` are strictly block-scoped and protected by the Temporal Dead Zone.
- \`const\` prevents variable reassignment, but does not prevent property mutation in objects or arrays.

---

## 10. Navigation
- **Previous Topic:** [Roadmap Overview](/learn/react/the-complete-10-phase-react-developer-roadmap-react-18-19)
- **Next Topic:** [Arrow Functions & Template Literals](/learn/react/arrow-functions-parameters-template-literals)`
          }
        ]
      }
    ]
  },

  // ──────────────────────────────────────────────────────────────────────────
  // Topic 2: Arrow Functions & Parameters
  // ──────────────────────────────────────────────────────────────────────────
  {
    name: 'JavaScript Prerequisites: Arrow Functions & Functions',
    description: 'Master arrow syntax, lexical this, default parameters, rest parameters, and template literals.',
    order: 3,
    difficulty: 'beginner',
    estimatedMinutes: 25,
    tracks: [
      {
        name: 'Deep Analysis',
        chapters: [
          {
            title: 'Arrow Functions, Lexical this, Parameters & Template Literals',
            isFreePreview: true,
            estimatedMinutes: 25,
            content: `# Arrow Functions, Lexical this, Parameters & Template Literals

> **Level:** Beginner | **Estimated Reading Time:** 25 mins | **Prerequisites:** Variables & Scoping

---

## 1. Title & Prerequisites
Functional components and hook callbacks are the foundation of modern React. In this chapter, you will master arrow functions, how they resolve \`this\` lexically, default parameters, rest parameters, and dynamic template literals.

---

## 2. Why It Matters
In React 18 & 19, almost 100% of code is written using functional components, custom hooks, and inline event callbacks. Understanding how arrow functions capture \`this\` from their enclosing lexical context resolves the classic "cannot read properties of undefined" error that troubled class component developers for years.

---

## 3. Explanation in Plain English & Real-Life Analogy
Imagine traveling abroad with an automatic language translator earpiece:
- **Traditional Function (\`function\`):** The translator resets every time you enter a new building. Inside a restaurant, it adopts the restaurant's rules; inside a bank, it adopts the bank's rules. If you do not explicitly introduce yourself (\`bind(this)\`), the staff has no idea who you are.
- **Arrow Function (\`=>\`):** The translator stays permanently tuned to your personal home frequency (lexical scope). It doesn't matter what room or building you walk into; it always knows your exact identity based on where you were when you put the earpiece on.

---

## 4. Key Concepts: Arrow Functions vs Regular Functions

| Feature | Regular Function (\`function\`) | Arrow Function (\`() => {}\`) |
| :--- | :--- | :--- |
| **\`this\` Binding** | Dynamic (determined by **how** the function is called) | **Lexical** (inherited from enclosing parent scope) |
| **Constructor Usage** | Can be invoked with \`new\` (\`new User()\`) | **Cannot** be used as a constructor (throws \`TypeError\`) |
| **\`arguments\` Object** | Has its own \`arguments\` pseudo-array | Does not have \`arguments\`; use **rest parameters** (\`...args\`) |
| **Implicit Return** | Requires explicit \`return\` statement | Supports implicit return for single expressions: \`x => x * 2\` |
| **Hoisting** | Function declarations are fully hoisted | Assigned to variables (\`const\`), thus governed by TDZ |

### Default Parameters & Rest Parameters
- **Default Parameters:** Automatically supply a fallback when an argument is \`undefined\`.
- **Rest Parameters (\`...rest\`):** Gathers all remaining arguments into a true JavaScript array (unlike the archaic \`arguments\` object).

---

## 5. Minimal, Runnable Code Examples

\`\`\`javascript
// Example 1: Syntax Variations and Implicit Return
const double = n => n * 2; // Single param: no parentheses needed
const add = (a, b) => a + b; // Implicit return of expression

// Returning an object literal implicitly requires wrapping in parentheses!
const createStudent = (name, track) => ({
  name,
  track,
  enrolledAt: new Date().toISOString()
});
console.log(createStudent('Aarav', 'React'));

// Example 2: Lexical this in Timers and Handlers
const timerService = {
  seconds: 0,
  start() {
    // Arrow function captures 'this' from start() method (which points to timerService)
    setInterval(() => {
      this.seconds++;
      // In a regular function, 'this' would be window/global, resulting in NaN!
    }, 1000);
  }
};

// Example 3: Default Parameters & Rest Operators
function logApiResponse(endpoint, status = 200, ...payloadDetails) {
  console.log(\`Endpoint: \${endpoint} | Status: \${status}\`);
  console.log('Payload Items:', payloadDetails); // True array!
}
logApiResponse('/api/v1/users', 200, 'User1', 'User2', 'AdminRole');

// Example 4: Template Literals & Multi-line strings
const user = { name: 'Priya', role: 'Frontend Lead', company: 'Swiggy' };
const badge = \`
  ====================================
  Candidate: \${user.name.toUpperCase()}
  Position:  \${user.role} (\${user.company})
  Verified:  \${true ? 'YES' : 'NO'}
  ====================================
\`;
console.log(badge);
\`\`\`

---

## 6. Common Mistakes & Gotchas

### Mistake 1: Forgetting parentheses when returning an object literal
\`\`\`javascript
// ❌ Bug: JavaScript treats curly braces as a function body block, returning undefined!
const getUser = id => { id: id, active: true };
console.log(getUser(101)); // undefined

// ✅ Fix: Wrap the object in parentheses:
const getUserFixed = id => ({ id: id, active: true });
console.log(getUserFixed(101)); // { id: 101, active: true }
\`\`\`

### Mistake 2: Using arrow functions as object methods when \`this\` is needed
\`\`\`javascript
const userProfile = {
  username: 'neha_dev',
  // ❌ Bug: Arrow function inherits 'this' from module/global scope, not userProfile!
  greet: () => \`Hi, I am \${this.username}\`,
  // ✅ Fix: Use method shorthand:
  greetCorrect() {
    return \`Hi, I am \${this.username}\`;
  }
};
\`\`\`

---

## 7. Interview Questions & Model Answers

### Q1: Why can't arrow functions be used as constructors in JavaScript?
**Level:** Intermediate  
**Model Answer:** Arrow functions lack the internal \`[[Construct]]\` method and do not have a \`prototype\` property. If you attempt to invoke an arrow function with the \`new\` keyword (e.g. \`new MyArrowFunc()\`), JavaScript will throw a \`TypeError: MyArrowFunc is not a constructor\`.

### Q2: How does \`this\` behave differently between regular functions and arrow functions?
**Level:** Beginner  
**Model Answer:** In a regular function, \`this\` is dynamically bound at call time depending on the caller (the object before the dot, the global object, or undefined in strict mode). In an arrow function, \`this\` is lexically bound: it permanently captures the \`this\` value of the enclosing execution context where the arrow function was defined.

### Q3: What is the difference between Rest parameters and the ES5 \`arguments\` object?
**Level:** Intermediate  
**Model Answer:** Rest parameters (\`...args\`) collect arguments into an actual JavaScript \`Array\` instance, allowing immediate use of methods like \`.map()\`, \`.filter()\`, and \`.reduce()\`. The ES5 \`arguments\` object is an array-like object that lacks array methods, cannot be used inside arrow functions, and includes all passed arguments rather than just the remaining ones.

### Q4: When might creating inline arrow functions inside JSX cause a performance issue?
**Level:** Intermediate  
**Model Answer:** Every time a parent component re-renders, any inline arrow function (e.g., \`onClick={() => doSomething()}\`) creates a brand-new function instance in memory. If this function is passed as a prop to a child component wrapped in \`React.memo\`, the child will detect a new reference and re-render unnecessarily, defeating the memoization.

### Q5: What is a Tagged Template Literal and where is it used in the React ecosystem?
**Level:** Advanced  
**Model Answer:** A tagged template literal allows you to parse template literals with a custom function. The tag function receives an array of string literals followed by the evaluated interpolation values. This syntax is the backbone of popular CSS-in-JS libraries like \`styled-components\` (e.g., \`styled.button\`css rules here\`\`).

---

## 8. Practice Tasks
1. **Task 1 (Warmup):** Write an arrow function \`calculateCartTotal\` that takes a tax rate default parameter of \`0.18\` and a rest parameter of item prices, returning the final taxed total formatted to 2 decimal places.
2. **Task 2 (Intermediate):** Create an object with a method that uses \`setTimeout\` and an arrow function to print a countdown without using \`.bind(this)\` or saving \`var self = this\`.

---

## 9. Quick Recap
- Arrow functions use lexical \`this\`; they never bind their own \`this\`.
- Wrap object returns in parentheses \`({ ... })\` for implicit returns.
- Rest parameters (\`...rest\`) provide real arrays; default parameters prevent \`undefined\` prop bugs.

---

## 10. Navigation
- **Previous Topic:** [ES6+ Variables & TDZ](/learn/react/es6-variable-declarations-var-vs-let-vs-const-the-temporal-dead-zone)
- **Next Topic:** [Destructuring in Depth](/learn/react/destructuring-in-depth-arrays-objects-renaming-defaults)`
          }
        ]
      }
    ]
  },

  // ──────────────────────────────────────────────────────────────────────────
  // Topic 3: Destructuring in Depth
  // ──────────────────────────────────────────────────────────────────────────
  {
    name: 'JavaScript Prerequisites: Destructuring',
    description: 'Master object and array destructuring, nested structures, property renaming, default fallbacks, and hook mechanics.',
    order: 4,
    difficulty: 'beginner',
    estimatedMinutes: 25,
    tracks: [
      {
        name: 'Deep Analysis',
        chapters: [
          {
            title: 'Destructuring in Depth: Arrays, Objects, Renaming & Defaults',
            isFreePreview: true,
            estimatedMinutes: 25,
            content: `# Destructuring in Depth: Arrays, Objects, Renaming & Defaults

> **Level:** Beginner | **Estimated Reading Time:** 25 mins | **Prerequisites:** JavaScript Objects & Arrays

---

## 1. Title & Prerequisites
Destructuring assignment is syntactic sugar that allows you to unpack values from arrays or properties from objects directly into distinct variables. In React, destructuring is everywhere: component props, \`useState\` returns, custom hooks, and API responses.

---

## 2. Why It Matters
Without destructuring, React components become bloated with repetitive \`props.user.name\`, \`props.user.email\`, and \`props.theme\` references. More importantly, understanding positional array destructuring is the exact reason \`const [count, setCount] = useState(0)\` allows you to choose your own variable names.

---

## 3. Explanation in Plain English & Real-Life Analogy
Imagine ordering an ingredients meal kit for dinner:
- **Without Destructuring:** The delivery box sits on your counter. Every time you need an onion, you walk over, open the giant box, dig through the dry ice, find the onion, and walk back.
- **With Destructuring:** As soon as the box arrives at your door, you unpack: *"I need the garlic, the tomatoes, and the olive oil right here on my cutting board."* You discard the bulky box and work only with the ingredients you need.

---

## 4. Key Concepts: Array vs Object Destructuring

| Feature | Object Destructuring | Array Destructuring |
| :--- | :--- | :--- |
| **Binding Mechanism** | Matches by **exact property name (key)** | Matches by **positional index (order)** |
| **Syntax** | \`const { name, age } = user;\` | \`const [first, second] = list;\` |
| **Renaming** | Supported: \`const { name: fullName } = user;\` | Renaming is natural (you pick the name) |
| **Default Fallbacks** | \`const { role = 'guest' } = user;\` | \`const [page = 1] = pagination;\` |
| **Skipping Elements** | N/A (keys are picked directly) | Supported via empty commas: \`const [, second] = list;\` |
| **Rest Collection** | \`const { id, ...rest } = user;\` | \`const [head, ...tail] = list;\` |

---

## 5. Minimal, Runnable Code Examples

\`\`\`javascript
// Example 1: Object Destructuring with Renaming and Defaults
const apiUser = {
  id: 'usr_981',
  user_name: 'tanish_dev',
  contact: {
    email: 'tanish@httptechnex.online'
  }
};

// Destructuring with renaming (user_name -> username) and nested extraction
const {
  user_name: username,
  contact: { email },
  role = 'student' // Default value because 'role' is undefined in apiUser
} = apiUser;

console.log(username); // 'tanish_dev'
console.log(email);    // 'tanish@httptechnex.online'
console.log(role);     // 'student'

// Example 2: Array Destructuring & Positional Assignment
const rgb = [255, 140, 0];
const [red, green, blue] = rgb;
console.log(\`R: \${red}, G: \${green}, B: \${blue}\`);

// Skipping elements
const coordinates = [12.9716, 77.5946, 920]; // lat, long, altitude
const [lat, , alt] = coordinates;
console.log(\`Lat: \${lat}, Alt: \${alt}\`);

// Example 3: Simulating React's useState Hook
function myMiniUseState(initialValue) {
  let val = initialValue;
  const setter = (newVal) => { val = newVal; };
  return [val, setter]; // Returns an array with exactly two positional items
}

const [currentTheme, setCurrentTheme] = myMiniUseState('dark');
console.log('Active theme:', currentTheme); // 'dark'

// Example 4: Function Parameter Destructuring (Standard React Props Pattern)
function renderCandidateCard({ name, skills = [], rating = 5.0 }) {
  return \`Candidate: \${name} | Skills: \${skills.join(', ')} | Rating: \${rating}\`;
}

const profile = { name: 'Kavita', skills: ['React', 'TypeScript', 'Node.js'] };
console.log(renderCandidateCard(profile));
\`\`\`

---

## 6. Common Mistakes & Gotchas

### Mistake 1: Destructuring \`undefined\` or \`null\`
\`\`\`javascript
// ❌ Crashes with TypeError: Cannot destructure property 'name' of undefined
const fetchUser = () => null;
// const { name } = fetchUser(); // 💥 CRASH!

// ✅ Safe fallback with default empty object:
const { name = 'Anonymous' } = fetchUser() || {};
console.log(name); // 'Anonymous'
\`\`\`

### Mistake 2: Confusing renaming syntax with key-value assignment
\`\`\`javascript
const options = { timeout: 3000 };
// ❌ WRONG INTENTION: You might think you are assigning default value 5000:
// const { timeout: 5000 } = options; // SyntaxError! 5000 is not a valid variable name!

// ✅ Correct Renaming:
const { timeout: requestTimeout } = options;
// ✅ Correct Default Value:
const { timeout = 5000 } = options;
// ✅ Both together:
const { timeout: requestTimeout = 5000 } = options;
\`\`\`

---

## 7. Interview Questions & Model Answers

### Q1: Why did the React team choose array destructuring instead of object destructuring for \`useState\`?
**Level:** Beginner  
**Model Answer:** Array destructuring is positional, which means developers can freely name their state variable and setter function without having to rename properties (e.g. \`const [count, setCount] = useState(0)\` and \`const [name, setName] = useState('')\`). If \`useState\` returned an object \`{ state, setState }\`, every call would require awkward renaming syntax: \`const { state: count, setState: setCount } = useState(0)\`.

### Q2: How do default values work during destructuring when a property is explicitly \`null\`?
**Level:** Intermediate  
**Model Answer:** Default values in destructuring are applied **only** when the property is strictly \`undefined\`. If a property contains \`null\`, \`false\`, \`0\`, or \`""\` (empty string), the default value is **not** used because \`null\` is considered an intentionally assigned value.

### Q3: How do you swap two variables in JavaScript without using a temporary variable?
**Level:** Beginner  
**Model Answer:** By using array destructuring: \`[a, b] = [b, a];\`. The right side evaluates to a temporary array containing the current values of \`b\` and \`a\`, and the left side unpacks them into \`a\` and \`b\` respectively.

### Q4: How does nested destructuring impact code readability in large React components?
**Level:** Intermediate  
**Model Answer:** Deeply nested destructuring (such as \`const { user: { profile: { address: { street } } } } = data;\`) can make code brittle and hard to read. Furthermore, if any intermediate object in the chain is \`null\` or \`undefined\`, the entire destructuring operation will throw a runtime error. It is often safer to use optional chaining (\`data?.user?.profile?.address?.street\`) or shallow destructuring at each layer.

---

## 8. Practice Tasks
1. **Task 1 (Warmup):** Given an API response object with nested \`data: { items: [...] }\`, destructure \`items\` into a variable named \`productList\` with a fallback of an empty array.
2. **Task 2 (Intermediate):** Write a function that accepts a configuration object and destructures optional database connection parameters (\`host\`, \`port\`, \`timeout\`) with production defaults.

---

## 9. Quick Recap
- Objects destructure by **property name**; arrays destructure by **position**.
- Rename object properties using a colon \`{ oldName: newName }\`.
- Defaults only kick in for \`undefined\`, never for \`null\`.

---

## 10. Navigation
- **Previous Topic:** [Arrow Functions & Lexical this](/learn/react/arrow-functions-lexical-this-parameters-template-literals)
- **Next Topic:** [Objects & Immutability](/learn/react/objects-memory-references-and-immutability-in-javascript)`
          }
        ]
      }
    ]
  },

  // ──────────────────────────────────────────────────────────────────────────
  // Topic 4: Objects, Memory References & Immutability
  // ──────────────────────────────────────────────────────────────────────────
  {
    name: 'JavaScript Prerequisites: Objects & Immutability',
    description: 'Master primitive vs reference types, shallow vs deep copying, Object spread, and why mutating React state fails.',
    order: 5,
    difficulty: 'intermediate',
    estimatedMinutes: 25,
    tracks: [
      {
        name: 'Deep Analysis',
        chapters: [
          {
            title: 'Objects, Memory References and Immutability in JavaScript',
            isFreePreview: true,
            estimatedMinutes: 25,
            content: `# Objects, Memory References and Immutability in JavaScript

> **Level:** Intermediate | **Estimated Reading Time:** 25 mins | **Prerequisites:** JavaScript Objects

---

## 1. Title & Prerequisites
Immutability is the foundational principle underlying React's rendering pipeline. In this chapter, you will learn the exact distinction between primitive and reference values in memory, how shallow vs deep copies work, and why mutating an object in place prevents React from re-rendering.

---

## 2. Why It Matters
The #1 most common bug reported by junior React developers is: *"I updated my state array or object, but the UI did not re-render!"* The cause is always in-place object mutation. Understanding how JavaScript stores memory references and how React uses shallow comparison (\`Object.is\`) is essential for both daily engineering and senior technical interviews.

---

## 3. Explanation in Plain English & Real-Life Analogy
Imagine a shared Google Doc versus a printed photocopy:
- **Reference Types (Shared Google Doc URL):** If you give three coworkers the URL to your Google Doc (\`const user2 = user1\`), all three share the exact same document. If one coworker changes a paragraph, all three see the change because there is only one document in the cloud.
- **React State Expectation (Photocopy):** React will only acknowledge a change if you walk into the manager's office with a **freshly printed, brand new piece of paper**. If you simply take a whiteout pen and edit the old sheet, React glances at the sheet's header reference ID, says *"This is the exact same piece of paper I already looked at"*, and refuses to update the bulletin board.

---

## 4. Key Concepts: Primitives vs Reference Types

| Characteristic | Primitive Types (\`string\`, \`number\`, \`boolean\`, \`null\`, \`undefined\`, \`symbol\`, \`bigint\`) | Reference Types (\`Object\`, \`Array\`, \`Function\`) |
| :--- | :--- | :--- |
| **Storage Location** | Stored directly in the **Stack** memory | The reference pointer is stored in the **Stack**, but the object body lives in the **Heap** |
| **Comparison** | Compared by **value**: \`'cat' === 'cat'\` is \`true\` | Compared by **memory reference address**: \`{} === {}\` is \`false\`! |
| **Copy Behavior** | Copying creates an independent value | Copying creates a second pointer to the **same heap location** |
| **Mutability** | Completely immutable (cannot modify a number in place) | Mutable by default unless cloned or frozen |

### Comparison of Cloning Techniques

| Technique | Type of Copy | Handles Nested Objects? | Handles Functions & Dates? | Performance |
| :--- | :--- | :---: | :---: | :---: |
| **Spread Operator (\`{ ...obj }\`)** | **Shallow** | ❌ Shares nested references | ✅ Keeps functions and dates | Extremely fast |
| **\`Object.assign({}, obj)\`** | **Shallow** | ❌ Shares nested references | ✅ Keeps functions and dates | Extremely fast |
| **\`JSON.parse(JSON.stringify(obj))\`** | **Deep** | ✅ Clones nested trees | ❌ Drops functions, converts Dates to strings | Slow for large objects |
| **\`structuredClone(obj)\`** (Modern JS) | **Deep** | ✅ Clones nested trees | ✅ Handles Dates, Sets, Maps; ❌ Cannot clone functions | Fast, native engine support |

---

## 5. Minimal, Runnable Code Examples

\`\`\`javascript
// Example 1: The Reference Trap
const originalUser = { id: 1, name: 'Rohan', skills: ['React'] };
const aliasedUser = originalUser; // Only copies the memory pointer!

aliasedUser.name = 'Vikram';
console.log(originalUser.name); // 'Vikram'! Original was unintentionally mutated!

// Example 2: Shallow Copy with Object Spread
const profile = {
  username: 'anita',
  settings: { theme: 'dark', notifications: true }
};

// Creating a shallow clone:
const shallowClone = { ...profile, username: 'anita_updated' };
console.log(shallowClone.username); // 'anita_updated'
console.log(profile.username);      // 'anita' (Safe!)

// The Shallow Gotcha:
shallowClone.settings.theme = 'light';
console.log(profile.settings.theme); // 'light'! The nested settings object was shared!

// Example 3: Proper Immutable Nested Update (The React Pattern)
const properlyUpdatedProfile = {
  ...profile,
  settings: {
    ...profile.settings, // Fresh copy of the nested object!
    theme: 'midnight'
  }
};
console.log(profile.settings.theme); // Still 'light' - completely isolated!

// Example 4: Modern Native Deep Cloning with structuredClone
const complexData = {
  created: new Date(),
  tags: new Set(['react', 'frontend']),
  metrics: { views: 4500 }
};

const deepClonedData = structuredClone(complexData);
deepClonedData.metrics.views = 9999;
console.log(complexData.metrics.views); // 4500 (Untouched!)
\`\`\`

---

## 6. Common Mistakes & Gotchas

### Mistake 1: Mutating React state array via push or splice
\`\`\`javascript
// ❌ WRONG in React:
const [items, setItems] = useState(['Item 1', 'Item 2']);
function addItem() {
  items.push('Item 3'); // 💥 Mutates existing array in place!
  setItems(items);      // 💥 React compares items === items (same reference) and skips render!
}

// ✅ CORRECT:
function addItemFixed() {
  setItems(prevItems => [...prevItems, 'Item 3']); // Brand new array reference!
}
\`\`\`

### Mistake 2: Attempting to deep-clone objects containing functions with JSON methods
\`\`\`javascript
const userActions = {
  id: 10,
  logIn: () => console.log('Logged in')
};
const brokenCopy = JSON.parse(JSON.stringify(userActions));
console.log(brokenCopy.logIn); // undefined! JSON serialization completely strips functions!
\`\`\`

---

## 7. Interview Questions & Model Answers

### Q1: Why does React require state to be treated as immutable?
**Level:** Intermediate  
**Model Answer:** React relies on shallow reference equality checks (\`Object.is(prev, next)\`) for performance. If developers mutate objects in place, the reference address does not change, meaning React cannot detect that an update occurred and will skip re-rendering. Furthermore, immutability enables predictable time-travel debugging, concurrency, and undo/redo capabilities.

### Q2: What is the difference between shallow copy and deep copy?
**Level:** Beginner  
**Model Answer:** A shallow copy duplicates only the top-level properties of an object; any nested objects or arrays retain their original memory references and are shared between the copies. A deep copy recursively duplicates every nested object, ensuring complete memory isolation across all levels.

### Q3: Why does \`{} === {}\` evaluate to \`false\` in JavaScript?
**Level:** Beginner  
**Model Answer:** In JavaScript, objects are reference types. The strict equality operator (\`===\`) compares the memory addresses (pointers) of objects, not their internal properties. Since each object literal \`{}\` allocates a unique block in Heap memory with its own distinct memory address, the comparison evaluates to \`false\`.

### Q4: When should you use \`structuredClone()\` vs the spread operator \`{ ...obj }\`?
**Level:** Intermediate  
**Model Answer:** Use the spread operator for standard, shallow state updates (top-level properties or 1-level deep updates), which is faster and idiomatic in React. Use \`structuredClone()\` when dealing with complex, deeply nested data structures (such as tree structures or objects containing Sets, Maps, and Dates) that require true memory isolation.

---

## 8. Practice Tasks
1. **Task 1 (Warmup):** Write an immutable function that updates a student's score in an array of student objects without mutating the original array or the modified student object.
2. **Task 2 (Intermediate):** Implement an immutable nested update function that changes the city inside \`user.company.address.city\` using the spread operator.

---

## 9. Quick Recap
- Primitives are stored by value; objects are stored by reference.
- Object spread (\`{ ...obj }\`) creates only a shallow copy.
- Never mutate state in place in React; always return a newly constructed object or array reference.

---

## 10. Navigation
- **Previous Topic:** [Destructuring in Depth](/learn/react/destructuring-in-depth-arrays-objects-renaming-defaults)
- **Next Topic:** [Array Methods for UI Pipelines](/learn/react/array-methods-for-ui-pipelines-map-filter-reduce-find-some-every)`
          }
        ]
      }
    ]
  },

  // ──────────────────────────────────────────────────────────────────────────
  // Topic 5: Array Methods Pipeline
  // ──────────────────────────────────────────────────────────────────────────
  {
    name: 'JavaScript Prerequisites: Array Methods Pipeline',
    description: 'Master map, filter, reduce, find, some, every, method chaining, and pure UI data transformations.',
    order: 6,
    difficulty: 'beginner',
    estimatedMinutes: 25,
    tracks: [
      {
        name: 'Deep Analysis',
        chapters: [
          {
            title: 'Array Methods for UI Pipelines: map, filter, reduce, find, some & every',
            isFreePreview: true,
            estimatedMinutes: 25,
            content: `# Array Methods for UI Pipelines: map, filter, reduce, find, some & every

> **Level:** Beginner | **Estimated Reading Time:** 25 mins | **Prerequisites:** JavaScript Arrays & Arrow Functions

---

## 1. Title & Prerequisites
Transforming arrays of data into rendered UI components is the core activity of everyday React development. In this chapter, you will master functional array methods: \`map\`, \`filter\`, \`reduce\`, \`find\`, \`some\`, and \`every\`, along with method chaining.

---

## 2. Why It Matters
In React JSX, imperative loops like \`for\` and \`while\` cannot be written inline inside elements. Instead, declarative, pure array transformations are used. In frontend machine-coding rounds, interviewers evaluate whether you can cleanly chain array operations to filter, sort, and calculate aggregations without mutating source data.

---

## 3. Explanation in Plain English & Real-Life Analogy
Imagine an automated fruit packing factory:
- **\`map()\` (The Labeling Station):** Takes 100 apples and sticks a price tag on every single apple. You still have 100 apples, but each one has been transformed.
- **\`filter()\` (The Quality Inspector):** Discards bruised apples. You receive a smaller box containing only the pristine apples that pass the test.
- **\`reduce()\` (The Scale & Receipt Printer):** Takes all the apples and calculates a single total weight and invoice sum.
- **\`find()\` (The Tracker):** Searches for the first apple labeled with serial number #402. As soon as it spots it, it hands it to you and stops looking.
- **\`some()\` & \`every()\` (The Quality Checkers):** \`some\` asks *"Is at least one apple organic?"* while \`every\` asks *"Are all 100 apples washed and inspected?"*.

---

## 4. Key Concepts: The React Developer's Array Toolkit

| Method | What It Returns | Mutates Original? | Common React Use Case |
| :--- | :--- | :---: | :--- |
| **\`map()\`** | Brand new array of transformed elements | **No** | Transforming raw data arrays into JSX elements (\`<li>\`, \`<Card />\`). |
| **\`filter()\`** | Brand new array containing elements matching condition | **No** | Live search bars, status toggles, deleting items by ID. |
| **\`reduce()\`** | Single accumulated value (number, object, or array) | **No** | Calculating shopping cart totals, grouping items by category. |
| **\`find()\`** | First matching element, or \`undefined\` | **No** | Selecting a single active item or detail view by its ID. |
| **\`findIndex()\`**| Index of first match, or \`-1\` | **No** | Locating an item position before updating. |
| **\`some()\`** | Boolean (\`true\` if $\\ge 1$ matches) | **No** | Checking if any cart items are out of stock to disable Checkout button. |
| **\`every()\`** | Boolean (\`true\` if all match) | **No** | Form validation: checking if all required inputs are valid. |

---

## 5. Minimal, Runnable Code Examples

\`\`\`javascript
const catalog = [
  { id: 'p1', title: 'Ergonomic Chair', price: 250, category: 'Furniture', inStock: true },
  { id: 'p2', title: '4K Monitor', price: 400, category: 'Electronics', inStock: true },
  { id: 'p3', title: 'Mechanical Keyboard', price: 120, category: 'Electronics', inStock: false },
  { id: 'p4', title: 'Desk Mat', price: 30, category: 'Accessories', inStock: true },
];

// 1. filter(): Get only in-stock electronics
const availableElectronics = catalog.filter(
  item => item.category === 'Electronics' && item.inStock
);
console.log('Available Electronics:', availableElectronics);

// 2. map(): Generate formatted display strings
const productListings = catalog.map(item => \`\${item.title} (\$\${item.price})\`);
console.log(productListings);

// 3. reduce(): Calculate total value of in-stock inventory
const totalInventoryValue = catalog.reduce((runningTotal, item) => {
  return item.inStock ? runningTotal + item.price : runningTotal;
}, 0); // Always provide the initial value (0)!
console.log(\`Total Inventory: $\${totalInventoryValue}\`);

// 4. Method Chaining Pipeline: Clean and Declarative!
const discountedElectronics = catalog
  .filter(item => item.category === 'Electronics' && item.inStock)
  .map(item => ({
    ...item,
    price: item.price * 0.9, // 10% discount applied immutably
    badge: 'ON SALE'
  }));
console.log('Discounted Pipeline:', discountedElectronics);

// 5. some() and every()
const hasOutOfStockItems = catalog.some(item => !item.inStock);
console.log('Any item out of stock?', hasOutOfStockItems); // true

const areAllItemsPriced = catalog.every(item => item.price > 0);
console.log('Are all items priced?', areAllItemsPriced); // true
\`\`\`

---

## 6. Common Mistakes & Gotchas

### Mistake 1: Forgetting to return a value inside \`map()\`
\`\`\`javascript
// ❌ Bug: Arrow function with curly braces requires explicit return!
const titles = catalog.map(item => {
  item.title; // Missing return keyword!
});
console.log(titles); // [undefined, undefined, undefined, undefined]

// ✅ Fix: Use concise body or explicit return:
const titlesFixed = catalog.map(item => item.title);
\`\`\`

### Mistake 2: Forgetting the initial accumulator in \`reduce()\`
\`\`\`javascript
// ❌ Bug: If initial value is omitted, reduce uses the FIRST element as initial accumulator!
const expenses = [{ amt: 50 }, { amt: 100 }];
const total = expenses.reduce((sum, item) => sum + item.amt);
console.log(total); // "[object Object]100" (String concatenation bug!)

// ✅ Fix: Always provide the initial accumulator:
const totalFixed = expenses.reduce((sum, item) => sum + item.amt, 0);
console.log(totalFixed); // 150
\`\`\`

---

## 7. Interview Questions & Model Answers

### Q1: What is the difference between \`map()\` and \`forEach()\`?
**Level:** Beginner  
**Model Answer:** \`map()\` is a pure function that returns a brand-new array containing the transformed results of calling a callback on each element, leaving the original array intact. \`forEach()\` executes a callback on each element for side effects and always returns \`undefined\`. In React JSX, \`map()\` is used to render elements because JSX requires an expression that evaluates to a value.

### Q2: Why must functions passed to \`map()\` in React be pure?
**Level:** Intermediate  
**Model Answer:** In React, rendering must be a pure calculation with no side effects. If a \`map()\` callback mutates external variables or modifies data objects in place, concurrent rendering in React 18/19 or double-invocations in \`StrictMode\` will trigger race conditions, stale UI snapshots, and hard-to-reproduce bugs.

### Q3: How do you group an array of objects by a property using \`reduce()\`?
**Level:** Intermediate  
**Model Answer:** By initializing the accumulator as an empty object \`{}\`. Inside the reducer callback, check if the key exists on the accumulator; if not, initialize it to an empty array \`[]\`, then push the current element into that key's array, and return the accumulator.

### Q4: What happens if you call \`filter()\` on an empty array?
**Level:** Beginner  
**Model Answer:** It returns a brand-new, empty array \`[]\`. It does not throw an error, and the callback function is never invoked.

---

## 8. Practice Tasks
1. **Task 1 (Warmup):** Write an immutable pipeline that takes an array of numbers, filters out odd numbers, doubles the remaining even numbers, and returns their sum.
2. **Task 2 (Intermediate):** Given an array of customer transactions, use \`reduce()\` to calculate total spent per customer ID, returning an object mapping \`{ customerId: totalSpent }\`.

---

## 9. Quick Recap
- Use \`map()\` to transform data into JSX.
- Use \`filter()\` to delete or filter items immutably.
- Always provide an initial value (e.g. \`0\` or \`{}\`) to \`reduce()\`.

---

## 10. Navigation
- **Previous Topic:** [Objects & Immutability](/learn/react/objects-memory-references-and-immutability-in-javascript)
- **Next Topic:** [Closures & Lexical Scoping](/learn/react/closures-lexical-scoping-and-react-hooks)`
          }
        ]
      }
    ]
  }
];

module.exports = phase0_part1;
