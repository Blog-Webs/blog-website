// Phase 1: Part 2 - State, Events, Forms, Composition & Checkpoint (Topics 19 - 25)
const phase1_part2 = [
  // ──────────────────────────────────────────────────────────────────────────
  // Topic 19: SyntheticEvent System & Event Handling
  // ──────────────────────────────────────────────────────────────────────────
  {
    name: 'React Fundamentals: Events & SyntheticEvents',
    description: 'Master SyntheticEvent cross-browser normalization, root event delegation, event pooling deprecation, and handlers.',
    order: 20,
    difficulty: 'intermediate',
    estimatedMinutes: 25,
    tracks: [
      {
        name: 'Deep Analysis',
        chapters: [
          {
            title: 'SyntheticEvent System and Event Handling in React',
            isFreePreview: true,
            estimatedMinutes: 25,
            content: `# SyntheticEvent System and Event Handling in React

> **Level:** Intermediate | **Estimated Reading Time:** 25 mins | **Prerequisites:** JSX & Functional Components

---

## 1. Title & Prerequisites
Handling user clicks, keyboard typing, and form submissions in React is powered by the **SyntheticEvent** system. In this chapter, you will learn how React wraps native browser events, how root-level event delegation works, why event pooling was deprecated in React 17, and how to pass arguments cleanly to handlers.

---

## 2. Why It Matters
Browser differences between Safari, Chrome, and Firefox can cause inconsistent event behaviors (such as different property names for mouse buttons or modifier keys). React normalizes these differences into a single, unified SyntheticEvent interface. In technical interviews, explaining how React uses event delegation rather than attaching individual listeners to 10,000 DOM nodes demonstrates deep architectural knowledge.

---

## 3. Explanation in Plain English & Real-Life Analogy
Imagine an apartment building with 100 residents:
- **Native DOM Without Delegation:** Every single apartment door has its own security guard stationed outside (100 security guards). It consumes immense budget and memory.
- **React Root Event Delegation:** There is only **one security guard stationed at the front main lobby door** (\`#root\`). When a visitor arrives for Apartment 4B, the visitor walks through the lobby. The front guard checks their badge (the event bubbles up to the root container), verifies who they are looking for (\`e.target\`), and directs the event to Apartment 4B's handler.

---

## 4. Key Concepts: SyntheticEvent vs Native DOM Events

| Feature | Native Browser Event | React SyntheticEvent |
| :--- | :--- | :--- |
| **Listener Attachment** | Attached directly to each individual target DOM element | Attached once to the **root container** (\`#root\`) via event delegation |
| **Cross-Browser Consistency**| Inconsistent across Safari, Firefox, Chrome | **100% normalized** across all browsers and platforms |
| **Naming Convention** | Lowercase: \`onclick\`, \`onchange\`, \`onsubmit\` | **camelCase**: \`onClick\`, \`onChange\`, \`onSubmit\` |
| **Handler Type** | String or function reference | **Must be a function reference**: \`onClick={handleClick}\` |
| **Preventing Defaults** | Can return \`false\` in inline HTML | Must explicitly call **\`e.preventDefault()\`** |
| **Event Pooling** | N/A | **Deprecated & Removed** in React 17+ (events are no longer wiped!) |

---

## 5. Minimal, Runnable Code Examples

\`\`\`jsx
import React, { useState } from 'react';

export function EventDemo() {
  const [clickPosition, setClickPosition] = useState({ x: 0, y: 0 });

  // 1. Standard Event Handler with SyntheticEvent parameter
  const handleContainerClick = (e) => {
    // e is a normalized React SyntheticEvent wrapper
    console.log('Event Type:', e.type);
    console.log('Native Event:', e.nativeEvent); // Access native browser event
    setClickPosition({ x: e.clientX, y: e.clientY });
  };

  // 2. Passing custom arguments to event handlers
  const handleItemSelect = (itemId, itemName, e) => {
    e.stopPropagation(); // Prevents event from bubbling to container!
    console.log(\`Selected Item #\${itemId}: \${itemName}\`);
  };

  return (
    <div 
      onClick={handleContainerClick}
      className="p-8 bg-slate-900 border border-slate-800 rounded-2xl text-white cursor-crosshair"
    >
      <h3 className="font-bold text-lg mb-2">Interactive Event Surface</h3>
      <p className="text-xs text-slate-400 mb-4">
        Last Click Position: X: {clickPosition.x}, Y: {clickPosition.y}
      </p>

      {/* Passing arguments via inline arrow function */}
      <button
        onClick={(e) => handleItemSelect(42, 'Pro Membership', e)}
        className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-xl text-sm"
      >
        Select Pro Item (Stops Propagation)
      </button>
    </div>
  );
}
\`\`\`

---

## 6. Common Mistakes & Gotchas

### Mistake 1: Invoking the function immediately inside JSX instead of passing reference
\`\`\`jsx
// ❌ WRONG: Invokes deleteUser() immediately during RENDER, causing infinite re-render loops!
<button onClick={deleteUser(user.id)}>Delete</button>

// ✅ CORRECT: Pass an arrow function that calls deleteUser when clicked:
<button onClick={() => deleteUser(user.id)}>Delete</button>

// ✅ OR if no arguments are needed:
<button onClick={handleClick}>Click</button>
\`\`\`

---

## 7. Interview Questions & Model Answers

### Q1: What is a SyntheticEvent in React?
**Level:** Beginner  
**Model Answer:** A SyntheticEvent is a cross-browser wrapper around the browser’s native event object. It adheres to the W3C event specification and normalizes event properties and behaviors across different browsers and operating systems, ensuring consistent event handling regardless of where the application runs.

### Q2: Where does React attach event listeners in the DOM tree?
**Level:** Advanced  
**Model Answer:** Prior to React 17, React attached event listeners to the global \`document\` node. Since React 17 (and continuing through React 18 & 19), React attaches all delegated event listeners to the **root DOM container node** where your React tree is mounted (e.g. \`document.getElementById('root')\`). This change made it safe to nest multiple React roots or embed React inside non-React host pages without event collisions.

### Q3: What was "Event Pooling" in React, and why was it removed in React 17?
**Level:** Intermediate  
**Model Answer:** In React 16 and earlier, React reused (pooled) SyntheticEvent objects across different events to minimize garbage collection overhead. Once an event handler executed, the event object’s properties were wiped to \`null\`, meaning accessing \`e.target\` inside an asynchronous callback (\`setTimeout\`) threw an error unless you called \`e.persist()\`. React 17 completely removed event pooling because modern JavaScript engines optimize garbage collection efficiently, eliminating the confusion.

---

## 8. Practice Tasks
1. **Task 1 (Warmup):** Build a card that displays the user's cursor coordinates (\`e.clientX\`, \`e.clientY\`) as they move their mouse across an active zone.
2. **Task 2 (Intermediate):** Implement a nested list where clicking a child item triggers its own handler while stopping event propagation to the parent container.

---

## 9. Quick Recap
- React uses camelCase event handlers (\`onClick\`, \`onSubmit\`).
- Always pass a function reference; do not invoke it immediately in JSX.
- Event pooling is dead in React 17, 18, and 19.

---

## 10. Navigation
- **Previous Topic:** [Rendering Lists & Keys](/learn/react/rendering-lists-and-the-critical-role-of-key)
- **Next Topic:** [State Management with useState](/learn/react/state-management-with-usestate-and-batching)`
          }
        ]
      }
    ]
  },

  // ──────────────────────────────────────────────────────────────────────────
  // Topic 20: State Management with useState
  // ──────────────────────────────────────────────────────────────────────────
  {
    name: 'React Fundamentals: useState & Batching',
    description: 'Master useState mechanics, component memory, functional state updates, and automatic batching in React 18 and 19.',
    order: 21,
    difficulty: 'intermediate',
    estimatedMinutes: 30,
    tracks: [
      {
        name: 'Deep Analysis',
        chapters: [
          {
            title: 'State Management with useState and Automatic Batching',
            isFreePreview: true,
            estimatedMinutes: 30,
            content: `# State Management with useState and Automatic Batching

> **Level:** Intermediate | **Estimated Reading Time:** 30 mins | **Prerequisites:** Functional Components & Closures

---

## 1. Title & Prerequisites
State is a component's personal memory. In this chapter, you will master the \`useState\` hook, how state updates trigger re-renders, why state updates are asynchronous, the power of **functional state updates** (\`setCount(c => c + 1)\`), and **Automatic Batching** in React 18 & 19.

---

## 2. Why It Matters
Understanding that setting state does **not** immediately change the variable in the current line of code is the ultimate watershed moment for React developers. Interviewers love output-prediction questions involving consecutive \`setCount\` calls to test if you grasp state snapshots and batching.

---

## 3. Explanation in Plain English & Real-Life Analogy
Imagine placing an order at a drive-thru window:
- **Calling \`setState\`:** You speak into the microphone: *"Please add fries and a drink to my order."* Calling \`setState\` does **not** materialize the hot fries in your hands that exact second. It queues a request with the kitchen.
- **The Re-render:** The kitchen packages the meal and hands you the fresh tray at the second window (the component re-renders with fresh state values).
- **Automatic Batching:** If you say *"Add fries"*, then 1 second later say *"Add a drink"*, and *"Add ketchup"*, the kitchen doesn't hand you three separate trays one by one. They assemble all three items onto **one single tray** and hand it to you in one trip (a single re-render).

---

## 4. Key Concepts: useState & State Snapshots

\`\`\`jsx
const [state, setState] = useState(initialValue);
\`\`\`

### 1. State is a Snapshot
A component’s render is a photograph of the UI at a specific point in time. Props, event handlers, and state variables are calculated using the state values from **that specific snapshot**.

\`\`\`javascript
const [count, setCount] = useState(0);

function handleClick() {
  setCount(count + 1);
  console.log(count); // ⚠️ STILL LOGS 0! The current snapshot's value does not change!
}
\`\`\`

### 2. Functional State Updates
If an update depends on the previous state value, you must pass an updater function:

\`\`\`javascript
setCount(prevCount => prevCount + 1);
\`\`\`

### 3. Automatic Batching (React 18 & 19)

| Environment | React 17 & Earlier | React 18 & 19 |
| :--- | :--- | :--- |
| **React Event Handlers** (\`onClick\`) | Batched into 1 re-render | **Batched** into 1 re-render |
| **Promises** (\`.then\`, \`await\`) | ❌ Multiple renders (1 per state call) | **Batched** into 1 re-render |
| **Timers** (\`setTimeout\`) | ❌ Multiple renders (1 per state call) | **Batched** into 1 re-render |
| **Native Listeners** | ❌ Multiple renders (1 per state call) | **Batched** into 1 re-render |

---

## 5. Minimal, Runnable Code Examples

\`\`\`jsx
import React, { useState } from 'react';

export function CounterDemo() {
  const [count, setCount] = useState(0);

  // Consecutive static updates vs Functional updates:
  const handleBuggyIncrement = () => {
    // Both read count as 0 from current snapshot: 0 + 1 = 1!
    setCount(count + 1);
    setCount(count + 1);
    // Result: count only increases by 1!
  };

  const handleCorrectIncrement = () => {
    // Reads the pending state queue sequentially:
    setCount(prev => prev + 1); // 0 -> 1
    setCount(prev => prev + 1); // 1 -> 2
    // Result: count increases by 2!
  };

  // Lazy Initial State (Only runs once on mount, saving CPU cycles!)
  const [heavyData] = useState(() => {
    console.log('Calculating expensive initial value...');
    return Array.from({ length: 50 }, (_, i) => \`Item \${i + 1}\`);
  });

  return (
    <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl max-w-sm mx-auto text-white">
      <h3 className="text-2xl font-bold font-mono text-center text-cyan-400">{count}</h3>
      
      <div className="mt-4 flex gap-2">
        <button
          onClick={handleBuggyIncrement}
          className="flex-1 py-2 bg-rose-500/20 text-rose-300 border border-rose-500/40 rounded-xl text-xs font-bold"
        >
          +1 (Static Bug)
        </button>
        <button
          onClick={handleCorrectIncrement}
          className="flex-1 py-2 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded-xl text-xs font-bold"
        >
          +2 (Functional)
        </button>
      </div>
    </div>
  );
}
\`\`\`

---

## 6. Common Mistakes & Gotchas

### Mistake 1: Passing an expensive calculation directly into useState
\`\`\`javascript
// ❌ WRONG: recalculateHeavyList() executes on EVERY single component re-render!
const [list, setList] = useState(recalculateHeavyList());

// ✅ CORRECT: Pass an initializer function (Lazy initialization); executes ONLY on initial mount:
const [list, setList] = useState(() => recalculateHeavyList());
\`\`\`

---

## 7. Interview Questions & Model Answers

### Q1: What is the output of three consecutive \`setCount(count + 1)\` calls within the same event handler?
**Level:** Beginner  
**Model Answer:** The count increases by only **1**, not 3. In that render snapshot, the value of \`count\` is fixed (e.g. \`0\`). Each \`setCount(count + 1)\` call requests React to set state to \`0 + 1 = 1\`. Because React batches these requests, the component re-renders once with \`count = 1\`. To increment by 3, you must use functional updates: \`setCount(c => c + 1)\`.

### Q2: What is Automatic Batching in React 18 and 19?
**Level:** Intermediate  
**Model Answer:** Automatic batching is React's optimization where multiple state updates are grouped into a single re-render pass to prevent unnecessary visual layout calculations. In React 17, batching only occurred inside React synthetic event handlers. In React 18 & 19, automatic batching is universal, applying to asynchronous operations, Promises, \`setTimeout\`, and native event listeners out of the box.

### Q3: When should you use a function as the initial value in \`useState\`?
**Level:** Intermediate  
**Model Answer:** You should pass a function (\`useState(() => compute())\`) when the initial state calculation is computationally expensive (such as parsing large JSON files from \`localStorage\` or running complex mathematical algorithms). Passing a function ensures the calculation is executed **lazily only once** during the initial component mount, rather than on every subsequent re-render.

---

## 8. Practice Tasks
1. **Task 1 (Warmup):** Build a counter with "+1", "+5", and "Reset" buttons using functional state updates.
2. **Task 2 (Intermediate):** Implement an undoable counter that tracks a history array of past values in state.

---

## 9. Quick Recap
- State updates do not mutate the current snapshot; they schedule a re-render.
- Always use \`setVal(prev => prev + 1)\` when the new state depends on the previous.
- React 18 & 19 automatically batch state updates across all contexts.

---

## 10. Navigation
- **Previous Topic:** [SyntheticEvents & Event Handling](/learn/react/syntheticevent-system-and-event-handling)
- **Next Topic:** [Controlled vs Uncontrolled Components](/learn/react/controlled-vs-uncontrolled-components-in-react)`
          }
        ]
      }
    ]
  },

  // ──────────────────────────────────────────────────────────────────────────
  // Topic 21: Controlled vs Uncontrolled Components
  // ──────────────────────────────────────────────────────────────────────────
  {
    name: 'React Fundamentals: Forms & Inputs',
    description: 'Master single source of truth forms, controlled inputs, uncontrolled inputs with useRef, and multi-field validation.',
    order: 22,
    difficulty: 'intermediate',
    estimatedMinutes: 25,
    tracks: [
      {
        name: 'Deep Analysis',
        chapters: [
          {
            title: 'Controlled vs Uncontrolled Components in React',
            isFreePreview: true,
            estimatedMinutes: 25,
            content: `# Controlled vs Uncontrolled Components in React

> **Level:** Intermediate | **Estimated Reading Time:** 25 mins | **Prerequisites:** useState Hook & JSX

---

## 1. Title & Prerequisites
Form management is a critical requirement of production web apps. In this chapter, you will master the difference between **Controlled** and **Uncontrolled** form components, when to use each, and how to manage multi-input forms with a single state object.

---

## 2. Why It Matters
Handling user input cleanly is a core evaluation metric in interview machine-coding rounds. Interviewers evaluate whether you can build validated, accessible forms with controlled state without causing unnecessary re-renders.

---

## 3. Explanation in Plain English & Real-Life Analogy
Imagine taking notes in a conference:
- **Uncontrolled Component (Traditional Paper Notebook):** The attendee writes notes on their own paper pad. You (the speaker) have no idea what they wrote until the end of the day when you collect and read their notebook (accessing \`inputRef.current.value\` on form submission). The DOM holds its own internal state.
- **Controlled Component (Live Shared Screen):** Every letter the attendee types on their keyboard is instantly sent to the presenter's computer, validated, and echoed back onto the projector screen. React is the single source of truth for every keystroke.

---

## 4. Key Concepts: Controlled vs Uncontrolled Comparison

| Feature | Controlled Component | Uncontrolled Component |
| :--- | :--- | :--- |
| **Source of Truth** | **React State** (\`useState\`) | **The Browser DOM Node** |
| **Data Access** | Instant access at any time via state variable | Accessed on-demand via **\`useRef\`** or \`FormData\` |
| **Value Binding** | Bound via \`value={state}\` and \`onChange\` | Uses **\`defaultValue\`** (no \`value\` prop!) |
| **Instant Validation** | Trivial (validate on every keystroke) | Harder (requires manual event listeners or form submit) |
| **Performance** | Triggers component re-render on every keystroke | Zero re-renders while typing |
| **Common Use Case** | 90%+ of React forms (search, dynamic validation) | File inputs (\`<input type="file" />\`) or heavy legacy integrations |

---

## 5. Minimal, Runnable Code Examples

\`\`\`jsx
import React, { useState, useRef } from 'react';

// 1. Controlled Form Handling Multiple Fields with One State Object
export function ControlledRegistrationForm() {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    tier: 'pro'
  });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    // Computed property name update:
    setFormData(prev => ({ ...prev, [name]: value }));

    // Instant validation:
    if (name === 'username' && value.length > 0 && value.length < 3) {
      setError('Username must be at least 3 characters');
    } else {
      setError('');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Submitted Controlled Data:', formData);
  };

  return (
    <form onSubmit={handleSubmit} className="p-6 bg-slate-900 rounded-2xl max-w-md mx-auto text-white space-y-4">
      <h3 className="font-bold text-lg">Controlled Account Setup</h3>

      <div>
        <label className="text-xs text-slate-400 block mb-1">Username</label>
        <input
          type="text"
          name="username"
          value={formData.username}
          onChange={handleChange}
          className="w-full px-3 py-2 bg-slate-800 rounded-xl border border-slate-700 text-sm focus:border-cyan-400"
        />
        {error && <p className="text-xs text-rose-400 mt-1">{error}</p>}
      </div>

      <div>
        <label className="text-xs text-slate-400 block mb-1">Email</label>
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          className="w-full px-3 py-2 bg-slate-800 rounded-xl border border-slate-700 text-sm focus:border-cyan-400"
        />
      </div>

      <button type="submit" className="w-full py-2 bg-cyan-500 text-slate-950 font-bold rounded-xl text-sm">
        Register Account
      </button>
    </form>
  );
}

// 2. Uncontrolled Component with useRef (Essential for File Inputs!)
export function UncontrolledFileInput() {
  const fileInputRef = useRef(null);

  const handleUpload = (e) => {
    e.preventDefault();
    const uploadedFile = fileInputRef.current.files[0];
    if (uploadedFile) {
      alert(\`Ready to upload: \${uploadedFile.name} (\${uploadedFile.size} bytes)\`);
    }
  };

  return (
    <form onSubmit={handleUpload} className="p-4 bg-slate-900 rounded-xl text-white mt-4">
      {/* File inputs in HTML are ALWAYS uncontrolled in React! */}
      <input type="file" ref={fileInputRef} className="text-xs text-slate-300" />
      <button type="submit" className="ml-2 px-3 py-1 bg-slate-800 rounded text-xs">Upload</button>
    </form>
  );
}
\`\`\`

---

## 6. Common Mistakes & Gotchas

### Mistake: Switching an input from Uncontrolled to Controlled at runtime
\`\`\`jsx
// ❌ WRONG: initial state is undefined, causing React warning:
// "A component is changing an uncontrolled input to be controlled."
const [userText, setUserText] = useState(); // undefined!
return <input value={userText} onChange={e => setUserText(e.target.value)} />;

// ✅ CORRECT: Always initialize controlled input state with an empty string ('')!
const [userTextFixed, setUserTextFixed] = useState('');
\`\`\`

---

## 7. Interview Questions & Model Answers

### Q1: What is the primary difference between a controlled and uncontrolled component?
**Level:** Beginner  
**Model Answer:** In a controlled component, form input data is handled directly by React state (\`value\` and \`onChange\`), making React the single source of truth for the input's current value. In an uncontrolled component, form data is handled directly by the browser DOM itself, and values are queried on demand using a React ref (\`useRef\`) or native form submission.

### Q2: Why is \`<input type="file" />\` always an uncontrolled component in React?
**Level:** Intermediate  
**Model Answer:** Because file inputs are read-only in the browser for security reasons: JavaScript cannot programmatically set the \`value\` attribute of a file input to an arbitrary local file path. Therefore, React cannot control its value via state, making it inherently an uncontrolled component accessed via \`useRef\`.

### Q3: How do you handle multiple input fields in a controlled form without writing separate \`useState\` hooks for each field?
**Level:** Intermediate  
**Model Answer:** By storing form data in a single state object (e.g. \`{ username: '', email: '', password: '' }\`) and attaching a single change handler that uses ES6 computed property names based on the input's \`name\` attribute: \`setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))\`.

---

## 8. Practice Tasks
1. **Task 1 (Warmup):** Build a controlled input that forces all typed characters to automatically convert to uppercase in real time.
2. **Task 2 (Intermediate):** Implement a credit card number input that automatically inserts a space every 4 digits and prevents typing non-numeric characters.

---

## 9. Quick Recap
- Controlled components store input values in React state.
- Always initialize controlled inputs with \`''\` (never \`undefined\` or \`null\`).
- File inputs are always uncontrolled.

---

## 10. Navigation
- **Previous Topic:** [useState & Automatic Batching](/learn/react/state-management-with-usestate-and-automatic-batching)
- **Next Topic:** [Lifting State Up](/learn/react/lifting-state-up-and-one-way-data-flow)`
          }
        ]
      }
    ]
  },

  // ──────────────────────────────────────────────────────────────────────────
  // Topic 22: Lifting State Up & One-Way Data Flow
  // ──────────────────────────────────────────────────────────────────────────
  {
    name: 'React Fundamentals: Lifting State Up',
    description: 'Master unidirectional data flow, sharing state between sibling components, passing callbacks, and avoiding prop drilling.',
    order: 23,
    difficulty: 'beginner',
    estimatedMinutes: 25,
    tracks: [
      {
        name: 'Deep Analysis',
        chapters: [
          {
            title: 'Lifting State Up and One-Way Data Flow',
            isFreePreview: true,
            estimatedMinutes: 25,
            content: `# Lifting State Up and One-Way Data Flow

> **Level:** Beginner | **Estimated Reading Time:** 25 mins | **Prerequisites:** Props & useState

---

## 1. Title & Prerequisites
In React, data flows strictly in one direction: down from parent to child via props. In this chapter, you will master the pattern of **"Lifting State Up"** to share data between sibling components, passing callback functions down, and previewing how to avoid excessive "prop drilling".

---

## 2. Why It Matters
When two sibling components need to reflect the same changing data (for example, a Temperature Input in Celsius and another in Fahrenheit, or a Search Bar and a Search Results Table), novices often try to synchronize two independent states. React's architecture requires identifying the **closest common ancestor** and holding the state there.

---

## 3. Explanation in Plain English & Real-Life Analogy
Imagine two siblings sharing a Netflix account:
- If both siblings buy separate subscription cards, they end up paying double and their watch history is desynchronized.
- Instead, they "lift the subscription up" to their **parent**. The parent holds the single master family account (the common ancestor). The parent passes individual profile logins down to each sibling (props). When a sibling wants to update billing info, they ask the parent (callback function).

---

## 4. Key Concepts: The Flow of State

\`\`\`
                +-----------------------------+
                |       COMMON PARENT         |
                |   holds state: [query, set] |
                +-----------------------------+
                        /              \
         passes query  /                \ passes setQuery
         as prop      /                  \ callback prop
                     v                    v
      +----------------------+    +------------------------+
      | SIBLING A: SearchBar |    | SIBLING B: ResultsList |
      +----------------------+    +------------------------+
\`\`\`

---

## 5. Minimal, Runnable Code Examples

\`\`\`jsx
import React, { useState } from 'react';

// Sibling A: Input Component (receives value and callback)
function TemperatureInput({ scale, temperature, onTemperatureChange }) {
  return (
    <div className="flex-1 p-4 bg-slate-800 rounded-xl">
      <label className="text-xs text-slate-400 block mb-1">
        Degrees in {scale === 'c' ? 'Celsius' : 'Fahrenheit'}:
      </label>
      <input
        type="number"
        value={temperature}
        onChange={(e) => onTemperatureChange(e.target.value)}
        className="w-full px-3 py-2 bg-slate-900 rounded-lg border border-slate-700 text-white font-mono"
      />
    </div>
  );
}

// Common Parent: Manages the Single Source of Truth!
export function TemperatureConverter() {
  const [celsius, setCelsius] = useState(25);

  const handleCelsiusChange = (val) => setCelsius(val);
  const handleFahrenheitChange = (val) => setCelsius(((val - 32) * 5) / 9);

  const fahrenheit = celsius === '' ? '' : (celsius * 9) / 5 + 32;

  return (
    <div className="p-6 bg-slate-900 rounded-2xl max-w-lg mx-auto text-white border border-slate-800">
      <h3 className="font-bold text-lg mb-4">Synchronized Temperature Calculator</h3>
      <div className="flex gap-4">
        <TemperatureInput 
          scale="c" 
          temperature={celsius} 
          onTemperatureChange={handleCelsiusChange} 
        />
        <TemperatureInput 
          scale="f" 
          temperature={fahrenheit} 
          onTemperatureChange={handleFahrenheitChange} 
        />
      </div>
      <p className="mt-4 text-xs text-slate-400 text-center">
        Water will {celsius >= 100 ? 'BOIL 🔥' : 'not boil ❄️'}.
      </p>
    </div>
  );
}
\`\`\`

---

## 6. Common Mistakes & Gotchas

### Mistake: Duplicating state in both child and parent
\`\`\`jsx
// ❌ WRONG: Child copies prop into local state; changes in parent will not sync!
function Child({ count }) {
  const [localCount, setLocalCount] = useState(count); // Only initializes once!
  return <div>{localCount}</div>;
}

// ✅ CORRECT: Consume prop directly or derive state:
function ChildFixed({ count }) {
  return <div>{count}</div>;
}
\`\`\`

---

## 7. Interview Questions & Model Answers

### Q1: What does "lifting state up" mean in React?
**Level:** Beginner  
**Model Answer:** Lifting state up refers to moving the shared state from individual child components to their closest common ancestor in the component hierarchy. This ensures there is a single source of truth for the shared data, with the parent passing the state down as props and passing state updater callback functions down so children can request changes.

### Q2: What is "Prop Drilling" and how do you solve it?
**Level:** Intermediate  
**Model Answer:** Prop drilling is the process of passing props down through multiple layers of intermediate components that do not need the data themselves, merely to reach a deeply nested child component. While acceptable for 2–3 levels, severe prop drilling can be resolved using **Component Composition** (passing elements as \`children\` or slots) or global state solutions like the **React Context API**, **Zustand**, or **Redux**.

---

## 8. Practice Tasks
1. **Task 1 (Warmup):** Build a parent with two sibling counter buttons where clicking either button increments a shared count displayed in the parent.
2. **Task 2 (Intermediate):** Build a synchronized Currency Converter (USD to INR) using the lifted state pattern.

---

## 9. Quick Recap
- In React, data flows down; events flow up.
- Find the closest common ancestor to share state between siblings.
- Avoid duplicating props into local state.

---

## 10. Navigation
- **Previous Topic:** [Controlled vs Uncontrolled Components](/learn/react/controlled-vs-uncontrolled-components-in-react)
- **Next Topic:** [Composition vs Inheritance](/learn/react/component-composition-vs-inheritance-in-react)`
          }
        ]
      }
    ]
  },

  // ──────────────────────────────────────────────────────────────────────────
  // Topic 23: Component Composition vs Inheritance
  // ──────────────────────────────────────────────────────────────────────────
  {
    name: 'React Fundamentals: Composition vs Inheritance',
    description: 'Master containment patterns, specialization, slot-based layouts, and why React rejects OOP inheritance.',
    order: 24,
    difficulty: 'intermediate',
    estimatedMinutes: 25,
    tracks: [
      {
        name: 'Deep Analysis',
        chapters: [
          {
            title: 'Component Composition vs Inheritance in React',
            isFreePreview: true,
            estimatedMinutes: 25,
            content: `# Component Composition vs Inheritance in React

> **Level:** Intermediate | **Estimated Reading Time:** 25 mins | **Prerequisites:** Functional Components & Props

---

## 1. Title & Prerequisites
React was built from day one around a powerful functional composition model rather than Object-Oriented Programming (OOP) class inheritance. In this chapter, you will master the two primary composition patterns: **Containment** (using \`children\` or custom slot props) and **Specialization**.

---

## 2. Why It Matters
Developers coming from Java or C++ backgrounds often try to create class inheritance hierarchies (\`class DangerButton extends PrimaryButton\`). The official React documentation explicitly states that thousands of components at Meta use composition and they have **never found a single use case where inheritance was recommended**.

---

## 3. Explanation in Plain English & Real-Life Analogy
- **OOP Inheritance (Genetic Mutation):** You create a \`Bird\` class, inherit \`Duck\`, and inherit \`RubberDuck\`. Suddenly your \`RubberDuck\` inherits a \`fly()\` method it cannot use, creating architectural knots.
- **Composition (LEGO Bricks):** You build a rocket ship by snapping together modular LEGO blocks: an engine brick, a cockpit brick, and wing bricks. If you want to build a submarine tomorrow, you disassemble the bricks and snap them together with a propeller block instead.

---

## 4. Key Concepts: Composition Patterns

| Pattern | How It Works | Typical Use Case |
| :--- | :--- | :--- |
| **1. Containment** | Component doesn't know its children ahead of time; uses \`props.children\` or named slots (\`props.left\`, \`props.right\`). | Sidebars, Dialogs, Modals, Page Layout shells. |
| **2. Specialization** | A specialized component renders a generic component with preset configuration props. | \`DangerButton\` rendering generic \`Button variant="danger"\`. |
| **3. Slot Pattern** | Passing complete JSX elements into custom props to avoid prop drilling. | App header with \`leftAction={<BackButton />}\` and \`rightAction={<ProfileMenu />}\`. |

---

## 5. Minimal, Runnable Code Examples

\`\`\`jsx
import React from 'react';

// 1. Generic Base Dialog (Containment & Named Slots)
export function Dialog({ title, footer, children }) {
  return (
    <div className="p-6 bg-slate-900 border border-slate-700 rounded-2xl max-w-md mx-auto text-white shadow-2xl">
      <div className="pb-3 border-b border-white/10 mb-4">
        <h3 className="text-lg font-bold text-cyan-400">{title}</h3>
      </div>

      {/* Main body content via children */}
      <div className="text-slate-300 text-sm mb-6">
        {children}
      </div>

      {/* Named slot for custom action buttons */}
      {footer && (
        <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
          {footer}
        </div>
      )}
    </div>
  );
}

// 2. Specialization: Specific Dialog configuring the generic Dialog
export function ConfirmDeleteDialog({ itemName, onConfirm, onCancel }) {
  return (
    <Dialog
      title="Confirm Irreversible Deletion"
      footer={
        <>
          <button onClick={onCancel} className="px-3 py-1.5 bg-slate-800 rounded-lg text-xs">
            Cancel
          </button>
          <button onClick={onConfirm} className="px-3 py-1.5 bg-rose-500 rounded-lg text-xs font-bold">
            Yes, Delete {itemName}
          </button>
        </>
      }
    >
      <p>Are you sure you want to permanently delete <strong>{itemName}</strong>? This action cannot be undone.</p>
    </Dialog>
  );
}
\`\`\`

---

## 6. Common Mistakes & Gotchas

### Mistake: Using inheritance to extend component logic
\`\`\`javascript
// ❌ WRONG: Do NOT do this in React!
// class CustomTable extends BaseTable { ... }

// ✅ CORRECT: Wrap and compose components!
function CustomTable(props) {
  return <BaseTable {...props} customHeader={<MyHeader />} />;
}
\`\`\`

---

## 7. Interview Questions & Model Answers

### Q1: Why does React favor Composition over Inheritance?
**Level:** Intermediate  
**Model Answer:** Composition provides greater flexibility, cleaner separation of concerns, and prevents the rigid coupling typical of deep inheritance hierarchies. Props and the \`children\` prop provide all the necessary tools to customize a component's appearance and behavior cleanly. In functional React, inheritance is not even an option since components are plain functions.

### Q2: What is the "Slots" pattern in React composition?
**Level:** Intermediate  
**Model Answer:** The slots pattern involves passing complete React elements into designated props (e.g. \`header\`, \`sidebar\`, \`actions\`) rather than just relying on \`children\`. This allows a parent layout component to position arbitrary child subtrees into distinct designated regions without prescribing what those subtrees must contain.

---

## 8. Practice Tasks
1. **Task 1 (Warmup):** Build a reusable \`SplitPane\` component that takes \`left\` and \`right\` props and renders them side by side.
2. **Task 2 (Intermediate):** Refactor a monolithic card component into specialized \`UserCard\`, \`ProductCard\`, and \`ArticleCard\` components using a shared base card.

---

## 9. Quick Recap
- Favor composition over inheritance always.
- Use \`children\` and slot props for flexible containers.
- Specialization configures a generic component with preset props.

---

## 10. Navigation
- **Previous Topic:** [Lifting State Up](/learn/react/lifting-state-up-and-one-way-data-flow)
- **Next Topic:** [Modern Styling Approaches](/learn/react/modern-styling-approaches-tailwind-css-modules-and-inline)`
          }
        ]
      }
    ]
  },

  // ──────────────────────────────────────────────────────────────────────────
  // Topic 24: Modern Styling Approaches
  // ──────────────────────────────────────────────────────────────────────────
  {
    name: 'React Fundamentals: Styling Approaches',
    description: 'Master Tailwind CSS utility classes, CSS Modules with scoped class names, inline styles, and CSS-in-JS trade-offs.',
    order: 25,
    difficulty: 'beginner',
    estimatedMinutes: 25,
    tracks: [
      {
        name: 'Deep Analysis',
        chapters: [
          {
            title: 'Modern Styling Approaches: Tailwind CSS, CSS Modules and Inline Styles',
            isFreePreview: true,
            estimatedMinutes: 25,
            content: `# Modern Styling Approaches: Tailwind CSS, CSS Modules and Inline Styles

> **Level:** Beginner | **Estimated Reading Time:** 25 mins | **Prerequisites:** CSS Basics & JSX

---

## 1. Title & Prerequisites
Writing CSS in modern React has evolved far beyond raw global \`.css\` files. In this chapter, you will master the top three styling solutions in the React ecosystem: **Tailwind CSS**, **CSS Modules**, and **Inline Styles**, along with understanding why legacy runtime CSS-in-JS libraries are declining in modern React 18 & 19.

---

## 2. Why It Matters
In traditional global CSS, class name collisions (\`.card\` in component A accidentally breaking \`.card\` in component B) are a perpetual maintenance nightmare. Modern frontend engineering requires scoped styles and design systems that do not degrade runtime performance.

---

## 3. Explanation in Plain English & Real-Life Analogy
- **Global CSS (The Town Megaphone):** If you shout through a megaphone *"Everyone named Alex wear a yellow hat!"*, every Alex in the entire city puts on a yellow hat, even if you only meant your brother Alex.
- **CSS Modules (Private Scrambled Radio):** Component A broadcasts on frequency \`Card_root__a89b7\`. Component B broadcasts on frequency \`Feed_root__f92a1\`. Even though both say \`.root\`, their scrambled hashes never interfere.
- **Tailwind CSS (The Standardized Hardware Toolbelt):** Instead of custom-casting a brand new metal screw for every wall hanging, you have a toolbelt with standardized, calibrated screws (\`p-4\`, \`bg-slate-900\`, \`flex\`). You assemble designs rapidly without inventing arbitrary CSS names.

---

## 4. Key Concepts: Styling Method Comparison

| Approach | How It Works | Scoped to Component? | Performance | Modern Recommendation |
| :--- | :--- | :---: | :---: | :--- |
| **Tailwind CSS** | Pre-generated atomic utility classes | Utility-based | **Ultra-Fast** (zero runtime JS cost) | **Top Industry Standard** |
| **CSS Modules** | Compiles \`.module.css\` into unique hashed class names (\`[name]__[local]___[hash]\`) | **Yes** | **Ultra-Fast** (standard static CSS) | Great for custom scoped CSS |
| **Inline Styles** | JavaScript style objects: \`style={{ color: 'red' }}\` | Scoped to element | Moderate (re-evaluates objects, no pseudo-classes) | Best for dynamic calculations (e.g. coordinates) |
| **Runtime CSS-in-JS** (styled-components) | Parses styles at runtime in JavaScript thread | Yes | **Slower**; incompatible with React Server Components | Declining in React 18/19 |

---

## 5. Minimal, Runnable Code Examples

\`\`\`jsx
import React from 'react';
// import styles from './Button.module.css'; // Example of CSS Module import

export function StylingShowcase({ dynamicWidth = 75 }) {
  return (
    <div className="p-6 bg-slate-900 rounded-2xl max-w-md mx-auto text-white space-y-4">
      {/* 1. Tailwind CSS Utility Classes */}
      <div className="p-4 bg-slate-800 rounded-xl border border-cyan-500/30">
        <h4 className="font-bold text-cyan-400">Tailwind CSS</h4>
        <p className="text-xs text-slate-300 mt-1">Utility-first, responsive, zero runtime overhead.</p>
      </div>

      {/* 2. Dynamic Inline Styles (Ideal for continuous dynamic values!) */}
      <div>
        <div className="flex justify-between text-xs text-slate-400 mb-1">
          <span>Progress</span>
          <span>{dynamicWidth}%</span>
        </div>
        <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
          <div 
            style={{ width: \`\${dynamicWidth}%\` }}
            className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-300"
          />
        </div>
      </div>
    </div>
  );
}
\`\`\`

---

## 6. Common Mistakes & Gotchas

### Mistake 1: Using kebab-case in inline style objects
\`\`\`jsx
// ❌ WRONG: Invalid JavaScript syntax:
<div style={{ background-color: 'blue', font-size: '14px' }}>Text</div>

// ✅ CORRECT: Must use camelCase and strings or numbers:
<div style={{ backgroundColor: 'blue', fontSize: 14 }}>Text</div>
\`\`\`

---

## 7. Interview Questions & Model Answers

### Q1: What are CSS Modules and how do they prevent styling conflicts?
**Level:** Beginner  
**Model Answer:** CSS Modules are CSS files where class names and animation names are scoped locally by default. During the build process, bundlers like Vite or Webpack automatically transform local class names (like \`.button\`) into globally unique hashed identifiers (such as \`Button_button__x7k9q\`). This eliminates global namespace pollution and accidental style collisions.

### Q2: Why is the React ecosystem shifting toward Tailwind CSS and static styling over runtime CSS-in-JS?
**Level:** Intermediate  
**Model Answer:** Runtime CSS-in-JS libraries (such as \`styled-components\` and \`emotion\`) serialize and inject CSS style tags into the document head at runtime on the JavaScript main thread, adding CPU overhead on frequent re-renders. Furthermore, runtime CSS-in-JS is incompatible with React Server Components (RSC) and streaming SSR in React 18/19. Zero-runtime utility frameworks like Tailwind CSS generate pure static CSS at build time, providing superior performance.

---

## 8. Practice Tasks
1. **Task 1 (Warmup):** Convert an inline-styled card into clean Tailwind CSS classes.
2. **Task 2 (Intermediate):** Create an animated progress bar that combines Tailwind utility classes for static structure and inline styles for dynamic width percentage.

---

## 9. Quick Recap
- Tailwind CSS is the modern standard for fast, zero-runtime styling.
- CSS Modules provide scoped classes via build-time hashes.
- Inline styles are reserved for purely dynamic, computed values (like mouse positions).

---

## 10. Navigation
- **Previous Topic:** [Composition vs Inheritance](/learn/react/component-composition-vs-inheritance-in-react)
- **Next Topic:** [Phase 1 Checkpoint Quiz & Mini-Project](/learn/react/phase-1-checkpoint-quiz-and-capstone-project-taskmaster)`
          }
        ]
      }
    ]
  },

  // ──────────────────────────────────────────────────────────────────────────
  // Topic 25: Phase 1 Checkpoint Quiz & Mini-Project
  // ──────────────────────────────────────────────────────────────────────────
  {
    name: 'Phase 1 Checkpoint: Quiz & Capstone Project',
    description: 'Test your React fundamentals with 10 comprehensive MCQs and build TaskMaster: The Interactive Project & Todo Hub.',
    order: 26,
    difficulty: 'intermediate',
    estimatedMinutes: 45,
    tracks: [
      {
        name: 'Deep Analysis',
        chapters: [
          {
            title: 'Phase 1 Checkpoint Quiz and Capstone Project: TaskMaster',
            isFreePreview: true,
            estimatedMinutes: 45,
            content: `# Phase 1 Checkpoint: 10-Question Knowledge Exam & Mini-Project

> **Target:** Master all React Fundamentals before proceeding to Hooks in Depth (Phase 2)

---

## Part A: 10 Comprehensive Checkpoint Questions with Explanations

### Question 1: Declarative Mental Model
**What does it mean that React is "declarative"?**
- **A)** Developers must manually bind DOM events to \`window\`.
- **B)** You describe what the UI should look like for a given state; React handles DOM updates.
- **C)** React components must declare their types using TypeScript.
- **D)** State changes immediately mutate the existing real browser DOM tree.
> **Correct Answer:** **B**  
> **Detailed Explanation:** Declarative programming means describing the intended result (what the UI should be) rather than explicitly coding every step to achieve it (imperative DOM manipulation).

---

### Question 2: Reconciliation Complexity
**What is the time complexity of React's heuristic diffing algorithm?**
- **A)** $O(n^3)$
- **B)** $O(n^2)$
- **C)** $O(n)$
- **D)** $O(\log n)$
> **Correct Answer:** **C**  
> **Detailed Explanation:** Finding the minimum edits between arbitrary trees is $O(n^3)$. React uses heuristic assumptions (different types produce different trees, keys provide identity) to achieve linear $O(n)$ diffing performance.

---

### Question 3: Automatic Batching
**In React 18 and 19, which of the following will be automatically batched into a single re-render?**
- **A)** Multiple \`setState\` calls inside \`setTimeout\`
- **B)** Multiple \`setState\` calls inside a Promise \`.then\`
- **C)** Multiple \`setState\` calls inside a React \`onClick\` handler
- **D)** All of the above
> **Correct Answer:** **D**  
> **Detailed Explanation:** React 18 introduced universal Automatic Batching across all contexts, including timers, promises, and native handlers.

---

### Question 4: The 0 in Short-Circuit Rendering
**What will the following JSX render if \`items\` is an empty array \`[]\`?**
\`\`\`jsx
<div>{items.length && <span>Has items</span>}</div>
\`\`\`
- **A)** Nothing (blank)
- **B)** \`<span>Has items</span>\`
- **C)** The text \`0\`
- **D)** \`NaN\`
> **Correct Answer:** **C**  
> **Detailed Explanation:** In JavaScript, \`0 && <Anything />\` evaluates to \`0\`. Because numbers are valid renderable primitives in React, React renders the text \`0\` onto the screen.

---

### Question 5: List Keys
**Why is using array index as a \`key\` dangerous for dynamic lists?**
- **A)** It causes React to crash with a SyntaxError.
- **B)** When items are sorted, added, or deleted, indices change, causing internal input state to attach to the wrong item.
- **C)** Array indices cannot be converted to strings.
- **D)** It disables CSS styling on the elements.
> **Correct Answer:** **B**  
> **Detailed Explanation:** When list order changes, array indices shift. React relies on keys to preserve DOM node identity and component state; shifting indices causes input values, checkboxes, and focus to remain stuck on the wrong items.

---

### Question 6: Props Immutability
**What happens if a child component tries to assign \`props.title = 'New Title'\`?**
- **A)** The parent component re-renders with the new title.
- **B)** The props object is frozen, throwing a TypeError in strict mode.
- **C)** The child re-renders but the parent does not.
- **D)** It creates an infinite loop.
> **Correct Answer:** **B**  
> **Detailed Explanation:** Props in React are read-only. In modern React strict mode, mutating props throws a TypeError: Cannot assign to read only property.

---

### Question 7: SyntheticEvents
**What happened to Event Pooling in React 17, 18, and 19?**
- **A)** It was enabled by default on all mobile devices.
- **B)** It was completely removed because modern JS engines handle garbage collection efficiently.
- **C)** It was renamed to Fiber Pooling.
- **D)** It is now mandatory to call \`e.persist()\`.
> **Correct Answer:** **B**  
> **Detailed Explanation:** React 17 removed event pooling entirely, eliminating the need to call \`e.persist()\` before accessing events in asynchronous callbacks.

---

### Question 8: Controlled Components
**Which prop combination makes an \`<input>\` element controlled in React?**
- **A)** \`defaultValue\` and \`ref\`
- **B)** \`value\` and \`onChange\`
- **C)** \`name\` and \`onSubmit\`
- **D)** \`autoFocus\` and \`onBlur\`
> **Correct Answer:** **B**  
> **Detailed Explanation:** An input is controlled when its value is bound to React state (\`value={state}\`) and updated via an event handler (\`onChange={handleChange}\`).

---

### Question 9: Functional State Updates
**What will be the final value of \`count\` after clicking the button?**
\`\`\`jsx
const [count, setCount] = useState(10);
const handleClick = () => {
  setCount(count + 1);
  setCount(prev => prev + 2);
};
\`\`\`
- **A)** \`11\`
- **B)** \`12\`
- **C)** \`13\`
- **D)** \`14\`
> **Correct Answer:** **C**  
> **Detailed Explanation:** First update sets state to \`10 + 1 = 11\`. The second update is functional: it receives the queued pending value \`11\` and adds \`2\`, yielding \`13\`.

---

### Question 10: Composition
**Which built-in prop allows container components to render arbitrary nested content?**
- **A)** \`props.nested\`
- **B)** \`props.children\`
- **C)** \`props.slot\`
- **D)** \`props.elements\`
> **Correct Answer:** **B**  
> **Detailed Explanation:** \`props.children\` contains whatever elements or components are nested between an opening and closing JSX tag.

---

## Part B: Capstone Mini-Project Brief: TaskMaster Interactive Hub

### Objective
Consolidate all Phase 1 competencies by building **TaskMaster**, a production-grade, stateful task management application.

### Project Requirements & Acceptance Criteria
1. **Stateful CRUD Operations:**
   - Add new tasks with title, category (Work, Personal, Study), and priority (High, Medium, Low).
   - Toggle task completion status immutably.
   - Delete tasks with confirmation.
2. **Filtering & Searching:**
   - Filter by Status: All, Active, Completed.
   - Search bar filtering tasks by title in real-time.
3. **Controlled Form Validation:**
   - Controlled input preventing empty submissions or titles shorter than 3 characters.
   - Clear input on successful addition.
4. **Stable Keys:**
   - Every task must have a unique stable ID (e.g. \`crypto.randomUUID()\` or \`Date.now()\`). Do not use index as key.
5. **Component Composition:**
   - Break application into modular components: \`<TaskForm />\`, \`<TaskList />\`, \`<TaskItem />\`, and \`<Card />\`.
   - Use \`props.children\` for the layout containers.
6. **Styling:**
   - Styled cleanly with modern Tailwind CSS classes or CSS Modules.`,
            codeSnippets: [],
            externalLinks: []
          }
        ]
      }
    ]
  }
];

module.exports = phase1_part2;
