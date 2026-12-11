/* =============================================================================
   DSA Visualizer - main.js
   Core shell for the application: view routing, sidebar, theme switching,
   Local Storage persistence, toast notifications, dashboard statistics,
   quiz engine, contact form validation and the Big O growth chart.

   Author : Nitesh Yadav (Roll No. 11232688)
   Project: B.Tech Industrial Training Project - Hitbullseye
   ========================================================================== */
(function () {
  'use strict';

  /* ---------------------------------------------------------------------------
     1. STORAGE KEYS
     All persistent data lives in Local Storage under the "dsa:" prefix.
  --------------------------------------------------------------------------- */
  var KEYS = {
    theme: 'dsa:theme',
    view: 'dsa:view',
    visited: 'dsa:visited',
    quizzes: 'dsa:quizScores',   // { quizKey: bestPercent }
    attempts: 'dsa:quizAttempts', // { quizKey: attempts }
    difficulty: 'dsa:difficulty', // { quizKey: 'all' | 'easy' | ... }
    messages: 'dsa:messages'      // [ { id, name, email, subject, message, at } ]
  };

  /* Safe Local Storage wrapper: never throws (private mode / quota errors). */
  var store = {
    get: function (key, fallback) {
      try {
        var raw = window.localStorage.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (err) {
        return fallback;
      }
    },
    set: function (key, value) {
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch (err) {
        return false;
      }
    },
    remove: function (key) {
      try { window.localStorage.removeItem(key); } catch (err) { /* ignore */ }
    }
  };

  /* ---------------------------------------------------------------------------
     2. SMALL UTILITIES
  --------------------------------------------------------------------------- */
  var utils = {
    /* Return a random integer between min and max (inclusive). */
    randInt: function (min, max) {
      return Math.floor(Math.random() * (max - min + 1)) + min;
    },
    clamp: function (value, min, max) {
      return Math.min(max, Math.max(min, value));
    },
    /* Escape user supplied text before injecting it into innerHTML. */
    escapeHtml: function (text) {
      return String(text === null || text === undefined ? '' : text)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    },
    /* Format elapsed milliseconds as a readable duration string. */
    fmtElapsed: function (ms) {
      if (ms < 1000) { return Math.round(ms) + ' ms'; }
      return (ms / 1000).toFixed(2) + ' s';
    },
    /* Parse a comma / space separated list of integers with validation.
       Returns { values: number[], error: string|null }. */
    parseIntList: function (raw, options) {
      options = options || {};
      var min = typeof options.min === 'number' ? options.min : -9999;
      var max = typeof options.max === 'number' ? options.max : 9999;
      var maxCount = options.maxCount || 200;

      if (raw === null || raw === undefined || String(raw).trim() === '') {
        return { values: [], error: 'Input is empty. Please enter at least one number.' };
      }

      var parts = String(raw).split(/[\s,;]+/).filter(function (p) { return p !== ''; });
      if (parts.length > maxCount) {
        return { values: [], error: 'Too many values. Maximum allowed is ' + maxCount + '.' };
      }

      var values = [];
      for (var i = 0; i < parts.length; i++) {
        var token = parts[i];
        if (!/^[+-]?\d+$/.test(token)) {
          return { values: [], error: 'Invalid value "' + token + '". Only integers are allowed.' };
        }
        var num = parseInt(token, 10);
        if (num < min || num > max) {
          return { values: [], error: 'Value ' + num + ' is out of range (' + min + ' to ' + max + ').' };
        }
        values.push(num);
      }
      return { values: values, error: null };
    },
    /* Parse a single integer field. Returns { value, error }. */
    parseInt: function (raw, options) {
      options = options || {};
      var label = options.label || 'Value';
      var min = typeof options.min === 'number' ? options.min : -9999;
      var max = typeof options.max === 'number' ? options.max : 9999;
      if (raw === null || raw === undefined || String(raw).trim() === '') {
        return { value: null, error: label + ' is required.' };
      }
      var text = String(raw).trim();
      if (!/^[+-]?\d+$/.test(text)) {
        return { value: null, error: label + ' must be a whole number.' };
      }
      var num = parseInt(text, 10);
      if (num < min || num > max) {
        return { value: null, error: label + ' must be between ' + min + ' and ' + max + '.' };
      }
      return { value: num, error: null };
    }
  };

  /* ---------------------------------------------------------------------------
     3. TINY EVENT BUS
     Lets independent modules communicate without tight coupling.
  --------------------------------------------------------------------------- */
  var listeners = {};
  var bus = {
    on: function (event, handler) {
      (listeners[event] = listeners[event] || []).push(handler);
    },
    emit: function (event, payload) {
      (listeners[event] || []).forEach(function (handler) {
        try { handler(payload); } catch (err) { /* a broken listener must not break others */ }
      });
    }
  };

  /* ---------------------------------------------------------------------------
     4. PLAYBACK CONTROLLER
     Shared pause / resume / speed engine used by the animated visualizers.
     Usage inside an algorithm:
         if (!(await playback.wait(stepDelay()))) return;   // stops when reset
  --------------------------------------------------------------------------- */
  function Playback() {
    this.paused = false;
    this.stopped = false;
    this.speedFactor = 1; // 1 = normal, >1 = faster, <1 = slower
  }
  Playback.prototype.setSpeed = function (factor) {
    this.speedFactor = utils.clamp(factor, 0.1, 12);
    return this;
  };
  Playback.prototype.pause = function () { this.paused = true; return this; };
  Playback.prototype.resume = function () { this.paused = false; return this; };
  Playback.prototype.stop = function () { this.stopped = true; return this; };
  Playback.prototype.reset = function () {
    this.paused = false; this.stopped = false; return this;
  };
  Playback.prototype.isPaused = function () { return this.paused; };
  /* Returns a promise resolving to true when the delay finished, or false when
     the animation was stopped (reset) - callers should abort on false. */
  Playback.prototype.wait = function (ms) {
    var self = this;
    var total = Math.max(0, ms / self.speedFactor);
    return new Promise(function (resolve) {
      var elapsed = 0;
      var tickSize = 40; // polling interval in ms keeps pause/resume responsive
      function loop() {
        if (self.stopped) { resolve(false); return; }
        if (self.paused) { window.setTimeout(loop, tickSize); return; }
        elapsed += tickSize;
        if (elapsed >= total) { resolve(true); return; }
        window.setTimeout(loop, tickSize);
      }
      loop();
    });
  };

  /* ---------------------------------------------------------------------------
     5. TOAST NOTIFICATIONS
  --------------------------------------------------------------------------- */
  var toastWrap = null;
  function toast(message, type) {
    if (!toastWrap) { toastWrap = document.getElementById('toastWrap'); }
    if (!toastWrap) { return; }
    var el = document.createElement('div');
    el.className = 'toast toast-' + (type || 'info');
    el.innerHTML = '<span class="toast-dot"></span><span>' + utils.escapeHtml(message) + '</span>';
    toastWrap.appendChild(el);
    window.setTimeout(function () { el.classList.add('in'); }, 10);
    window.setTimeout(function () {
      el.classList.remove('in');
      window.setTimeout(function () { if (el.parentNode) { el.parentNode.removeChild(el); } }, 300);
    }, 3200);
  }

  /* ---------------------------------------------------------------------------
     6. VIEW ROUTER / SIDEBAR
  --------------------------------------------------------------------------- */
  var VIEW_META = {
    dashboard: {
      title: 'Dashboard',
      subtitle: 'Welcome to your Data Structures & Algorithms learning workspace.'
    },
    sorting: {
      title: 'Sorting Algorithms',
      subtitle: 'Visualize Bubble, Selection, Insertion, Merge, Quick and Heap sort in real time.'
    },
    searching: {
      title: 'Searching Algorithms',
      subtitle: 'Compare Linear Search and Binary Search step by step.'
    },
    structures: {
      title: 'Data Structures',
      subtitle: 'Interactive Stack, Queue, Linked List and Binary Tree operations.'
    },
    complexity: {
      title: 'Algorithm Complexity',
      subtitle: 'Big O notation, time and space complexity with comparison tables.'
    },
    learn: {
      title: 'Learn & Practice',
      subtitle: '140 topic-wise MCQs, True/False and short-answer questions with explanations.'
    },
    quiz: {
      title: 'Quiz Center',
      subtitle: 'A random 20-question exam drawn from every module, with instant scoring.'
    },
    about: {
      title: 'About Project',
      subtitle: 'DSA Visualizer - B.Tech Industrial Training Project details.'
    },
    contact: {
      title: 'Contact',
      subtitle: 'Send feedback about the project (stored locally in your browser).'
    }
  };
  var VIEW_ORDER = ['dashboard', 'sorting', 'searching', 'structures', 'complexity', 'learn', 'quiz', 'about', 'contact'];
  var currentView = 'dashboard';

  function showView(name, silent) {
    if (VIEW_ORDER.indexOf(name) === -1) { name = 'dashboard'; }
    currentView = name;

    // Toggle sections
    VIEW_ORDER.forEach(function (key) {
      var section = document.getElementById('view-' + key);
      if (section) { section.classList.toggle('is-active', key === name); }
    });

    // Sidebar active state
    Array.prototype.forEach.call(document.querySelectorAll('.nav-link'), function (link) {
      link.classList.toggle('is-active', link.getAttribute('data-view') === name);
    });

    // Topbar titles
    var meta = VIEW_META[name];
    var titleEl = document.getElementById('pageTitle');
    var subEl = document.getElementById('pageSubtitle');
    if (titleEl) { titleEl.textContent = meta.title; }
    if (subEl) { subEl.textContent = meta.subtitle; }

    closeSidebar();
    store.set(KEYS.view, name);
    markVisited(name);
    window.scrollTo({ top: 0, behavior: silent ? 'auto' : 'smooth' });
    bus.emit('view:changed', name);
  }

  /* Remember which modules have been opened, to compute learning progress. */
  function markVisited(name) {
    var visited = store.get(KEYS.visited, []);
    if (visited.indexOf(name) === -1) {
      visited.push(name);
      store.set(KEYS.visited, visited);
    }
    updateProgress();
  }

  function updateProgress() {
    var visited = store.get(KEYS.visited, []);
    var count = visited.filter(function (v) { return VIEW_ORDER.indexOf(v) !== -1; }).length;
    var percent = Math.round((count / VIEW_ORDER.length) * 100);
    var fill = document.getElementById('progressFill');
    var label = document.getElementById('progressPercent');
    var hint = document.getElementById('progressHint');
    if (fill) { fill.style.width = percent + '%'; }
    if (label) { label.textContent = percent + '%'; }
    if (hint) {
      hint.textContent = percent === 100
        ? 'Great job! You explored every module.'
        : (VIEW_ORDER.length - count) + ' module(s) remaining.';
    }
    refreshProgressDashboard();
  }

  function openSidebar() {
    var sidebar = document.getElementById('sidebar');
    var backdrop = document.getElementById('sidebarBackdrop');
    if (sidebar) { sidebar.classList.add('is-open'); }
    if (backdrop) { backdrop.classList.add('is-open'); }
  }
  function closeSidebar() {
    var sidebar = document.getElementById('sidebar');
    var backdrop = document.getElementById('sidebarBackdrop');
    if (sidebar) { sidebar.classList.remove('is-open'); }
    if (backdrop) { backdrop.classList.remove('is-open'); }
  }

  /* ---------------------------------------------------------------------------
     7. THEME (dark / light) - saved in Local Storage
  --------------------------------------------------------------------------- */
  function applyTheme(theme) {
    theme = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', theme);
    var icon = document.getElementById('themeIcon');
    var label = document.getElementById('themeLabel');
    if (icon) { icon.innerHTML = theme === 'dark' ? '&#9788;' : '&#9789;'; }
    if (label) { label.textContent = theme === 'dark' ? 'Dark' : 'Light'; }
    store.set(KEYS.theme, theme);
  }

  /* ---------------------------------------------------------------------------
     8. QUIZ ENGINE
     Every <div class="quiz-mount" data-quiz="key"> is populated from the bank.
     Questions carry a difficulty so learners can filter them.
  --------------------------------------------------------------------------- */
  var QUIZ_BANK = {
    dashboard: [
      { d: 'easy', q: 'What is the worst case time complexity of Bubble Sort?', o: ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'], a: 2, e: 'Bubble Sort performs nested passes, giving O(n²) in the worst and average case.' },
      { d: 'easy', q: 'Which data structure follows the LIFO principle?', o: ['Queue', 'Stack', 'Linked List', 'Tree'], a: 1, e: 'A Stack inserts and removes from the same end (the top), so it is Last In First Out.' },
      { d: 'medium', q: 'Binary Search can only be applied when the array is:', o: ['Stored as a linked list', 'Already sorted', 'Of even length', 'Containing unique values'], a: 1, e: 'Binary Search requires sorted data so that half of the search space can be discarded safely.' },
      { d: 'medium', q: 'Which sorting algorithm has O(n log n) worst case and O(1) auxiliary space?', o: ['Merge Sort', 'Quick Sort', 'Heap Sort', 'Insertion Sort'], a: 2, e: 'Heap Sort is O(n log n) in all cases and sorts in place, needing only constant extra memory.' },
      { d: 'hard', q: 'An in-place algorithm is one that:', o: ['Never modifies the input', 'Uses O(1) or O(log n) extra memory', 'Always runs in O(n)', 'Requires a hash table'], a: 1, e: 'In-place means the algorithm uses a constant (or logarithmic) amount of extra memory beyond the input.' },
      { d: 'hard', q: 'For n = 1,000, roughly how many comparisons does Binary Search need in the worst case?', o: ['10', '100', '500', '1,000'], a: 0, e: 'log₂(1000) ≈ 10, because the search space halves on every comparison.' }
    ],
    sorting: [
      { d: 'easy', q: 'Which sorting algorithm repeatedly swaps adjacent elements that are out of order?', o: ['Selection Sort', 'Bubble Sort', 'Merge Sort', 'Heap Sort'], a: 1, e: 'Bubble Sort compares adjacent pairs and swaps them, "bubbling" the largest element to the end.' },
      { d: 'easy', q: 'Which algorithm selects the minimum element and places it at the beginning of each pass?', o: ['Insertion Sort', 'Selection Sort', 'Quick Sort', 'Merge Sort'], a: 1, e: 'Selection Sort finds the minimum of the unsorted region and swaps it into position.' },
      { d: 'medium', q: 'Which sorting algorithm is stable and has O(n log n) worst case complexity?', o: ['Quick Sort', 'Heap Sort', 'Merge Sort', 'Selection Sort'], a: 2, e: 'Merge Sort always runs in O(n log n) and preserves the relative order of equal elements.' },
      { d: 'medium', q: 'In Quick Sort, the element used to partition the array is called the:', o: ['Median', 'Sentinel', 'Pivot', 'Anchor'], a: 2, e: 'The pivot splits the array into elements smaller than and greater than it.' },
      { d: 'hard', q: 'Quick Sort degrades to O(n²) when:', o: ['The array is already sorted and the pivot is the first element', 'The array contains duplicates only', 'The array size is even', 'Elements are stored as strings'], a: 0, e: 'A poor pivot choice (first/last element with sorted input) creates maximally unbalanced partitions.' },
      { d: 'hard', q: 'Which statement about Insertion Sort is TRUE?', o: ['It is not stable', 'It performs best on nearly sorted input', 'It needs O(n) extra space', 'It is always O(n log n)'], a: 1, e: 'Insertion Sort is adaptive: nearly sorted data requires very few shifts, approaching O(n).' }
    ],
    searching: [
      { d: 'easy', q: 'Linear Search examines elements:', o: ['From the middle outwards', 'One by one from the start', 'In sorted order only', 'Using a hash function'], a: 1, e: 'Linear Search scans sequentially until the target is found or the array ends.' },
      { d: 'easy', q: 'What is the best case time complexity of Linear Search?', o: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], a: 0, e: 'If the target is the very first element, only one comparison is needed.' },
      { d: 'medium', q: 'Binary Search compares the target with the:', o: ['First element', 'Last element', 'Middle element', 'Random element'], a: 2, e: 'Each comparison uses the middle element to decide which half to keep.' },
      { d: 'medium', q: 'What is the maximum number of comparisons Binary Search needs for n = 16?', o: ['3', '4', '5', '16'], a: 1, e: 'log₂(16) = 4, so four comparisons are enough in the worst case.' },
      { d: 'hard', q: 'In Binary Search over a sorted array, mid is computed as low + ⌊(high − low)/2⌋ to:', o: ['Improve accuracy', 'Avoid integer overflow', 'Sort the array', 'Reduce space'], a: 1, e: 'Computing (low + high)/2 can overflow in fixed-width integer languages; the delta form is safe.' },
      { d: 'hard', q: 'Which search should be used for a large, sorted dataset?', o: ['Linear Search', 'Binary Search', 'Sequential Search', 'Breadth First Search'], a: 1, e: 'Binary Search needs only O(log n) comparisons on sorted data.' }
    ],
    stack: [
      { d: 'easy', q: 'In a Stack, insertion and deletion happen at:', o: ['The front', 'The rear', 'The top', 'Any position'], a: 2, e: 'All Stack operations are performed at one end named the top.' },
      { d: 'easy', q: 'Stack follows which principle?', o: ['FIFO', 'LIFO', 'LILO only', 'Random access'], a: 1, e: 'The most recently pushed element is the first one popped: Last In, First Out.' },
      { d: 'medium', q: 'What does Peek (or Top) do?', o: ['Removes the top element', 'Returns the top element without removing it', 'Empties the stack', 'Reverses the stack'], a: 1, e: 'Peek reads the top element while the stack size stays unchanged.' },
      { d: 'medium', q: 'A stack with only push operations of 1, 2, 3 will pop values in the order:', o: ['1, 2, 3', '3, 2, 1', '3, 1, 2', '2, 3, 1'], a: 1, e: 'Because of LIFO, the last pushed value (3) comes out first.' },
      { d: 'hard', q: 'Which application is a classic use of a Stack?', o: ['Printer job scheduling', 'Undo/Redo and function call management', 'CPU round robin scheduling', 'Cache replacement'], a: 1, e: 'Undo history and the call stack both rely on LIFO behaviour.' },
      { d: 'hard', q: 'A hard cap of 100 elements is set on this stack. Which operation must be checked before Push?', o: ['isEmpty', 'isFull / size limit', 'Peek', 'Clear'], a: 1, e: 'Before pushing, we must verify that the stack has not reached its maximum capacity (overflow check).' }
    ],
    queue: [
      { d: 'easy', q: 'Queue follows which principle?', o: ['LIFO', 'FIFO', 'FILO', 'Priority order'], a: 1, e: 'The element inserted first is removed first: First In, First Out.' },
      { d: 'easy', q: 'In a Queue, insertion takes place at the:', o: ['Front', 'Rear', 'Middle', 'Top'], a: 1, e: 'Enqueue inserts at the rear; dequeue removes from the front.' },
      { d: 'medium', q: 'Which operation removes an element from the front of a Queue?', o: ['Enqueue', 'Dequeue', 'Peek', 'Push'], a: 1, e: 'Dequeue removes and returns the front element.' },
      { d: 'medium', q: 'After enqueuing 4, 5, 6 then dequeuing once, the front element is:', o: ['4', '5', '6', 'empty'], a: 1, e: 'Removing 4 leaves 5 at the front of the queue.' },
      { d: 'hard', q: 'Which real-world scenario is best modelled by a Queue?', o: ['Undo operation in an editor', 'Ticket counter line / printer jobs', 'Recursive function calls', 'Nested brackets'], a: 1, e: 'Anything processed in arrival order (queues at counters, spoolers) is FIFO.' },
      { d: 'hard', q: 'What is the time complexity of Enqueue implemented with a linked list and a rear pointer?', o: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], a: 0, e: 'With a rear pointer, insertion never traverses the list, so it is constant time.' }
    ],
    linkedlist: [
      { d: 'easy', q: 'Each node of a singly linked list stores:', o: ['Only data', 'Data and a pointer to the next node', 'Only a pointer', 'An index and data'], a: 1, e: 'A node contains the value plus a reference to the following node.' },
      { d: 'easy', q: 'Insertion at the beginning of a singly linked list takes:', o: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], a: 0, e: 'The new node points to the old head and becomes the head — constant work.' },
      { d: 'medium', q: 'Compared with arrays, linked lists have the disadvantage of:', o: ['Slower insertion', 'No random access to elements', 'Fixed size', 'Higher memory per element only for arrays'], a: 1, e: 'Reaching the k-th node requires traversing k nodes, so access is O(n).' },
      { d: 'medium', q: 'To delete the last node of a singly linked list you must:', o: ['Just remove the head', 'Traverse to the second last node', 'Reverse the list first', 'It is impossible'], a: 1, e: 'You need a reference to the previous node to set its next pointer to null.' },
      { d: 'hard', q: 'A linked list where the last node points back to the first node is called a:', o: ['Doubly linked list', 'Circular linked list', 'Sparse list', 'Heap'], a: 1, e: 'The link from the last node to the first makes the list circular.' },
      { d: 'hard', q: 'Searching a value in a singly linked list of size n costs:', o: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], a: 2, e: 'You may have to visit every node, so it is linear time.' }
    ],
    tree: [
      { d: 'easy', q: 'In a Binary Search Tree, for every node:', o: ['Left child > node > right child', 'Left child < node < right child', 'Both children are equal to the node', 'Children have no order'], a: 1, e: 'The BST ordering property enables fast search, insert and delete.' },
      { d: 'easy', q: 'The root of a tree is:', o: ['The last inserted node', 'The topmost node with no parent', 'Always the largest value', 'A leaf node'], a: 1, e: 'The root is the only node without a parent.' },
      { d: 'medium', q: 'Inorder traversal of a Binary Search Tree produces:', o: ['Random order', 'Ascending sorted order', 'Descending order', 'Level order'], a: 1, e: 'Inorder (left, root, right) visits BST keys in increasing order.' },
      { d: 'medium', q: 'Which traversal visits the node first, then left and right subtrees?', o: ['Inorder', 'Preorder', 'Postorder', 'Level order'], a: 1, e: 'Preorder = Node, Left, Right — useful for copying a tree.' },
      { d: 'hard', q: 'A node that has no children is called a:', o: ['Root', 'Sibling', 'Leaf', 'Internal node'], a: 2, e: 'Leaf nodes sit at the end of a branch and have no descendants.' },
      { d: 'hard', q: 'The worst case height of a BST built from n ascending inserts is:', o: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], a: 2, e: 'Sorted input creates a skewed tree (a chain), giving height n and O(n) search.' }
    ],
    complexity: [
      { d: 'easy', q: 'Big O notation describes:', o: ['Exact running time in seconds', 'The upper bound of growth in operations', 'Memory size in bytes', 'Number of code lines'], a: 1, e: 'Big O expresses how work grows with input size, ignoring constants.' },
      { d: 'easy', q: 'Which is the fastest growing (worst) complexity?', o: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], a: 3, e: 'Quadratic growth dominates all the others as n becomes large.' },
      { d: 'medium', q: 'Accessing an array element by index is:', o: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], a: 0, e: 'Index arithmetic gives direct access in constant time.' },
      { d: 'medium', q: 'Which complexity class do Merge Sort and Heap Sort share?', o: ['O(n²)', 'O(n log n)', 'O(n)', 'O(log n)'], a: 1, e: 'Both guarantee O(n log n) time in every case.' },
      { d: 'hard', q: 'Space complexity of Merge Sort is:', o: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], a: 2, e: 'Merge Sort allocates temporary arrays of total size proportional to n.' },
      { d: 'hard', q: 'If an algorithm performs 2n + 5 operations, its Big O class is:', o: ['O(2n + 5)', 'O(n)', 'O(5)', 'O(n²)'], a: 1, e: 'Constants and lower order terms are dropped, leaving O(n).' }
    ]
  };

  /* Build one quiz instance inside a mount element. */
  function buildQuiz(mount) {
    var key = mount.getAttribute('data-quiz');
    var bank = QUIZ_BANK[key];
    if (!bank) { return; }

    var difficulty = (store.get(KEYS.difficulty, {}) || {})[key] || 'all';
    var attemptsMap = store.get(KEYS.attempts, {}) || {};
    var scoreMap = store.get(KEYS.quizzes, {}) || {};

    function questionsFor(level) {
      return level === 'all' ? bank.slice() : bank.filter(function (item) { return item.d === level; });
    }

    function render() {
      var pool = questionsFor(difficulty);
      var list = pool.map(function (item, index) { return { item: item, index: index }; });

      var html = '';
      html += '<div class="quiz-toolbar">';
      html += '  <label class="field field-inline"><span>Difficulty</span>';
      html += '    <select class="quiz-difficulty">';
      ['all', 'easy', 'medium', 'hard'].forEach(function (level) {
        html += '<option value="' + level + '"' + (level === difficulty ? ' selected' : '') + '>' +
          level.charAt(0).toUpperCase() + level.slice(1) + '</option>';
      });
      html += '    </select></label>';
      html += '  <span class="quiz-meta">' + pool.length + ' question(s) &middot; attempts: ' +
        (attemptsMap[key] || 0) + ' &middot; best: ' + (scoreMap[key] || 0) + '%</span>';
      html += '</div>';

      html += '<form class="quiz-form" novalidate><ol class="quiz-questions">';
      list.forEach(function (entry, i) {
        var item = entry.item;
        html += '<li class="quiz-q" data-index="' + i + '">';
        html += '  <p class="quiz-q-text"><span class="q-num">Q' + (i + 1) + '.</span> ' +
          utils.escapeHtml(item.q) + ' <span class="badge badge-soft badge-xs">' +
          item.d.charAt(0).toUpperCase() + item.d.slice(1) + '</span></p>';
        html += '  <div class="quiz-options">';
        item.o.forEach(function (option, oi) {
          var letter = String.fromCharCode(65 + oi);
          html += '<label class="quiz-option"><input type="radio" name="q' + i + '" value="' + oi + '">' +
            '<span class="opt-letter">' + letter + '</span><span class="opt-text">' +
            utils.escapeHtml(option) + '</span></label>';
        });
        html += '  </div>';
        html += '  <p class="quiz-explain is-hidden"></p>';
        html += '</li>';
      });
      html += '</ol>';
      html += '<div class="action-row">';
      html += '  <button class="btn btn-primary" type="submit">Submit Answers</button>';
      html += '  <button class="btn btn-outline" type="button" data-quiz-retry>Try Again</button>';
      html += '</div>';
      html += '<div class="quiz-result is-hidden" role="status"></div>';
      html += '</form>';

      mount.innerHTML = html;

      var form = mount.querySelector('.quiz-form');
      var resultBox = mount.querySelector('.quiz-result');

      mount.querySelector('.quiz-difficulty').addEventListener('change', function (event) {
        difficulty = event.target.value;
        var map = store.get(KEYS.difficulty, {}) || {};
        map[key] = difficulty;
        store.set(KEYS.difficulty, map);
        render();
      });

      mount.querySelector('[data-quiz-retry]').addEventListener('click', function () {
        render();
      });

      form.addEventListener('submit', function (event) {
        event.preventDefault();
        var answered = 0;
        var correct = 0;
        var unanswered = 0;

        list.forEach(function (entry, i) {
          var item = entry.item;
          var qEl = form.querySelector('.quiz-q[data-index="' + i + '"]');
          var chosen = form.querySelector('input[name="q' + i + '"]:checked');
          var explain = qEl.querySelector('.quiz-explain');

          // Clear previous state
          qEl.classList.remove('is-correct', 'is-wrong');
          Array.prototype.forEach.call(qEl.querySelectorAll('.quiz-option'), function (opt) {
            opt.classList.remove('is-correct', 'is-wrong', 'is-selected');
          });

          if (!chosen) {
            unanswered++;
            qEl.classList.add('is-wrong');
            explain.classList.remove('is-hidden');
            explain.innerHTML = '<strong>Not answered.</strong> Correct answer: ' +
              utils.escapeHtml(item.o[item.a]) + ' &mdash; ' + utils.escapeHtml(item.e);
            // highlight the correct option anyway
            qEl.querySelectorAll('.quiz-option')[item.a].classList.add('is-correct');
            return;
          }

          answered++;
          var picked = parseInt(chosen.value, 10);
          chosen.parentNode.classList.add('is-selected');

          if (picked === item.a) {
            correct++;
            qEl.classList.add('is-correct');
            chosen.parentNode.classList.add('is-correct');
            explain.innerHTML = '<strong>Correct!</strong> ' + utils.escapeHtml(item.e);
          } else {
            qEl.classList.add('is-wrong');
            chosen.parentNode.classList.add('is-wrong');
            qEl.querySelectorAll('.quiz-option')[item.a].classList.add('is-correct');
            explain.innerHTML = '<strong>Incorrect.</strong> Correct answer: ' +
              utils.escapeHtml(item.o[item.a]) + ' &mdash; ' + utils.escapeHtml(item.e);
          }
          explain.classList.remove('is-hidden');
        });

        var percent = list.length ? Math.round((correct / list.length) * 100) : 0;
        attemptsMap[key] = (attemptsMap[key] || 0) + 1;
        scoreMap[key] = Math.max(scoreMap[key] || 0, percent);
        store.set(KEYS.attempts, attemptsMap);
        store.set(KEYS.quizzes, scoreMap);

        var grade = percent >= 85 ? 'Excellent' : percent >= 60 ? 'Good' : 'Needs practice';
        var tone = percent >= 85 ? 'ok' : percent >= 60 ? 'warn' : 'danger';
        resultBox.className = 'quiz-result is-' + tone;
        resultBox.innerHTML = '<strong>Score: ' + correct + '/' + list.length + ' (' + percent + '%)</strong><br>' +
          'Grade: ' + grade + (unanswered ? ' &middot; Unanswered: ' + unanswered : '') +
          '<br>Review the explanations above, then press "Try Again".';
        resultBox.classList.remove('is-hidden');

        updateDashboardStats();
        toast('Quiz submitted: ' + percent + '%', percent >= 60 ? 'success' : 'warn');
      });
    }

    render();
  }

  function mountQuizzes() {
    Array.prototype.forEach.call(document.querySelectorAll('.quiz-mount'), buildQuiz);
  }

  /* ---------------------------------------------------------------------------
     9. DASHBOARD STATISTICS
  --------------------------------------------------------------------------- */
  function updateDashboardStats() {
    var scoreMap = store.get(KEYS.quizzes, {}) || {};
    var best = 0;
    Object.keys(scoreMap).forEach(function (key) {
      if (typeof scoreMap[key] === 'number' && scoreMap[key] > best) { best = scoreMap[key]; }
    });
    var el = document.getElementById('statQuizScore');
    if (el) { el.textContent = best; }
    updateProgress();
  }

  /* ---------------------------------------------------------------------------
     10. COMPLEXITY GROWTH CHART (pure CSS bars, no external library needed)
  --------------------------------------------------------------------------- */
  function buildComplexityChart() {
    var wrap = document.getElementById('complexityChart');
    if (!wrap) { return; }
    var n = 1000;
    var rows = [
      { label: 'O(1)', value: 1, text: '1 operation' },
      { label: 'O(log n)', value: Math.log2(n), text: Math.round(Math.log2(n)) + ' operations' },
      { label: 'O(n)', value: n, text: '1,000 operations' },
      { label: 'O(n log n)', value: n * Math.log2(n), text: '≈ 10,000 operations' },
      { label: 'O(n²)', value: n * n, text: '1,000,000 operations' }
    ];
    var max = rows[rows.length - 1].value;
    var html = '';
    rows.forEach(function (row) {
      // Logarithmic width keeps the O(1) bar visible next to O(n²).
      var width = Math.max(5, (Math.log10(row.value + 1) / Math.log10(max + 1)) * 100);
      html += '<div class="chart-row" tabindex="0" title="' + row.label + ' → ' + row.text +
        ' for n = 1,000">' +
        '<span class="chart-label">' + row.label + '</span>' +
        '<span class="chart-track"><span class="chart-bar" style="--w:' + width.toFixed(1) + '%"></span></span>' +
        '<span class="chart-value">' + row.text + '</span>' +
        '</div>';
    });
    wrap.innerHTML = html;
  }

  /* ---------------------------------------------------------------------------
     10b. QUIZ CENTER - randomised 20-question exam
     Reuses the same QUIZ_BANK as the per-module quizzes (no duplicated content):
     it flattens every question, shuffles, and draws a fresh set each attempt.
  --------------------------------------------------------------------------- */
  var EXAM_KEYS = { best: 'dsa:examBest', attempts: 'dsa:examAttempts' };
  var EXAM_SIZE = 20;

  /* Human-readable labels for the progress dashboard. */
  var MODULE_LABELS = {
    dashboard: 'Dashboard',
    sorting: 'Sorting Algorithms',
    searching: 'Searching Algorithms',
    structures: 'Data Structures',
    complexity: 'Algorithm Complexity',
    learn: 'Learn & Practice',
    quiz: 'Quiz Center',
    about: 'About Project',
    contact: 'Contact'
  };
  var QUIZ_LABELS = {
    dashboard: 'Dashboard Basics',
    sorting: 'Sorting',
    searching: 'Searching',
    stack: 'Stack',
    queue: 'Queue',
    linkedlist: 'Linked List',
    tree: 'Binary Tree',
    complexity: 'Complexity'
  };

  /* Flatten the bank into a single list of questions (order preserved). */
  function examPool() {
    var pool = [];
    Object.keys(QUIZ_BANK).forEach(function (key) {
      QUIZ_BANK[key].forEach(function (item) { pool.push(item); });
    });
    return pool;
  }

  /* Fisher-Yates shuffle on a copy (never mutates the source). */
  function shuffle(list) {
    var arr = list.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr;
  }

  function renderExamStats() {
    var best = store.get(EXAM_KEYS.best, 0) || 0;
    var attempts = store.get(EXAM_KEYS.attempts, 0) || 0;
    var bestEl = document.getElementById('examBest');
    var attEl = document.getElementById('examAttempts');
    var poolEl = document.getElementById('examPoolSize');
    if (bestEl) { bestEl.textContent = best + '%'; }
    if (attEl) { attEl.textContent = attempts; }
    if (poolEl) { poolEl.textContent = examPool().length; }
  }

  /* Build (or rebuild) a fresh random exam inside #examMount. */
  function buildExam() {
    var mount = document.getElementById('examMount');
    if (!mount) { return; }

    var questions = shuffle(examPool()).slice(0, EXAM_SIZE);

    var html = '';
    html += '<form class="quiz-form" novalidate><ol class="quiz-questions">';
    questions.forEach(function (item, i) {
      html += '<li class="quiz-q" data-index="' + i + '">';
      html += '  <p class="quiz-q-text"><span class="q-num">Q' + (i + 1) + '.</span> ' +
        utils.escapeHtml(item.q) + ' <span class="badge badge-soft badge-xs">' +
        item.d.charAt(0).toUpperCase() + item.d.slice(1) + '</span></p>';
      html += '  <div class="quiz-options">';
      item.o.forEach(function (option, oi) {
        var letter = String.fromCharCode(65 + oi);
        html += '<label class="quiz-option"><input type="radio" name="exq' + i + '" value="' + oi + '">' +
          '<span class="opt-letter">' + letter + '</span><span class="opt-text">' +
          utils.escapeHtml(option) + '</span></label>';
      });
      html += '  </div>';
      html += '  <p class="quiz-explain is-hidden"></p>';
      html += '</li>';
    });
    html += '</ol>';
    html += '<div class="action-row">';
    html += '  <button class="btn btn-primary" type="submit">Submit Exam</button>';
    html += '  <button class="btn btn-outline" type="button" id="examRetryBtn">Try Again</button>';
    html += '</div>';
    html += '<div class="quiz-result is-hidden" role="status"></div>';
    html += '</form>';

    mount.innerHTML = html;

    var form = mount.querySelector('.quiz-form');
    var resultBox = mount.querySelector('.quiz-result');

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var correct = 0;
      var unanswered = 0;

      questions.forEach(function (item, i) {
        var qEl = form.querySelector('.quiz-q[data-index="' + i + '"]');
        var chosen = form.querySelector('input[name="exq' + i + '"]:checked');
        var explain = qEl.querySelector('.quiz-explain');

        qEl.classList.remove('is-correct', 'is-wrong');
        Array.prototype.forEach.call(qEl.querySelectorAll('.quiz-option'), function (opt) {
          opt.classList.remove('is-correct', 'is-wrong', 'is-selected');
        });

        if (!chosen) {
          unanswered++;
          qEl.classList.add('is-wrong');
          qEl.querySelectorAll('.quiz-option')[item.a].classList.add('is-correct');
          explain.innerHTML = '<strong>Not answered.</strong> Correct answer: ' +
            utils.escapeHtml(item.o[item.a]) + ' &mdash; ' + utils.escapeHtml(item.e);
          explain.classList.remove('is-hidden');
          return;
        }

        var picked = parseInt(chosen.value, 10);
        chosen.parentNode.classList.add('is-selected');
        if (picked === item.a) {
          correct++;
          qEl.classList.add('is-correct');
          chosen.parentNode.classList.add('is-correct');
          explain.innerHTML = '<strong>Correct!</strong> ' + utils.escapeHtml(item.e);
        } else {
          qEl.classList.add('is-wrong');
          chosen.parentNode.classList.add('is-wrong');
          qEl.querySelectorAll('.quiz-option')[item.a].classList.add('is-correct');
          explain.innerHTML = '<strong>Incorrect.</strong> Correct answer: ' +
            utils.escapeHtml(item.o[item.a]) + ' &mdash; ' + utils.escapeHtml(item.e);
        }
        explain.classList.remove('is-hidden');
      });

      var percent = questions.length ? Math.round((correct / questions.length) * 100) : 0;
      var prevBest = store.get(EXAM_KEYS.best, 0) || 0;
      store.set(EXAM_KEYS.best, Math.max(prevBest, percent));
      store.set(EXAM_KEYS.attempts, (store.get(EXAM_KEYS.attempts, 0) || 0) + 1);
      renderExamStats();

      var grade = percent >= 85 ? 'Excellent' : percent >= 60 ? 'Good' : 'Needs practice';
      var tone = percent >= 85 ? 'ok' : percent >= 60 ? 'warn' : 'danger';
      resultBox.className = 'quiz-result is-' + tone;
      resultBox.innerHTML = '<strong>Score: ' + correct + '/' + questions.length + ' (' + percent + '%)</strong><br>' +
        'Grade: ' + grade + (unanswered ? ' &middot; Unanswered: ' + unanswered : '') +
        '<br>Review the explanations above, then press "New Exam" for a fresh random set.';
      resultBox.classList.remove('is-hidden');

      toast('Exam submitted: ' + percent + '%', percent >= 60 ? 'success' : 'warn');
      refreshProgressDashboard();
    });

    mount.querySelector('#examRetryBtn').addEventListener('click', function () { buildExam(); });
  }

  function initQuizCenter() {
    if (!document.getElementById('examMount')) { return; }
    renderExamStats();
    buildExam();
    var newBtn = document.getElementById('examNewBtn');
    if (newBtn) {
      newBtn.addEventListener('click', function () {
        buildExam();
        toast('New 20-question exam generated.', 'info');
      });
    }
  }

  /* ---------------------------------------------------------------------------
     10c. STUDENT PROGRESS DASHBOARD (Local Storage)
     Summarises visited modules and quiz performance from the same keys used by
     the sidebar progress card, with a reset option.
  --------------------------------------------------------------------------- */
  function setText(id, value) {
    var el = document.getElementById(id);
    if (el) { el.textContent = value; }
  }

  function refreshProgressDashboard() {
    if (!document.getElementById('progressDashboard')) { return; }

    var visited = store.get(KEYS.visited, []) || [];
    var modules = VIEW_ORDER.filter(function (v) { return Boolean(MODULE_LABELS[v]); });
    var visitedCount = modules.filter(function (m) { return visited.indexOf(m) !== -1; }).length;
    var percent = modules.length ? Math.round((visitedCount / modules.length) * 100) : 0;

    setText('progModulesVisited', visitedCount + '/' + modules.length);
    var fill = document.getElementById('progressDashFill');
    if (fill) { fill.style.width = percent + '%'; }
    var hint = document.getElementById('progressDashHint');
    if (hint) {
      hint.textContent = percent === 100
        ? 'Great job! You explored every module.'
        : (modules.length - visitedCount) + ' module(s) remaining.';
    }

    var listEl = document.getElementById('progModuleList');
    if (listEl) {
      listEl.innerHTML = modules.map(function (m) {
        var isDone = visited.indexOf(m) !== -1;
        return '<li class="checklist-item' + (isDone ? ' is-done' : '') + '">' +
          '<span class="check-mark">' + (isDone ? '&#10004;' : '&#9675;') + '</span>' +
          utils.escapeHtml(MODULE_LABELS[m]) + '</li>';
      }).join('');
    }

    var scoreMap = store.get(KEYS.quizzes, {}) || {};
    var attemptsMap = store.get(KEYS.attempts, {}) || {};
    var quizKeys = Object.keys(QUIZ_LABELS);
    var attemptedCount = 0;
    var best = 0;
    var sum = 0;
    var counted = 0;
    quizKeys.forEach(function (key) {
      var score = scoreMap[key] || 0;
      if ((attemptsMap[key] || 0) > 0) { attemptedCount++; }
      if (score > best) { best = score; }
      if (score > 0) { sum += score; counted++; }
    });

    setText('progQuizzesDone', attemptedCount + '/' + quizKeys.length);
    setText('progBestScore', best + '%');
    setText('progAvgScore', (counted ? Math.round(sum / counted) : 0) + '%');

    var tbody = document.querySelector('#progQuizTable tbody');
    if (tbody) {
      tbody.innerHTML = quizKeys.map(function (key) {
        return '<tr><td>' + utils.escapeHtml(QUIZ_LABELS[key]) + '</td><td>' +
          (attemptsMap[key] || 0) + '</td><td>' + (scoreMap[key] || 0) + '%</td></tr>';
      }).join('');
    }
  }

  function initProgressDashboard() {
    if (!document.getElementById('progressDashboard')) { return; }

    var resetBtn = document.getElementById('progressResetBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        var ok = window.confirm('Reset all learning progress, quiz scores and exam results? This cannot be undone.');
        if (!ok) { return; }
        store.remove(KEYS.visited);
        store.remove(KEYS.quizzes);
        store.remove(KEYS.attempts);
        store.remove(KEYS.difficulty);
        store.remove(EXAM_KEYS.best);
        store.remove(EXAM_KEYS.attempts);
        markVisited(currentView); // keep the page you are on marked as visited
        updateDashboardStats();
        renderExamStats();
        refreshProgressDashboard();
        toast('Learning progress has been reset.', 'success');
      });
    }

    refreshProgressDashboard();
  }

  /* ---------------------------------------------------------------------------
     10d. INTERACTIVE COMPLEXITY ANALYZER
     Lets the learner pick any supported algorithm / operation and an input size,
     then reports best / average / worst time, space and an operation estimate.
  --------------------------------------------------------------------------- */
  var ANALYZER_DATA = {
    'Bubble Sort': { best: 'O(n)', avg: 'O(n²)', worst: 'O(n²)', space: 'O(1)', fBest: function (n) { return n; }, fAvg: function (n) { return n * n; }, fWorst: function (n) { return n * n; } },
    'Selection Sort': { best: 'O(n²)', avg: 'O(n²)', worst: 'O(n²)', space: 'O(1)', fBest: function (n) { return n * n; }, fAvg: function (n) { return n * n; }, fWorst: function (n) { return n * n; } },
    'Insertion Sort': { best: 'O(n)', avg: 'O(n²)', worst: 'O(n²)', space: 'O(1)', fBest: function (n) { return n; }, fAvg: function (n) { return n * n; }, fWorst: function (n) { return n * n; } },
    'Merge Sort': { best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)', fBest: function (n) { return n * Math.log2(n); }, fAvg: function (n) { return n * Math.log2(n); }, fWorst: function (n) { return n * Math.log2(n); } },
    'Quick Sort': { best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n²)', space: 'O(log n)', fBest: function (n) { return n * Math.log2(n); }, fAvg: function (n) { return n * Math.log2(n); }, fWorst: function (n) { return n * n; } },
    'Heap Sort': { best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n log n)', space: 'O(1)', fBest: function (n) { return n * Math.log2(n); }, fAvg: function (n) { return n * Math.log2(n); }, fWorst: function (n) { return n * Math.log2(n); } },
    'Linear Search': { best: 'O(1)', avg: 'O(n)', worst: 'O(n)', space: 'O(1)', fBest: function () { return 1; }, fAvg: function (n) { return n; }, fWorst: function (n) { return n; } },
    'Binary Search': { best: 'O(1)', avg: 'O(log n)', worst: 'O(log n)', space: 'O(1)', fBest: function () { return 1; }, fAvg: function (n) { return Math.log2(n); }, fWorst: function (n) { return Math.log2(n); } },
    'Stack push / pop': { best: 'O(1)', avg: 'O(1)', worst: 'O(1)', space: 'O(1)', fBest: function () { return 1; }, fAvg: function () { return 1; }, fWorst: function () { return 1; } },
    'Queue enqueue / dequeue': { best: 'O(1)', avg: 'O(1)', worst: 'O(1)', space: 'O(1)', fBest: function () { return 1; }, fAvg: function () { return 1; }, fWorst: function () { return 1; } },
    'Linked list insert (head)': { best: 'O(1)', avg: 'O(1)', worst: 'O(1)', space: 'O(1)', fBest: function () { return 1; }, fAvg: function () { return 1; }, fWorst: function () { return 1; } },
    'Linked list search': { best: 'O(1)', avg: 'O(n)', worst: 'O(n)', space: 'O(1)', fBest: function () { return 1; }, fAvg: function (n) { return n; }, fWorst: function (n) { return n; } },
    'BST insert / search (balanced)': { best: 'O(log n)', avg: 'O(log n)', worst: 'O(log n)', space: 'O(1)', fBest: function (n) { return Math.log2(n); }, fAvg: function (n) { return Math.log2(n); }, fWorst: function (n) { return Math.log2(n); } },
    'BST insert / search (skewed)': { best: 'O(log n)', avg: 'O(n)', worst: 'O(n)', space: 'O(1)', fBest: function (n) { return Math.log2(n); }, fAvg: function (n) { return n; }, fWorst: function (n) { return n; } }
  };
  var ANALYZER_SIZES = [10, 100, 1000, 10000, 100000, 1000000];

  /* Compactly format large operation counts (12,000 -> 12.00 thousand style). */
  function formatOps(num) {
    if (num >= 1e12) { return (num / 1e12).toFixed(2) + ' trillion'; }
    if (num >= 1e9) { return (num / 1e9).toFixed(2) + ' billion'; }
    if (num >= 1e6) { return (num / 1e6).toFixed(2) + ' million'; }
    return Math.round(num).toLocaleString();
  }

  function buildAnalyzerChart(n) {
    var wrap = document.getElementById('analyzerChart');
    if (!wrap) { return; }
    var rows = [
      { label: 'O(1)', value: 1 },
      { label: 'O(log n)', value: Math.max(1, Math.log2(n)) },
      { label: 'O(n)', value: n },
      { label: 'O(n log n)', value: n * Math.log2(n) },
      { label: 'O(n²)', value: n * n }
    ];
    var max = rows[rows.length - 1].value;
    var html = '';
    rows.forEach(function (row) {
      var width = Math.max(4, (Math.log10(row.value + 1) / Math.log10(max + 1)) * 100);
      html += '<div class="chart-row" tabindex="0" title="' + row.label + ' \u2192 ' +
        formatOps(row.value) + ' operations for n = ' + n.toLocaleString() + '">' +
        '<span class="chart-label">' + row.label + '</span>' +
        '<span class="chart-track"><span class="chart-bar" style="--w:' + width.toFixed(1) + '%"></span></span>' +
        '<span class="chart-value">' + formatOps(row.value) + '</span>' +
        '</div>';
    });
    wrap.innerHTML = html;
  }

  function initComplexityAnalyzer() {
    var select = document.getElementById('analyzerAlgo');
    var sizeSlider = document.getElementById('analyzerSize');
    if (!select || !sizeSlider) { return; }

    select.innerHTML = Object.keys(ANALYZER_DATA).map(function (name) {
      return '<option value="' + utils.escapeHtml(name) + '">' + utils.escapeHtml(name) + '</option>';
    }).join('');

    function render() {
      var data = ANALYZER_DATA[select.value];
      if (!data) { data = ANALYZER_DATA['Bubble Sort']; }
      var index = utils.clamp(parseInt(sizeSlider.value, 10) || 3, 1, ANALYZER_SIZES.length);
      var n = ANALYZER_SIZES[index - 1];

      setText('analyzerSizeValue', n.toLocaleString());
      setText('analyzerBest', data.best);
      setText('analyzerAvg', data.avg);
      setText('analyzerWorst', data.worst);
      setText('analyzerSpace', data.space);

      var est = document.getElementById('analyzerEstimate');
      if (est) {
        est.innerHTML = '<strong>Estimated worst-case operations</strong> for n = ' +
          n.toLocaleString() + ': about ' + formatOps(data.fWorst(n)) + '.';
      }
      buildAnalyzerChart(n);
    }

    select.addEventListener('change', render);
    sizeSlider.addEventListener('input', render);
    render();
  }

  /* ---------------------------------------------------------------------------
     11. CONTACT FORM (validation + Local Storage)
  --------------------------------------------------------------------------- */
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;

  function setFieldError(fieldId, message) {
    var input = document.getElementById(fieldId);
    var error = document.querySelector('[data-error-for="' + fieldId + '"]');
    if (input) { input.classList.toggle('is-invalid', Boolean(message)); }
    if (error) { error.textContent = message || ''; }
    return !message;
  }

  function validateContact() {
    var name = document.getElementById('contactName').value.trim();
    var email = document.getElementById('contactEmail').value.trim();
    var subject = document.getElementById('contactSubject').value.trim();
    var message = document.getElementById('contactMessage').value.trim();
    var ok = true;

    ok = setFieldError('contactName', name.length < 2 ? 'Please enter your full name (at least 2 characters).' : '') && ok;
    ok = setFieldError('contactEmail', !EMAIL_RE.test(email) ? 'Please enter a valid email address (e.g. name@example.com).' : '') && ok;
    ok = setFieldError('contactSubject', subject.length < 3 ? 'Subject must be at least 3 characters long.' : '') && ok;
    ok = setFieldError('contactMessage', message.length < 10 ? 'Message must be at least 10 characters long.' : '') && ok;

    return { ok: ok, data: { name: name, email: email, subject: subject, message: message } };
  }

  function renderMessages() {
    var list = store.get(KEYS.messages, []) || [];
    var wrap = document.getElementById('contactSaved');
    var countEl = document.getElementById('contactCount');
    if (countEl) { countEl.textContent = list.length; }
    if (!wrap) { return; }

    if (!list.length) {
      wrap.innerHTML = '<p class="empty-note">No messages saved yet.</p>';
      return;
    }
    wrap.innerHTML = list.slice().reverse().map(function (msg) {
      return '<article class="message-card" data-id="' + utils.escapeHtml(msg.id) + '">' +
        '<div class="message-head"><strong>' + utils.escapeHtml(msg.subject) + '</strong>' +
        '<button class="icon-btn tiny" data-delete-message="' + utils.escapeHtml(msg.id) + '" title="Delete message">&#10005;</button></div>' +
        '<p class="message-meta">' + utils.escapeHtml(msg.name) + ' &middot; ' + utils.escapeHtml(msg.email) +
        ' &middot; ' + utils.escapeHtml(msg.at) + '</p>' +
        '<p class="message-body">' + utils.escapeHtml(msg.message) + '</p>' +
        '</article>';
    }).join('');
  }

  function initContactForm() {
    var form = document.getElementById('contactForm');
    if (!form) { return; }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var check = validateContact();
      var feedback = document.getElementById('contactFeedback');

      if (!check.ok) {
        if (feedback) { feedback.textContent = 'Please correct the highlighted fields.'; }
        toast('Please fix the highlighted fields.', 'error');
        return;
      }

      var messages = store.get(KEYS.messages, []) || [];
      messages.push({
        id: 'msg-' + Date.now(),
        name: check.data.name,
        email: check.data.email,
        subject: check.data.subject,
        message: check.data.message,
        at: new Date().toLocaleString()
      });
      store.set(KEYS.messages, messages);

      form.reset();
      ['contactName', 'contactEmail', 'contactSubject', 'contactMessage'].forEach(function (id) {
        setFieldError(id, '');
      });
      renderMessages();
      if (feedback) { feedback.textContent = 'Message saved locally. Thank you for your feedback!'; }
      toast('Message saved successfully.', 'success');
    });

    form.addEventListener('reset', function () {
      ['contactName', 'contactEmail', 'contactSubject', 'contactMessage'].forEach(function (id) {
        setFieldError(id, '');
      });
      var feedback = document.getElementById('contactFeedback');
      if (feedback) { feedback.textContent = ''; }
    });

    // Live validation on blur keeps feedback friendly for beginners.
    ['contactName', 'contactEmail', 'contactSubject', 'contactMessage'].forEach(function (id) {
      var input = document.getElementById(id);
      if (!input) { return; }
      input.addEventListener('blur', function () {
        var check = validateContact();
        if (!check.ok) { /* errors already rendered by validateContact */ }
      });
    });

    var saved = document.getElementById('contactSaved');
    if (saved) {
      saved.addEventListener('click', function (event) {
        var btn = event.target.closest('[data-delete-message]');
        if (!btn) { return; }
        var id = btn.getAttribute('data-delete-message');
        var list = (store.get(KEYS.messages, []) || []).filter(function (m) { return m.id !== id; });
        store.set(KEYS.messages, list);
        renderMessages();
        toast('Message deleted.', 'info');
      });
    }

    var clearBtn = document.getElementById('contactClearBtn');
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        if (!(store.get(KEYS.messages, []) || []).length) {
          toast('There are no saved messages.', 'info');
          return;
        }
        store.remove(KEYS.messages);
        renderMessages();
        toast('All saved messages cleared.', 'success');
      });
    }

    renderMessages();
  }

  /* ---------------------------------------------------------------------------
     12. DATA STRUCTURE TABS
  --------------------------------------------------------------------------- */
  function initDsTabs() {
    var tabs = document.querySelectorAll('.ds-tab');
    if (!tabs.length) { return; }
    Array.prototype.forEach.call(tabs, function (tab) {
      tab.addEventListener('click', function () {
        var target = tab.getAttribute('data-ds-target');
        Array.prototype.forEach.call(tabs, function (t) { t.classList.toggle('is-active', t === tab); });
        Array.prototype.forEach.call(document.querySelectorAll('.ds-panel'), function (panel) {
          panel.classList.toggle('is-hidden', panel.id !== target);
        });
        bus.emit('ds:panel', target);
      });
    });
  }

  /* ---------------------------------------------------------------------------
     13. MISC: clock + reveal-on-scroll animation
  --------------------------------------------------------------------------- */
  function initClock() {
    var el = document.getElementById('topClock');
    if (!el) { return; }
    function tick() {
      var now = new Date();
      el.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    tick();
    window.setInterval(tick, 30000);
  }

  function initReveal() {
    if (!('IntersectionObserver' in window)) { return; }
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) { return; }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    Array.prototype.forEach.call(document.querySelectorAll('.card'), function (card) {
      card.classList.add('reveal');
      observer.observe(card);
    });
  }

  /* ---------------------------------------------------------------------------
     14. PUBLIC API + BOOTSTRAP
  --------------------------------------------------------------------------- */
  window.DSA = {
    version: '1.0.0',
    KEYS: KEYS,
    store: store,
    utils: utils,
    Playback: Playback,
    toast: toast,
    on: bus.on,
    emit: bus.emit,
    showView: showView,
    getCurrentView: function () { return currentView; },
    /* Modules register themselves here; init() runs once the DOM is ready. */
    modules: {},
    register: function (name, moduleObject) {
      window.DSA.modules[name] = moduleObject;
    }
  };

  document.addEventListener('DOMContentLoaded', function () {
    // Theme must be applied before anything paints visually heavy.
    applyTheme(store.get(KEYS.theme, 'dark'));

    // Sidebar / navigation
    Array.prototype.forEach.call(document.querySelectorAll('.nav-link'), function (link) {
      link.addEventListener('click', function (event) {
        event.preventDefault();
        showView(link.getAttribute('data-view'));
      });
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-goto]'), function (btn) {
      btn.addEventListener('click', function () { showView(btn.getAttribute('data-goto')); });
    });
    var menuToggle = document.getElementById('menuToggle');
    if (menuToggle) { menuToggle.addEventListener('click', openSidebar); }
    var backdrop = document.getElementById('sidebarBackdrop');
    if (backdrop) { backdrop.addEventListener('click', closeSidebar); }
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') { closeSidebar(); }
    });

    var themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
      themeToggle.addEventListener('click', function () {
        var next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        applyTheme(next);
        toast(next === 'light' ? 'Light theme enabled' : 'Dark theme enabled', 'info');
      });
    }

    // Static content + widgets
    mountQuizzes();
    buildComplexityChart();
    initQuizCenter();
    initProgressDashboard();
    initComplexityAnalyzer();
    initContactForm();
    initDsTabs();
    initClock();
    initReveal();
    updateDashboardStats();

    // Initialise every registered visualizer module (sorting, searching, ...).
    Object.keys(window.DSA.modules).forEach(function (name) {
      var mod = window.DSA.modules[name];
      try {
        if (mod && typeof mod.init === 'function') { mod.init(); }
      } catch (err) {
        console.error('Failed to initialise module "' + name + '":', err);
        toast('Module "' + name + '" failed to load.', 'error');
      }
    });

    // Restore the last visited view (hash in the URL wins if present).
    var hashView = (window.location.hash || '').replace('#', '');
    var savedView = hashView || store.get(KEYS.view, 'dashboard');
    showView(VIEW_ORDER.indexOf(savedView) === -1 ? 'dashboard' : savedView, true);

    window.addEventListener('hashchange', function () {
      var view = (window.location.hash || '').replace('#', '');
      if (VIEW_ORDER.indexOf(view) !== -1 && view !== currentView) { showView(view); }
    });

    bus.emit('app:ready');
  });
})();
