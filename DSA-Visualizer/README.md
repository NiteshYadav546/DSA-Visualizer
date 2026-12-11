# DSA Visualizer – Data Structures and Algorithms Visualization System

An interactive, beginner-friendly web application that teaches **Data Structures and
Algorithms** through live animations, step-by-step narration, pseudocode and quizzes.
Built with plain **HTML5, CSS3 and JavaScript** — no frameworks, no build tools and no
paid APIs — so it runs completely offline in any modern browser.

> **B.Tech Computer Science – Industrial Training / Internship Project**

| Detail | Value |
| --- | --- |
| **Project Name** | DSA Visualizer |
| **Student Name** | Nitesh Yadav |
| **Roll Number** | 11232688 |
| **Department** | Computer Science & Engineering |
| **College** | M. M. Engineering College, Mullana, Ambala, Haryana |
| **Training Organization** | Hitbullseye |
| **Project Type** | Industrial Training / Internship Project |

---

## 1. Features

### Dashboard
- Modern navbar and a collapsible sidebar navigation with eight sections:
  **Home, Sorting, Searching, Data Structures, Algorithm Complexity, Quiz Center, About Project, Contact**.
- Dark-and-blue theme with a one-click **light / dark theme toggle** (remembered across visits).
- Animated statistics cards, a live clock and per-module progress tracking stored in Local Storage.
- A **Student Progress Dashboard** panel (see below) that summarises everything you have done so far.

### Sorting Visualizer (6 algorithms)
- **Bubble, Selection, Insertion, Merge, Quick, Heap** sort.
- Generate a random array or type a custom array.
- **Start / Pause / Resume / Next Step / Previous Step / Reset** controls and an adjustable
  animation-speed slider.
- Compared elements are highlighted in one colour, swapped elements in another, and finished
  elements are marked as *sorted*.
- Live counters for **comparisons** and **swaps**, elapsed time, the current step, plus the
  time/space complexity of every algorithm.

### Searching Visualizer (2 algorithms)
- **Linear Search** and **Binary Search**.
- Enter an array and a target value; each probe is highlighted as the search progresses.
- Binary search automatically uses a sorted copy when the input is not sorted (and tells you it did).
- Found / not-found result with the matching index, a running comparison count and a step log.

### Data Structures
- **Stack** – Push, Pop, Peek, Display, Clear with a clear LIFO visualization and underflow/overflow guards.
- **Queue** – Enqueue, Dequeue, Front, Rear, Clear with a clear FIFO visualization.
- **Linked List** – Insert at beginning, Insert at end, Delete, Search, Display, with animated SVG node connections.
- **Binary Search Tree** – Insert, Search, and Inorder / Preorder / Postorder traversals with a graphical tree.

### Algorithm Complexity
- Big-O notation explained, time vs. space complexity, growth-rate comparison table and an
  animated bar chart of **O(1), O(log n), O(n), O(n log n), O(n²)**.
- An **Interactive Complexity Analyzer**: pick any supported algorithm (6 sorts, 2 searches
  and the stack / queue / linked-list / BST operations) and a problem size `n` to instantly
  see its best, average and worst time complexity, space complexity, an estimated operation
  count for that `n`, and a live growth chart.

### Quiz Center (20-question exam)
- A full **20-question randomised exam** drawn from the entire question bank and reshuffled
  every attempt, so no two exams are the same.
- Automatic **score calculation** (out of 20) with a per-question **explanation** for every
  answer, plus the best score and total number of attempts stored in Local Storage.
- A one-click **New Exam** button regenerates a fresh set of questions, and an in-page
  **Try Again** button after submitting.

### Student Progress Dashboard
- A dedicated panel (inside the Dashboard view) that reads Local Storage and shows how many
  modules you have visited, how many quizzes you have completed, your **best** and **average**
  quiz scores, a per-module visited checklist and a per-quiz results table.
- A **Reset Progress** button clears all saved progress after a confirmation prompt.

### Interactive Learning
- Step-by-step explanations, sample input/output and pseudocode for every algorithm.
- **MCQ quizzes** (8 per-module quizzes) with instant scoring, feedback, explanations and
  difficulty filters — plus the combined **Quiz Center** exam described above.
- A working contact form (validated and stored locally).

---

## 2. Technology Stack

| Layer | Technology |
| --- | --- |
| Structure | HTML5 |
| Styling | CSS3 (custom properties, flexbox, grid, transitions/animations) |
| Logic | Vanilla JavaScript (ES6+, IIFE modules) |
| Charts | Hand-built CSS/canvas-free charts and inline SVG |
| Persistence | Browser Local Storage |
| Algorithms | Implemented from scratch — no libraries |

No CDN, no external requests and no paid services: the project is fully self-contained.

---

## 3. Project Structure

```
DSA-Visualizer/
├── index.html            # Single-page app: all views, nav and markup
├── css/
│   └── style.css         # Theme tokens + every component style
├── js/
│   ├── main.js           # App shell: routing, theme, storage, playback engine,
│   │                     #   toasts, contact form, quizzes, 20-question Quiz
│   │                     #   Center, complexity chart + analyzer, progress dashboard
│   ├── sorting.js        # 6 sorting algorithms + visualization
│   ├── searching.js      # Linear + binary search + visualization
│   ├── stack.js          # Stack (LIFO)
│   ├── queue.js          # Queue (FIFO)
│   ├── linkedlist.js     # Singly linked list (SVG)
│   └── tree.js           # Binary search tree + traversals (SVG)
├── assets/
│   └── images/           # Optional icons / screenshots (not required at runtime)
└── README.md             # This file
```

---

## 4. How to Run Locally

The project needs **no installation and no internet connection**.

### Option A – Open directly (quickest)
1. Download or unzip the `DSA-Visualizer` folder.
2. Double-click **`index.html`** (or right-click → *Open with* → your browser).

### Option B – Run through a local server (recommended)
Some browsers restrict Local Storage on the `file://` protocol. Serving over `http://`
guarantees every feature (theme memory, saved messages, progress) works perfectly.

Using Python (already installed on most systems):

```bash
cd DSA-Visualizer
python3 -m http.server 8000
```

Then open <http://localhost:8000> in your browser.

Using VS Code: install the **Live Server** extension, right-click `index.html`
and choose **Open with Live Server**.

> Recommended browsers: the latest **Chrome, Edge, Firefox or Safari**.

---

## 5. How to Use

1. Open the app — you land on the **Dashboard**.
2. Pick a module from the sidebar (Sorting, Searching, Data Structures, Complexity).
3. **Sorting**: choose an algorithm, generate or type an array, then press **Start**.
   Use **Pause/Resume**, **Prev/Next Step** and the **speed slider** to study each move.
4. **Searching**: enter an array and a target, then press **Start Search**.
5. **Data Structures**: use the tabs for Stack, Queue, Linked List and Binary Tree and try each operation.
6. Finish a module and take its **quiz** at the bottom of the page to test yourself.
7. **Complexity Analyzer**: choose an algorithm and drag the size slider to compare complexities live.
8. **Quiz Center**: press **New Exam** for a fresh 20-question test, submit it to see your score
   and explanations, then check the **Progress Dashboard** on the Home page to track your results.

---

## 6. Notes on the Implementation

- Each module is an IIFE registered through `window.DSA.register(name, { init })`,
  keeping the JavaScript modular and free of global-namespace collisions.
- Sorting is **deterministic**: the full list of steps is precomputed, so Play / Pause /
  Next / Prev always stay in sync and the final result is guaranteed correct.
- The searching and data-structure modules share a small **playback engine**
  (`DSA.Playback`) for consistent Pause / Resume / speed behaviour.
- All input is validated; empty, non-numeric or malformed values are flagged and never
  break the visualization.
- No optional chaining (`?.`) or nullish coalescing (`??`) is used, for maximum
  compatibility with older browsers.

### Local Storage keys

All persistent state is stored under the `dsa:` prefix and can be cleared with the
**Reset Progress** button on the Dashboard:

| Key | Stores |
| --- | --- |
| `dsa:theme` | Selected theme (`dark` / `light`) |
| `dsa:view` | Last visited section |
| `dsa:visited` | Modules opened by the student |
| `dsa:quizScores` | Best score per per-module quiz |
| `dsa:quizAttempts` | Attempt count per per-module quiz |
| `dsa:difficulty` | Selected difficulty filter per quiz |
| `dsa:messages` | Contact-form submissions |
| `dsa:examBest` | Best score of the 20-question Quiz Center exam |
| `dsa:examAttempts` | Number of Quiz Center exam attempts |

---

## 7. Author

**Nitesh Yadav** — Roll No. **11232688**
Computer Science & Engineering, M. M. Engineering College, Mullana, Ambala, Haryana
Industrial Training Project — **Hitbullseye**
