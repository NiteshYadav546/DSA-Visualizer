/* =============================================================================
   DSA Visualizer - learning.js
   "Learn & Practice Questions" module.

   140 original, technically-checked questions across SEVEN topics:
       Sorting, Searching, Stack, Queue, Linked List, Binary Tree, Complexity.
   Every topic contains exactly 10 MCQs + 5 True/False + 5 short-answer items.

   Two study modes:
     - Learning Mode : read every question, the correct answer and an explanation.
     - Practice Mode : answer one question at a time, get instant interactive
                       feedback, navigate with Next / Previous, and receive a
                       final score with a full correct/incorrect review.

   Best scores and attempt counts are persisted in Local Storage and shown on a
   topic-wise Learning Dashboard.

   Author : Nitesh Yadav (Roll No. 11232688)
   Project: B.Tech Industrial Training Project - Hitbullseye
   ========================================================================== */
(function () {
  'use strict';

  var DSA = window.DSA;
  if (!DSA) { return; }
  var utils = DSA.utils;
  var store = DSA.store;
  var toast = DSA.toast;

  /* Local Storage keys used only by this module. */
  var KEYS = {
    best: 'dsa:learnScores',      // { topicId: bestPercent }
    attempts: 'dsa:learnAttempts' // { topicId: attempts }
  };

  /* The seven topics shown on the Learning Dashboard. */
  var TOPICS = [
    { id: 'sorting',    label: 'Sorting Algorithms',     icon: '&#8645;' },
    { id: 'searching',  label: 'Searching Algorithms',   icon: '&#8981;' },
    { id: 'stack',      label: 'Stack',                  icon: '&#9707;' },
    { id: 'queue',      label: 'Queue',                  icon: '&#9776;' },
    { id: 'linkedlist', label: 'Linked List',            icon: '&#128279;' },
    { id: 'tree',       label: 'Binary Tree',            icon: '&#127794;' },
    { id: 'complexity', label: 'Time & Space Complexity', icon: '&#8721;' }
  ];

  /* ---------------------------------------------------------------------------
     QUESTION BANK  (140 items)
     Shape:
       MCQ : { t:'mcq', d:'easy|medium|hard', q, o:[4 options], a:<index>, e }
       TF  : { t:'tf',  d, q, a:0|1 (0 = True, 1 = False), e }
       SA  : { t:'sa',  d, q, a:'canonical answer', accept:[...], e }
  --------------------------------------------------------------------------- */
  var LEARN_BANK = {

    /* ===================== 1. SORTING (20) ===================== */
    sorting: [
      /* --- MCQ x10 --- */
      { t: 'mcq', d: 'easy', q: 'Which sorting algorithm repeatedly compares adjacent elements and swaps them if they are out of order?', o: ['Merge Sort', 'Bubble Sort', 'Selection Sort', 'Heap Sort'], a: 1, e: 'Bubble Sort compares each neighbouring pair and swaps them, so the largest element "bubbles" to the end of every pass.' },
      { t: 'mcq', d: 'easy', q: 'Which algorithm repeatedly finds the smallest element in the unsorted part and moves it to the front?', o: ['Insertion Sort', 'Selection Sort', 'Quick Sort', 'Merge Sort'], a: 1, e: 'Selection Sort scans the unsorted region for the minimum and places it at the start of that region.' },
      { t: 'mcq', d: 'easy', q: 'Which sorting algorithm builds the sorted list one element at a time by placing each element into its correct position?', o: ['Bubble Sort', 'Selection Sort', 'Insertion Sort', 'Heap Sort'], a: 2, e: 'Insertion Sort takes the next element and inserts it into the already-sorted prefix, shifting larger elements to the right.' },
      { t: 'mcq', d: 'medium', q: 'Which sorting algorithm is stable and guarantees O(n log n) time in the worst case?', o: ['Quick Sort', 'Heap Sort', 'Merge Sort', 'Selection Sort'], a: 2, e: 'Merge Sort always splits and merges in O(n log n) and preserves the relative order of equal elements.' },
      { t: 'mcq', d: 'medium', q: 'In Quick Sort, what is the element used to split the array into two partitions called?', o: ['Sentinel', 'Median', 'Pivot', 'Anchor'], a: 2, e: 'The pivot divides the array into elements smaller than it and elements greater than it.' },
      { t: 'mcq', d: 'medium', q: 'Heap Sort is built on which data structure?', o: ['Binary heap', 'Hash table', 'Linked list', 'Stack'], a: 0, e: 'Heap Sort builds a max-heap (a complete binary tree stored in an array) and repeatedly extracts the maximum.' },
      { t: 'mcq', d: 'medium', q: 'What is the best-case time complexity of Insertion Sort?', o: ['O(n²)', 'O(n log n)', 'O(n)', 'O(log n)'], a: 2, e: 'On already-sorted input each element needs only one comparison, giving a linear O(n) best case.' },
      { t: 'mcq', d: 'hard', q: 'Quick Sort degrades to O(n²) when the pivot is always the first element and the input is:', o: ['Already sorted', 'All negative', 'Of even length', 'Containing duplicates'], a: 0, e: 'Choosing the first element as pivot with sorted (or reverse-sorted) input creates maximally unbalanced partitions of size n-1 and 0.' },
      { t: 'mcq', d: 'hard', q: 'Which statement about Selection Sort is TRUE?', o: ['It is a stable sort', 'It runs in O(n log n)', 'It performs about n²/2 comparisons for every input', 'It needs O(n) extra memory'], a: 2, e: 'Selection Sort always scans the whole unsorted region, so its comparison count is about n(n-1)/2 regardless of the input order.' },
      { t: 'mcq', d: 'hard', q: 'Why does Merge Sort need O(n) auxiliary space?', o: ['It stores a hash table', 'It keeps temporary arrays while merging', 'It uses recursion on every element', 'It sorts a copy of the keys'], a: 1, e: 'Merging two sorted runs needs a temporary buffer whose total size is proportional to n.' },

      /* --- True / False x5 --- */
      { t: 'tf', d: 'easy', q: 'Bubble Sort is a stable sorting algorithm.', a: 0, e: 'True - it only swaps when the left element is strictly greater, so equal elements keep their relative order.' },
      { t: 'tf', d: 'easy', q: 'Selection Sort is a stable sorting algorithm.', a: 1, e: 'False - swapping the minimum into place can move an equal element past another, breaking stability.' },
      { t: 'tf', d: 'medium', q: 'Quick Sort sorts the array in place, using only O(log n) stack space on average.', a: 0, e: 'True - Quick Sort rearranges elements inside the array and needs only the recursion stack.' },
      { t: 'tf', d: 'medium', q: 'Heap Sort requires O(n) extra memory.', a: 1, e: 'False - Heap Sort is an in-place algorithm that needs only O(1) auxiliary space.' },
      { t: 'tf', d: 'hard', q: 'The exact number of comparisons made by Merge Sort is always n·log2(n).', a: 1, e: 'False - Merge Sort is Θ(n log n) asymptotically, but the exact count depends on the input and is not always n·log2(n).' },

      /* --- Short answer x5 --- */
      { t: 'sa', d: 'easy', q: 'Which sorting algorithm repeatedly finds the smallest remaining element and places it at the front?', a: 'Selection Sort', accept: ['selection sort', 'selection'], e: 'Selection Sort selects the minimum of the unsorted part and swaps it into position.' },
      { t: 'sa', d: 'easy', q: 'Which sorting algorithm passes through the list comparing and swapping only adjacent elements?', a: 'Bubble Sort', accept: ['bubble sort', 'bubble'], e: 'Bubble Sort compares adjacent pairs on every pass, moving large elements towards the end.' },
      { t: 'sa', d: 'medium', q: 'In Quick Sort, what is the element that splits the array into two partitions called?', a: 'Pivot', accept: ['pivot'], e: 'The pivot partitions the array into values smaller than it and values greater than it.' },
      { t: 'sa', d: 'medium', q: 'Which divide-and-conquer algorithm splits the array into halves, sorts them recursively and then merges them?', a: 'Merge Sort', accept: ['merge sort', 'mergesort', 'merge'], e: 'Merge Sort recursively sorts each half and then merges the two sorted halves.' },
      { t: 'sa', d: 'hard', q: 'What is the worst-case time complexity of Quick Sort in Big O notation?', a: 'O(n^2)', accept: ['o(n^2)', 'o(n2)', 'n^2', 'n2', 'quadratic', 'o(n squared)'], e: 'With poor pivots Quick Sort creates unbalanced partitions and degrades to O(n^2).' }
    ],

    /* ===================== 2. SEARCHING (20) ===================== */
    searching: [
      /* --- MCQ x10 --- */
      { t: 'mcq', d: 'easy', q: 'Linear Search can be applied to:', o: ['Only sorted arrays', 'Only unsorted arrays', 'Both sorted and unsorted arrays', 'Only linked lists'], a: 2, e: 'Linear Search simply scans elements one by one, so it works on data in any order.' },
      { t: 'mcq', d: 'easy', q: 'Binary Search can only be used when the array is:', o: ['Sorted', 'Of even length', 'Stored as a linked list', 'Free of duplicates'], a: 0, e: 'Binary Search discards half of the range each step, which is only safe when the data is sorted.' },
      { t: 'mcq', d: 'easy', q: 'What is the best-case time complexity of Linear Search?', o: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], a: 0, e: 'If the first element is the target, only one comparison is needed.' },
      { t: 'mcq', d: 'medium', q: 'In Binary Search, the target is first compared with which element?', o: ['The first element', 'The last element', 'The middle element', 'A random element'], a: 2, e: 'Comparing with the middle element decides which half can be discarded.' },
      { t: 'mcq', d: 'medium', q: 'What is the maximum number of comparisons Binary Search needs on a sorted array of 32 elements?', o: ['4', '5', '6', '32'], a: 1, e: 'log2(32) = 5, so at most five comparisons are needed in the worst case.' },
      { t: 'mcq', d: 'medium', q: 'What is the time complexity of Binary Search on a sorted array of n elements?', o: ['O(1)', 'O(n)', 'O(log n)', 'O(n log n)'], a: 2, e: 'The search space halves on every comparison, giving logarithmic time.' },
      { t: 'mcq', d: 'medium', q: 'In Binary Search, if the target is smaller than the middle element, the search continues in the:', o: ['Right half', 'Left half', 'Whole array again', 'Last element'], a: 1, e: 'A target smaller than the middle element can only be in the left half.' },
      { t: 'mcq', d: 'hard', q: 'Why is the middle index often computed as low + (high - low) / 2 instead of (low + high) / 2?', o: ['It is faster', 'It avoids integer overflow', 'It sorts the array', 'It reduces memory'], a: 1, e: 'In fixed-width integer languages low + high can overflow; the delta form is always safe.' },
      { t: 'mcq', d: 'hard', q: 'Which search is more efficient for a very large sorted dataset?', o: ['Linear Search', 'Binary Search', 'Sequential Search', 'Depth First Search'], a: 1, e: 'Binary Search needs only O(log n) comparisons, far fewer than the O(n) of Linear Search.' },
      { t: 'mcq', d: 'hard', q: 'In the worst case, how many comparisons does Linear Search perform on an array of n elements?', o: ['1', 'log n', 'n', 'n²'], a: 2, e: 'If the target is last or absent, every element must be examined, giving n comparisons.' },

      /* --- True / False x5 --- */
      { t: 'tf', d: 'easy', q: 'Linear Search can be used on an unsorted array.', a: 0, e: 'True - Linear Search does not require the data to be sorted.' },
      { t: 'tf', d: 'easy', q: 'Binary Search is as efficient on a linked list as on an array.', a: 1, e: 'False - a linked list has no O(1) random access, so reaching the middle costs O(n) each time.' },
      { t: 'tf', d: 'medium', q: 'Binary Search runs in O(log n) time.', a: 0, e: 'True - the search space is halved on every comparison.' },
      { t: 'tf', d: 'medium', q: 'The best case of Binary Search occurs when the target is the middle element.', a: 0, e: 'True - then only one comparison is needed, giving O(1).' },
      { t: 'tf', d: 'hard', q: 'The iterative version of Binary Search needs O(n) extra space.', a: 1, e: 'False - it uses only a few variables, so its auxiliary space is O(1).' },

      /* --- Short answer x5 --- */
      { t: 'sa', d: 'easy', q: 'Which search examines each element one by one until the target is found or the list ends?', a: 'Linear Search', accept: ['linear search', 'linear', 'sequential search'], e: 'Linear (sequential) Search scans from the beginning until a match or the end.' },
      { t: 'sa', d: 'easy', q: 'Which search repeatedly halves a sorted search space to find the target?', a: 'Binary Search', accept: ['binary search', 'binary'], e: 'Binary Search compares with the middle element and discards one half each time.' },
      { t: 'sa', d: 'medium', q: 'What is the worst-case time complexity of Linear Search in Big O notation?', a: 'O(n)', accept: ['o(n)', 'n', 'linear'], e: 'Every element may need to be checked, so the cost grows linearly with n.' },
      { t: 'sa', d: 'medium', q: 'In Binary Search, the target is always compared with which element of the current range?', a: 'Middle element', accept: ['middle', 'middle element', 'the middle element', 'mid'], e: 'Comparing with the middle element decides which half to keep.' },
      { t: 'sa', d: 'hard', q: 'Give the Big O time complexity of Binary Search on a sorted array of n elements.', a: 'O(log n)', accept: ['o(log n)', 'o(logn)', 'log n', 'logn', 'logarithmic'], e: 'Halving the search space each step gives logarithmic time.' }
    ],

    /* ===================== 3. STACK (20) ===================== */
    stack: [
      /* --- MCQ x10 --- */
      { t: 'mcq', d: 'easy', q: 'A Stack follows which principle?', o: ['FIFO', 'LIFO', 'Priority order', 'Random order'], a: 1, e: 'The last element pushed is the first one popped - Last In, First Out.' },
      { t: 'mcq', d: 'easy', q: 'In a Stack, insertion and deletion take place at the:', o: ['Front', 'Rear', 'Top', 'Middle'], a: 2, e: 'All Stack operations act on a single end called the top.' },
      { t: 'mcq', d: 'easy', q: 'Which operation adds an element to the top of a Stack?', o: ['Pop', 'Push', 'Peek', 'Dequeue'], a: 1, e: 'Push adds an element at the top; Pop removes it.' },
      { t: 'mcq', d: 'medium', q: 'What does the pop operation do?', o: ['Adds an element at the top', 'Returns the top element without removing it', 'Removes and returns the top element', 'Empties the stack'], a: 2, e: 'Pop removes the top element and returns its value.' },
      { t: 'mcq', d: 'medium', q: 'What does peek (or top) do?', o: ['Removes the top element', 'Returns the top element without removing it', 'Reverses the stack', 'Returns the bottom element'], a: 1, e: 'Peek reads the top element while the size stays unchanged.' },
      { t: 'mcq', d: 'medium', q: 'You push 1, then 2, then 3, then pop twice and peek. What value is returned?', o: ['3', '2', '1', 'Stack empty'], a: 2, e: 'After popping 3 and 2 only 1 remains, so peek returns 1.' },
      { t: 'mcq', d: 'medium', q: 'Which is a classic real-world application of a Stack?', o: ['Printer job queue', 'Undo/Redo and function-call management', 'Round-robin CPU scheduling', 'Cache eviction'], a: 1, e: 'Undo history and the call stack both rely on LIFO behaviour.' },
      { t: 'mcq', d: 'hard', q: 'Attempting to pop from an empty Stack causes:', o: ['Overflow', 'Underflow', 'Collision', 'Rotation'], a: 1, e: 'Removing from an empty Stack is called underflow and must be guarded against.' },
      { t: 'mcq', d: 'hard', q: 'What is the time complexity of push and pop on a Stack?', o: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], a: 0, e: 'Both operations touch only the top, so they run in constant time.' },
      { t: 'mcq', d: 'hard', q: 'Which structure manages the sequence of function calls in a running program?', o: ['The call stack', 'A priority queue', 'A circular buffer', 'A hash table'], a: 0, e: 'Programs use a call stack (a Stack) to track active function calls and return addresses.' },

      /* --- True / False x5 --- */
      { t: 'tf', d: 'easy', q: 'A Stack is a FIFO data structure.', a: 1, e: 'False - a Stack is LIFO: the most recently added element leaves first.' },
      { t: 'tf', d: 'easy', q: 'Push adds an element at the top of the Stack.', a: 0, e: 'True - push always inserts at the top.' },
      { t: 'tf', d: 'medium', q: 'Peek removes the top element from the Stack.', a: 1, e: 'False - peek only reads the top element; pop removes it.' },
      { t: 'tf', d: 'medium', q: 'Push, pop and peek each take O(1) time.', a: 0, e: 'True - they all operate on the top only.' },
      { t: 'tf', d: 'hard', q: 'A Stack can be implemented using either an array or a linked list.', a: 0, e: 'True - both give O(1) push/pop when the top end is used.' },

      /* --- Short answer x5 --- */
      { t: 'sa', d: 'easy', q: 'Which three-letter principle does a Stack follow?', a: 'LIFO', accept: ['lifo', 'last in first out'], e: 'LIFO = Last In, First Out.' },
      { t: 'sa', d: 'easy', q: 'Which operation removes and returns the top element of a Stack?', a: 'Pop', accept: ['pop'], e: 'Pop removes the top element.' },
      { t: 'sa', d: 'medium', q: 'What is the condition called when you try to pop from an empty Stack?', a: 'Underflow', accept: ['underflow', 'stack underflow'], e: 'Popping from an empty Stack is a stack underflow.' },
      { t: 'sa', d: 'medium', q: 'Which operation returns the top element of a Stack without removing it?', a: 'Peek', accept: ['peek', 'top'], e: 'Peek (also called top) reads the top element without changing the Stack.' },
      { t: 'sa', d: 'hard', q: 'What is the time complexity of a Stack push operation in Big O notation?', a: 'O(1)', accept: ['o(1)', '1', 'constant'], e: 'Push touches only the top, so it is constant time.' }
    ],

    /* ===================== 4. QUEUE (20) ===================== */
    queue: [
      /* --- MCQ x10 --- */
      { t: 'mcq', d: 'easy', q: 'A Queue follows which principle?', o: ['LIFO', 'FIFO', 'Priority order', 'Random order'], a: 1, e: 'The element added first is removed first - First In, First Out.' },
      { t: 'mcq', d: 'easy', q: 'In a Queue, new elements are inserted at the:', o: ['Front', 'Rear', 'Top', 'Middle'], a: 1, e: 'Enqueue inserts at the rear end of the Queue.' },
      { t: 'mcq', d: 'easy', q: 'In a Queue, elements are removed from the:', o: ['Rear', 'Front', 'Top', 'Middle'], a: 1, e: 'Dequeue removes from the front end.' },
      { t: 'mcq', d: 'medium', q: 'Which operation adds an element to the rear of a Queue?', o: ['Dequeue', 'Enqueue', 'Pop', 'Peek'], a: 1, e: 'Enqueue inserts a new element at the rear.' },
      { t: 'mcq', d: 'medium', q: 'You enqueue 1, 2, 3 then dequeue once. Which element is now at the front?', o: ['1', '2', '3', 'Empty'], a: 1, e: 'Removing 1 leaves 2 at the front of the Queue.' },
      { t: 'mcq', d: 'medium', q: 'Which is a classic application of a Queue?', o: ['Undo in an editor', 'Printer job spooling / CPU scheduling', 'Balancing brackets', 'Recursion'], a: 1, e: 'Anything processed in arrival order (print jobs, scheduled tasks) uses FIFO behaviour.' },
      { t: 'mcq', d: 'medium', q: 'In a circular queue, when the rear reaches the last array index it:', o: ['Stops', 'Wraps around to index 0', 'Clears the queue', 'Doubles the size'], a: 1, e: 'A circular queue treats the array as a ring, wrapping the rear back to index 0.' },
      { t: 'mcq', d: 'hard', q: 'Why is a circular queue preferred over a linear array queue?', o: ['It is simpler', 'It reuses the space freed at the front', 'It needs no rear pointer', 'It sorts elements'], a: 1, e: 'Without wrapping, dequeued slots at the front are wasted; a circular queue reuses them.' },
      { t: 'mcq', d: 'hard', q: 'What is the time complexity of enqueue and dequeue in a linked-list queue that keeps a rear pointer?', o: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], a: 0, e: 'With head and rear pointers, both ends are reachable directly, so both are constant time.' },
      { t: 'mcq', d: 'hard', q: 'Which operation returns the front element of a Queue without removing it?', o: ['Enqueue', 'Dequeue', 'Peek / Front', 'Pop'], a: 2, e: 'Peek (or Front) reads the front element without removing it.' },

      /* --- True / False x5 --- */
      { t: 'tf', d: 'easy', q: 'A Queue follows the FIFO principle.', a: 0, e: 'True - First In, First Out.' },
      { t: 'tf', d: 'easy', q: 'In a Queue, elements are removed from the rear end.', a: 1, e: 'False - elements are removed from the front; insertion happens at the rear.' },
      { t: 'tf', d: 'medium', q: 'A deque allows insertion and deletion at both ends.', a: 0, e: 'True - a double-ended queue supports both front and rear operations.' },
      { t: 'tf', d: 'medium', q: 'A priority queue always removes elements in the order they were inserted.', a: 1, e: 'False - a priority queue removes the highest-priority element, not necessarily the oldest.' },
      { t: 'tf', d: 'hard', q: 'Enqueue and dequeue both take O(1) time in a linked-list queue with a rear pointer.', a: 0, e: 'True - with head and tail pointers both operations are constant time.' },

      /* --- Short answer x5 --- */
      { t: 'sa', d: 'easy', q: 'Which four-letter principle does a Queue follow?', a: 'FIFO', accept: ['fifo', 'first in first out'], e: 'FIFO = First In, First Out.' },
      { t: 'sa', d: 'easy', q: 'Which operation removes the front element of a Queue?', a: 'Dequeue', accept: ['dequeue', 'de queue', 'de-queue'], e: 'Dequeue removes and returns the front element.' },
      { t: 'sa', d: 'medium', q: 'What is the end of a Queue where new elements are added called?', a: 'Rear', accept: ['rear', 'back', 'tail'], e: 'New elements join at the rear (also called the back or tail).' },
      { t: 'sa', d: 'medium', q: 'What is a queue called when its last position connects back to its first?', a: 'Circular Queue', accept: ['circular queue', 'circular', 'ring buffer'], e: 'A circular queue wraps the rear back to the front to reuse freed space.' },
      { t: 'sa', d: 'hard', q: 'What is the time complexity of enqueue in a Queue (Big O)?', a: 'O(1)', accept: ['o(1)', '1', 'constant'], e: 'Enqueue adds at the rear directly, so it is constant time.' }
    ],

    /* ===================== 5. LINKED LIST (20) ===================== */
    linkedlist: [
      /* --- MCQ x10 --- */
      { t: 'mcq', d: 'easy', q: 'Each node of a singly linked list stores:', o: ['Only data', 'Only a pointer', 'Data and a pointer to the next node', 'An index and data'], a: 2, e: 'A node holds its value plus a reference to the following node.' },
      { t: 'mcq', d: 'easy', q: 'Compared with an array, a linked list:', o: ['Has fixed size', 'Allows O(1) random access', 'Can grow and shrink at runtime', 'Stores elements contiguously'], a: 2, e: 'Linked lists allocate nodes as needed, so their size is dynamic.' },
      { t: 'mcq', d: 'easy', q: 'Insertion at the beginning of a singly linked list takes:', o: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], a: 0, e: 'The new node points to the old head and becomes the new head - constant work.' },
      { t: 'mcq', d: 'medium', q: 'Accessing the k-th element of a singly linked list takes:', o: ['O(1)', 'O(log n)', 'O(n)', 'O(1) on average'], a: 2, e: 'You must follow k pointers from the head, so access is linear.' },
      { t: 'mcq', d: 'medium', q: 'What does the next pointer of the last node of a singly linked list contain?', o: ['The head', 'null', 'Zero', 'Itself'], a: 1, e: 'The last node points to null to mark the end of the list.' },
      { t: 'mcq', d: 'medium', q: 'In a doubly linked list, each node contains pointers to:', o: ['Only the next node', 'The previous and the next node', 'Two data values', 'The head and the tail'], a: 1, e: 'Two links allow traversal in both directions.' },
      { t: 'mcq', d: 'medium', q: 'Which is an advantage of a linked list over an array?', o: ['Faster random access', 'Better cache locality', 'Efficient insertion and deletion without shifting', 'Fixed memory size'], a: 2, e: 'Inserting or deleting a node only rewires pointers; no shifting of elements is needed.' },
      { t: 'mcq', d: 'hard', q: 'A linked list in which the last node points back to the head is called:', o: ['Doubly linked list', 'Circular linked list', 'Sparse list', 'Heap'], a: 1, e: 'The link from the last node to the first makes the list circular.' },
      { t: 'mcq', d: 'hard', q: 'To delete a given node from a singly linked list you normally need:', o: ['Only the node itself', 'A pointer to the previous node', 'The tail pointer', 'Nothing else'], a: 1, e: 'The previous node next pointer must be re-linked, so a reference to it is required.' },
      { t: 'mcq', d: 'hard', q: 'Besides the data, how much extra memory does each node of a singly linked list need?', o: ['None', 'One pointer', 'Two pointers', 'An index'], a: 1, e: 'A singly linked node stores the data plus a single next pointer.' },

      /* --- True / False x5 --- */
      { t: 'tf', d: 'easy', q: 'A linked list provides O(1) random access to any element.', a: 1, e: 'False - reaching the k-th node takes O(k) time.' },
      { t: 'tf', d: 'easy', q: 'A linked list can grow and shrink at runtime.', a: 0, e: 'True - nodes are allocated and freed dynamically.' },
      { t: 'tf', d: 'medium', q: 'In a doubly linked list, each node stores two pointers.', a: 0, e: 'True - one to the previous and one to the next node.' },
      { t: 'tf', d: 'medium', q: 'Binary search can be used efficiently on a singly linked list.', a: 1, e: 'False - there is no O(1) access to the middle element, so binary search loses its advantage.' },
      { t: 'tf', d: 'hard', q: 'Insertion at the beginning of a singly linked list is O(1).', a: 0, e: 'True - it only rewires the head pointer.' },

      /* --- Short answer x5 --- */
      { t: 'sa', d: 'easy', q: 'Besides the data, what does each node of a singly linked list store?', a: 'A pointer to the next node', accept: ['pointer', 'next pointer', 'a pointer to the next node', 'reference to the next node', 'next', 'address of next node'], e: 'Each node keeps a reference (pointer) to the following node.' },
      { t: 'sa', d: 'easy', q: 'What value does the last node of a singly linked list point to?', a: 'null', accept: ['null', 'none', 'nil'], e: 'The last node points to null, marking the end of the list.' },
      { t: 'sa', d: 'medium', q: 'What is the time complexity of accessing the k-th element of a linked list (Big O)?', a: 'O(n)', accept: ['o(n)', 'n', 'linear'], e: 'Reaching the k-th node requires traversing up to n nodes.' },
      { t: 'sa', d: 'medium', q: 'What is a linked list called when its last node points back to the first node?', a: 'Circular linked list', accept: ['circular linked list', 'circular', 'circular list'], e: 'The last-to-first link makes the list circular.' },
      { t: 'sa', d: 'hard', q: 'Which type of linked list allows traversal in both directions?', a: 'Doubly linked list', accept: ['doubly linked list', 'doubly', 'double linked list'], e: 'A doubly linked list has prev and next pointers, so it can be traversed both ways.' }
    ],

    /* ===================== 6. BINARY TREE (20) ===================== */
    tree: [
      /* --- MCQ x10 --- */
      { t: 'mcq', d: 'easy', q: 'In a Binary Search Tree, the left subtree of a node contains values that are:', o: ['Greater than the node', 'Smaller than the node', 'Equal to the node', 'Random'], a: 1, e: 'The BST property puts smaller values on the left and larger values on the right.' },
      { t: 'mcq', d: 'easy', q: 'What is the topmost node of a tree called?', o: ['Leaf', 'Root', 'Branch', 'Parent'], a: 1, e: 'The root is the only node without a parent.' },
      { t: 'mcq', d: 'easy', q: 'A node that has no children is called a:', o: ['Root', 'Sibling', 'Leaf', 'Internal node'], a: 2, e: 'Leaf nodes sit at the ends of branches and have no descendants.' },
      { t: 'mcq', d: 'medium', q: 'Inorder traversal of a Binary Search Tree produces values in:', o: ['Random order', 'Descending order', 'Ascending order', 'Level order'], a: 2, e: 'Inorder visits left, root, right, which for a BST is ascending order.' },
      { t: 'mcq', d: 'medium', q: 'What is the visiting order of a preorder traversal?', o: ['Left, Root, Right', 'Root, Left, Right', 'Left, Right, Root', 'Right, Root, Left'], a: 1, e: 'Preorder processes the root first, then the left and right subtrees.' },
      { t: 'mcq', d: 'medium', q: 'What is the visiting order of a postorder traversal?', o: ['Root, Left, Right', 'Left, Root, Right', 'Left, Right, Root', 'Root, Right, Left'], a: 2, e: 'Postorder processes both subtrees before the root.' },
      { t: 'mcq', d: 'medium', q: 'The maximum number of nodes at level L of a binary tree (root at level 0) is:', o: ['L', '2L', '2^L', 'L²'], a: 2, e: 'Each level can hold at most twice the nodes of the previous one, so at most 2^L.' },
      { t: 'mcq', d: 'hard', q: 'Searching in a balanced Binary Search Tree takes:', o: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], a: 1, e: 'A balanced BST halves the search space at each step, giving logarithmic time.' },
      { t: 'mcq', d: 'hard', q: 'Inserting already sorted (ascending) values into a BST produces a tree whose height is:', o: ['O(log n)', 'O(n)', 'O(1)', 'O(√n)'], a: 1, e: 'Sorted input creates a skewed tree that behaves like a linked list, with height n.' },
      { t: 'mcq', d: 'hard', q: 'Which traversal is safest for deleting or freeing every node of a tree?', o: ['Inorder', 'Preorder', 'Postorder', 'Level order'], a: 2, e: 'Postorder frees both children before the parent, so no node is freed while still referenced.' },

      /* --- True / False x5 --- */
      { t: 'tf', d: 'easy', q: 'In a BST, the right child of a node holds a value greater than the node.', a: 0, e: 'True - the BST property places larger values on the right.' },
      { t: 'tf', d: 'easy', q: 'A node of a binary tree can have at most two children.', a: 0, e: 'True - "binary" means at most two children.' },
      { t: 'tf', d: 'medium', q: 'Inorder traversal of a BST yields values in ascending order.', a: 0, e: 'True - this is a defining property of a Binary Search Tree.' },
      { t: 'tf', d: 'medium', q: 'The height of a balanced BST with n nodes is O(log n).', a: 0, e: 'True - balancing keeps the height logarithmic.' },
      { t: 'tf', d: 'hard', q: 'A BST built by inserting already sorted values stays perfectly balanced.', a: 1, e: 'False - sorted input degenerates the tree into a skewed chain of height n.' },

      /* --- Short answer x5 --- */
      { t: 'sa', d: 'easy', q: 'Which traversal of a BST visits nodes in ascending sorted order?', a: 'Inorder', accept: ['inorder', 'in-order', 'in order'], e: 'Inorder (left, root, right) produces sorted order for a BST.' },
      { t: 'sa', d: 'easy', q: 'What is a node with no children called?', a: 'Leaf', accept: ['leaf', 'leaf node', 'leaves'], e: 'A leaf node has no children.' },
      { t: 'sa', d: 'medium', q: 'Which traversal visits the root first, then the left subtree, then the right subtree?', a: 'Preorder', accept: ['preorder', 'pre-order', 'pre order'], e: 'Preorder visits root, left, right.' },
      { t: 'sa', d: 'medium', q: 'What is the maximum number of children a node of a binary tree can have?', a: '2', accept: ['2', 'two'], e: 'A binary tree node has at most two children.' },
      { t: 'sa', d: 'hard', q: 'What is the average-case time complexity of search in a balanced BST (Big O)?', a: 'O(log n)', accept: ['o(log n)', 'o(logn)', 'log n', 'logn', 'logarithmic'], e: 'A balanced tree halves the search space at each step.' }
    ],

    /* ===================== 7. COMPLEXITY (20) ===================== */
    complexity: [
      /* --- MCQ x10 --- */
      { t: 'mcq', d: 'easy', q: 'Big O notation describes:', o: ['Exact time in seconds', 'An upper bound on how work grows with input size', 'Memory in bytes', 'The number of code lines'], a: 1, e: 'Big O expresses the growth rate of an algorithm, ignoring constants.' },
      { t: 'mcq', d: 'easy', q: 'Which of these grows the fastest as n increases?', o: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], a: 3, e: 'Quadratic growth dominates the others for large n.' },
      { t: 'mcq', d: 'easy', q: 'Accessing an array element by index has which complexity?', o: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], a: 0, e: 'Index arithmetic gives direct access in constant time.' },
      { t: 'mcq', d: 'medium', q: 'Which time complexity do Merge Sort and Heap Sort share?', o: ['O(n²)', 'O(n log n)', 'O(n)', 'O(log n)'], a: 1, e: 'Both guarantee O(n log n) in every case.' },
      { t: 'mcq', d: 'medium', q: 'What is the space complexity of Merge Sort?', o: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], a: 2, e: 'Merge Sort needs temporary arrays proportional to n.' },
      { t: 'mcq', d: 'medium', q: 'An in-place algorithm uses how much auxiliary space?', o: ['O(n)', 'O(n²)', 'O(1) or O(log n)', 'O(n log n)'], a: 2, e: 'In-place means constant (or logarithmic) extra memory beyond the input.' },
      { t: 'mcq', d: 'medium', q: 'An algorithm performs 3n² + 2n + 7 operations. What is its Big O class?', o: ['O(n)', 'O(n²)', 'O(3n²)', 'O(2n)'], a: 1, e: 'Only the dominant term matters, so the class is O(n²).' },
      { t: 'mcq', d: 'hard', q: 'What is the time complexity of Binary Search?', o: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], a: 1, e: 'Halving the search space each step gives logarithmic time.' },
      { t: 'mcq', d: 'hard', q: 'Which sorting algorithm has O(n log n) worst case and O(1) auxiliary space?', o: ['Merge Sort', 'Quick Sort', 'Heap Sort', 'Insertion Sort'], a: 2, e: 'Heap Sort guarantees O(n log n) time and sorts in place.' },
      { t: 'mcq', d: 'hard', q: 'The recurrence T(n) = 2T(n/2) + n describes the complexity of which algorithm?', o: ['Bubble Sort', 'Merge Sort', 'Linear Search', 'Selection Sort'], a: 1, e: 'Merge Sort splits into two halves and merges in linear time, giving O(n log n).' },

      /* --- True / False x5 --- */
      { t: 'tf', d: 'easy', q: 'O(1) means the running time does not depend on the input size.', a: 0, e: 'True - constant time is independent of n.' },
      { t: 'tf', d: 'easy', q: 'O(n²) is faster than O(n log n) for large n.', a: 1, e: 'False - O(n²) grows much faster, so it is slower for large n.' },
      { t: 'tf', d: 'medium', q: 'Big O ignores constant factors and lower-order terms.', a: 0, e: 'True - O(5n + 10) simplifies to O(n).' },
      { t: 'tf', d: 'medium', q: 'Merge Sort is an in-place sorting algorithm.', a: 1, e: 'False - Merge Sort needs O(n) extra space for merging.' },
      { t: 'tf', d: 'hard', q: 'Storing a graph as an adjacency list uses O(V + E) space.', a: 0, e: 'True - you store each vertex list and each edge once.' },

      /* --- Short answer x5 --- */
      { t: 'sa', d: 'easy', q: 'What is the time complexity of accessing an array element by index (Big O)?', a: 'O(1)', accept: ['o(1)', '1', 'constant'], e: 'Index access is constant time.' },
      { t: 'sa', d: 'easy', q: 'Which is smaller (faster) for large n: O(n) or O(n²)?', a: 'O(n)', accept: ['o(n)', 'n', 'linear'], e: 'Linear growth is much smaller than quadratic growth for large n.' },
      { t: 'sa', d: 'medium', q: 'What is the time complexity of Binary Search (Big O)?', a: 'O(log n)', accept: ['o(log n)', 'o(logn)', 'log n', 'logn', 'logarithmic'], e: 'Binary Search halves the search space each step.' },
      { t: 'sa', d: 'medium', q: 'What is the space complexity of Merge Sort (Big O)?', a: 'O(n)', accept: ['o(n)', 'n', 'linear'], e: 'Merge Sort needs temporary arrays proportional to n.' },
      { t: 'sa', d: 'hard', q: 'Simplify O(5n + 10) to its Big O class.', a: 'O(n)', accept: ['o(n)', 'n', 'linear'], e: 'Constants and lower-order terms are dropped, leaving O(n).' }
    ]
  };

  /* ===========================================================================
     STATE
  =========================================================================== */
  var TF_OPTIONS = ['True', 'False'];
  var state = {
    topic: 'sorting',
    difficulty: 'all',
    mode: 'practice',   // 'practice' | 'learn'
    index: 0,
    responses: {},      // qid -> { value, checked, correct }
    finished: false
  };

  /* ===========================================================================
     SMALL HELPERS
  =========================================================================== */
  function setText(id, value) {
    var el = document.getElementById(id);
    if (el) { el.textContent = value; }
  }
  function cap(text) {
    return String(text).charAt(0).toUpperCase() + String(text).slice(1);
  }
  function topicById(id) {
    for (var i = 0; i < TOPICS.length; i++) { if (TOPICS[i].id === id) { return TOPICS[i]; } }
    return TOPICS[0];
  }
  function totalQuestions() {
    var total = 0;
    TOPICS.forEach(function (tp) { total += (LEARN_BANK[tp.id] || []).length; });
    return total;
  }
  function typeLabel(t) {
    if (t === 'mcq') { return 'Multiple Choice'; }
    if (t === 'tf') { return 'True / False'; }
    return 'Short Answer';
  }
  function optionsFor(item) {
    return item.t === 'tf' ? TF_OPTIONS.slice() : (item.o || []).slice();
  }
  function correctText(item) {
    if (item.t === 'sa') { return item.a; }
    var opts = optionsFor(item);
    return opts[item.a] !== undefined ? opts[item.a] : '-';
  }
  function answerText(item, value) {
    if (item.t === 'sa') { return String(value); }
    var opts = optionsFor(item);
    return opts[value] !== undefined ? opts[value] : '-';
  }
  /* Normalise a short answer / value for tolerant comparison. */
  function normalize(text) {
    return String(text === null || text === undefined ? '' : text)
      .toLowerCase().trim()
      .replace(/[.,;:!?]+$/, '')
      .replace(/\s+/g, ' ')
      .replace(/\u00b2/g, '^2'); // treat "²" like "^2"
  }
  function isCorrect(item, value) {
    if (item.t === 'sa') {
      var norm = normalize(value);
      if (!norm) { return false; }
      var accept = item.accept || [item.a];
      for (var i = 0; i < accept.length; i++) {
        if (normalize(accept[i]) === norm) { return true; }
      }
      return false;
    }
    return value === item.a;
  }
  function questionsFor(topicId, difficulty) {
    var bank = LEARN_BANK[topicId] || [];
    var list = [];
    for (var i = 0; i < bank.length; i++) {
      if (difficulty === 'all' || bank[i].d === difficulty) {
        list.push({ item: bank[i], qid: topicId + '#' + i });
      }
    }
    return list;
  }

  /* ===========================================================================
     RENDER: LEARNING DASHBOARD
  =========================================================================== */
  function renderDashboard() {
    var grid = document.getElementById('learnTopicGrid');
    if (!grid) { return; }

    var bests = store.get(KEYS.best, {}) || {};
    var attempts = store.get(KEYS.attempts, {}) || {};
    var practised = 0, best = 0, sum = 0, counted = 0;

    var html = '';
    TOPICS.forEach(function (tp) {
      var b = bests[tp.id] || 0;
      var a = attempts[tp.id] || 0;
      if (a > 0) { practised++; }
      if (b > best) { best = b; }
      if (b > 0) { sum += b; counted++; }

      html += '<button type="button" class="topic-card' + (tp.id === state.topic ? ' is-active' : '') +
        '" data-topic="' + tp.id + '">' +
        '<span class="topic-card-head"><span class="topic-icon">' + tp.icon + '</span>' +
        '<span class="topic-name">' + utils.escapeHtml(tp.label) + '</span></span>' +
        '<span class="topic-sub">' + (LEARN_BANK[tp.id] || []).length + ' questions &middot; ' +
        a + ' attempt' + (a === 1 ? '' : 's') + '</span>' +
        '<span class="topic-bar"><span class="topic-bar-fill" style="width:' + b + '%"></span></span>' +
        '<span class="topic-best">Best score: ' + b + '%</span>' +
        '</button>';
    });
    grid.innerHTML = html;

    setText('learnStatTopics', practised + '/' + TOPICS.length);
    setText('learnStatQuestions', totalQuestions());
    setText('learnStatBest', best + '%');
    setText('learnStatAvg', (counted ? Math.round(sum / counted) : 0) + '%');
  }

  /* ===========================================================================
     RENDER: PROGRESS BAR
  =========================================================================== */
  function updateProgressBar(list) {
    var total = list.length;
    var answered;
    if (state.mode === 'learn') {
      answered = total;
    } else {
      answered = list.filter(function (e) {
        var r = state.responses[e.qid];
        return r && r.checked;
      }).length;
    }
    var percent = total ? Math.round((answered / total) * 100) : 0;
    var fill = document.getElementById('learnProgressFill');
    if (fill) { fill.style.width = percent + '%'; }
    setText('learnProgressTitle', state.mode === 'learn' ? 'Study progress' : 'Answer progress');
    setText('learnProgressCount', answered + ' / ' + total);

    var hint = document.getElementById('learnProgressHint');
    if (hint) {
      if (state.mode === 'learn') {
        hint.textContent = 'Read every question, its correct answer and explanation below.';
      } else if (total && answered === total) {
        hint.textContent = 'All questions answered - press See Results for your score.';
      } else {
        hint.textContent = (total - answered) + ' question(s) left to answer.';
      }
    }
  }

  /* ===========================================================================
     RENDER: LEARN (reading) MODE
  =========================================================================== */
  function renderLearn(list) {
    var mount = document.getElementById('learnMount');
    if (!list.length) {
      mount.innerHTML = '<p class="empty-note">No questions match this filter.</p>';
      return;
    }
    var html = '<div class="learn-mode-list">';
    list.forEach(function (entry, i) {
      var item = entry.item;
      html += '<article class="learn-card">';
      html += '<p class="quiz-q-text"><span class="q-num">Q' + (i + 1) + '.</span> ' +
        utils.escapeHtml(item.q) +
        ' <span class="badge badge-info badge-xs">' + typeLabel(item.t) + '</span>' +
        ' <span class="badge badge-soft badge-xs">' + cap(item.d) + '</span></p>';

      if (item.t === 'sa') {
        html += '<p class="learn-answer"><strong>Answer:</strong> ' + utils.escapeHtml(item.a) + '</p>';
      } else {
        var opts = optionsFor(item);
        html += '<div class="quiz-options">';
        opts.forEach(function (opt, oi) {
          var cls = 'quiz-option' + (oi === item.a ? ' is-correct' : '');
          html += '<div class="' + cls + '"><span class="opt-letter">' + String.fromCharCode(65 + oi) +
            '</span><span class="opt-text">' + utils.escapeHtml(opt) + '</span></div>';
        });
        html += '</div>';
      }
      html += '<p class="quiz-explain"><strong>Explanation:</strong> ' + utils.escapeHtml(item.e) + '</p>';
      html += '</article>';
    });
    html += '</div>';
    mount.innerHTML = html;
  }

  /* ===========================================================================
     RENDER: PRACTICE MODE (one question at a time)
  =========================================================================== */
  function renderPractice(list) {
    var mount = document.getElementById('learnMount');
    var entry = list[state.index];
    if (!entry) { mount.innerHTML = '<p class="empty-note">No questions available.</p>'; return; }
    var item = entry.item;
    var resp = state.responses[entry.qid];
    var answered = !!(resp && resp.checked);

    var html = '';
    html += '<div class="learn-q-card">';
    html += '<div class="learn-q-head">' +
      '<span class="badge badge-info badge-xs">' + typeLabel(item.t) + '</span>' +
      '<span class="badge badge-soft badge-xs">' + cap(item.d) + '</span>' +
      '<span class="learn-q-index">Question ' + (state.index + 1) + ' / ' + list.length + '</span>' +
      '</div>';
    html += '<p class="learn-q-text"><span class="q-num">Q' + (state.index + 1) + '.</span> ' +
      utils.escapeHtml(item.q) + '</p>';

    if (item.t === 'sa') {
      html += '<div class="sa-row">' +
        '<input type="text" id="learnSaInput" class="sa-input" autocomplete="off" placeholder="Type your answer" value="' +
        (resp ? utils.escapeHtml(String(resp.value)) : '') + '"' + (answered ? ' disabled' : '') + ' />';
      if (!answered) {
        html += '<button type="button" class="btn btn-primary btn-sm" data-sa-check>Check Answer</button>';
      }
      html += '</div>';
    } else {
      var opts = optionsFor(item);
      html += '<div class="quiz-options">';
      opts.forEach(function (opt, oi) {
        var cls = 'quiz-option';
        if (resp && resp.value === oi) { cls += ' is-selected'; }
        if (answered) {
          if (oi === item.a) { cls += ' is-correct'; }
          else if (resp && resp.value === oi) { cls += ' is-wrong'; }
        }
        html += '<button type="button" class="' + cls + '" data-opt="' + oi + '"' +
          (answered ? ' disabled' : '') + '>' +
          '<span class="opt-letter">' + String.fromCharCode(65 + oi) + '</span>' +
          '<span class="opt-text">' + utils.escapeHtml(opt) + '</span></button>';
      });
      html += '</div>';
    }

    if (answered) {
      html += '<p class="quiz-explain"><strong>' + (resp.correct ? 'Correct!' : 'Not quite.') + '</strong> ' +
        utils.escapeHtml(item.e) + '</p>';
      if (!resp.correct) {
        html += '<p class="quiz-explain"><strong>Correct answer:</strong> ' +
          utils.escapeHtml(correctText(item)) + '</p>';
      }
    }
    html += '</div>';

    html += '<div class="learn-nav-row">' +
      '<button type="button" class="btn btn-outline" id="learnPrevBtn"' + (state.index === 0 ? ' disabled' : '') +
      '>&#8676; Previous</button>' +
      '<button type="button" class="btn btn-outline" id="learnNextBtn"' +
      (state.index === list.length - 1 ? ' disabled' : '') + '>Next &#8677;</button>' +
      '</div>';

    html += '<div class="action-row">' +
      '<button type="button" class="btn btn-primary" id="learnSubmitBtn">See Results</button>' +
      '<button type="button" class="btn btn-warn" id="learnRetakeBtn">&#8635; Retake Quiz</button>' +
      '</div>';

    mount.innerHTML = html;
  }

  /* ===========================================================================
     RENDER: FINAL RESULT
  =========================================================================== */
  function renderResult(list) {
    var mount = document.getElementById('learnMount');
    var correct = 0;
    list.forEach(function (e) {
      var r = state.responses[e.qid];
      if (r && r.checked && r.correct) { correct++; }
    });
    var total = list.length;
    var percent = total ? Math.round((correct / total) * 100) : 0;
    var grade = percent >= 85 ? 'Excellent' : percent >= 60 ? 'Good' : 'Needs practice';
    var tone = percent >= 85 ? 'ok' : percent >= 60 ? 'warn' : 'danger';

    var html = '';
    html += '<div class="quiz-result is-' + tone + '">' +
      '<strong>Final Score: ' + correct + ' / ' + total + ' (' + percent + '%)</strong><br>' +
      'Grade: ' + grade + ' &middot; Topic: ' + utils.escapeHtml(topicById(state.topic).label) +
      (state.difficulty === 'all' ? '' : ' &middot; Difficulty: ' + cap(state.difficulty)) +
      '<br>Your best score for this topic has been saved in Local Storage.</div>';

    html += '<ol class="learn-review">';
    list.forEach(function (entry, i) {
      var item = entry.item;
      var r = state.responses[entry.qid];
      var ok = !!(r && r.checked && r.correct);
      var line;
      if (!r || !r.checked) {
        line = 'Not answered.';
      } else if (ok) {
        line = 'Correct.';
      } else {
        line = 'Your answer: ' + utils.escapeHtml(answerText(item, r.value)) + '.';
      }
      html += '<li class="learn-review-item ' + (ok ? 'is-correct' : 'is-wrong') + '">';
      html += '<p class="quiz-q-text"><span class="q-num">Q' + (i + 1) + '.</span> ' +
        utils.escapeHtml(item.q) + ' <span class="badge badge-soft badge-xs">' + typeLabel(item.t) + '</span></p>';
      html += '<p class="learn-review-line"><span class="mark-badge">' + (ok ? '&#10004;' : '&#10005;') + '</span> ' + line + '</p>';
      html += '<p class="learn-review-line"><strong>Correct answer:</strong> ' + utils.escapeHtml(correctText(item)) + '</p>';
      html += '<p class="quiz-explain"><strong>Explanation:</strong> ' + utils.escapeHtml(item.e) + '</p>';
      html += '</li>';
    });
    html += '</ol>';

    html += '<div class="action-row">' +
      '<button type="button" class="btn btn-primary" id="learnRetakeBtn">&#8635; Retake Quiz</button>' +
      '<button type="button" class="btn btn-outline" id="learnBackBtn">Review Question by Question</button>' +
      '</div>';

    mount.innerHTML = html;
  }

  /* ===========================================================================
     STUDIO ORCHESTRATION
  =========================================================================== */
  function renderStudio() {
    var mount = document.getElementById('learnMount');
    if (!mount) { return; }

    var list = questionsFor(state.topic, state.difficulty);

    setText('learnStudioTitle', topicById(state.topic).label);
    setText('learnStudioBadge', state.mode === 'learn' ? 'Learning Mode' : 'Practice Mode');

    var topicSel = document.getElementById('learnTopicSelect');
    if (topicSel) { topicSel.value = state.topic; }
    var diffSel = document.getElementById('learnDifficulty');
    if (diffSel) { diffSel.value = state.difficulty; }

    Array.prototype.forEach.call(document.querySelectorAll('#learnModeSwitch .mode-btn'), function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-mode') === state.mode);
    });

    if (state.mode === 'learn') {
      renderLearn(list);
      updateProgressBar(list);
      return;
    }

    if (state.finished) {
      renderResult(list);
      updateProgressBar(list);
      return;
    }

    if (!list.length) {
      mount.innerHTML = '<p class="empty-note">No questions match this filter.</p>';
      updateProgressBar(list);
      return;
    }

    if (state.index > list.length - 1) { state.index = 0; }
    if (state.index < 0) { state.index = 0; }

    renderPractice(list);
    updateProgressBar(list);
  }

  /* ===========================================================================
     ACTIONS
  =========================================================================== */
  function resetSession() {
    state.index = 0;
    state.responses = {};
    state.finished = false;
  }

  function selectTopic(id) {
    if (!LEARN_BANK[id]) { return; }
    state.topic = id;
    resetSession();
    renderDashboard();
    renderStudio();
    var studio = document.getElementById('learnStudio');
    if (studio && studio.scrollIntoView) {
      studio.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function answerOption(oi) {
    var list = questionsFor(state.topic, state.difficulty);
    var entry = list[state.index];
    if (!entry) { return; }
    var existing = state.responses[entry.qid];
    if (existing && existing.checked) { return; } // locked once answered
    state.responses[entry.qid] = { value: oi, checked: true, correct: entry.item.a === oi };
    renderStudio();
  }

  function checkShortAnswer() {
    var list = questionsFor(state.topic, state.difficulty);
    var entry = list[state.index];
    if (!entry) { return; }
    var input = document.getElementById('learnSaInput');
    var text = input ? input.value : '';
    if (!normalize(text)) {
      toast('Please type an answer first.', 'warn');
      if (input) { input.focus(); }
      return;
    }
    state.responses[entry.qid] = { value: text, checked: true, correct: isCorrect(entry.item, text) };
    renderStudio();
  }

  function goPrev() {
    if (state.index > 0) { state.index--; renderStudio(); }
  }
  function goNext() {
    var list = questionsFor(state.topic, state.difficulty);
    if (state.index < list.length - 1) { state.index++; renderStudio(); }
  }

  function finishQuiz() {
    var list = questionsFor(state.topic, state.difficulty);
    if (!list.length) { return; }
    var correct = 0;
    list.forEach(function (e) {
      var r = state.responses[e.qid];
      if (r && r.checked && r.correct) { correct++; }
    });
    var percent = Math.round((correct / list.length) * 100);

    var bests = store.get(KEYS.best, {}) || {};
    var attempts = store.get(KEYS.attempts, {}) || {};
    bests[state.topic] = Math.max(bests[state.topic] || 0, percent);
    attempts[state.topic] = (attempts[state.topic] || 0) + 1;
    store.set(KEYS.best, bests);
    store.set(KEYS.attempts, attempts);

    state.finished = true;
    renderDashboard();
    renderStudio();
    toast('Quiz finished: ' + percent + '%', percent >= 60 ? 'success' : 'warn');
  }

  function retake() {
    resetSession();
    renderStudio();
    toast('Quiz reset. Good luck!', 'info');
  }

  /* ===========================================================================
     EVENT HANDLING
  =========================================================================== */
  function onViewClick(event) {
    var target = event.target;
    if (!target || !target.closest) { return; }

    var topicCard = target.closest('[data-topic]');
    if (topicCard && topicCard.classList.contains('topic-card')) {
      selectTopic(topicCard.getAttribute('data-topic'));
      return;
    }
    var optBtn = target.closest('[data-opt]');
    if (optBtn) { answerOption(parseInt(optBtn.getAttribute('data-opt'), 10)); return; }
    if (target.closest('[data-sa-check]')) { checkShortAnswer(); return; }
    if (target.closest('#learnPrevBtn')) { goPrev(); return; }
    if (target.closest('#learnNextBtn')) { goNext(); return; }
    if (target.closest('#learnSubmitBtn')) { finishQuiz(); return; }
    if (target.closest('#learnBackBtn')) { state.finished = false; state.index = 0; renderStudio(); return; }
    if (target.closest('#learnRetakeBtn')) { retake(); return; }
  }

  function init() {
    var view = document.getElementById('view-learn');
    if (!view) { return; }

    var topicSel = document.getElementById('learnTopicSelect');
    if (topicSel) {
      topicSel.innerHTML = TOPICS.map(function (tp) {
        return '<option value="' + tp.id + '">' + utils.escapeHtml(tp.label) + '</option>';
      }).join('');
      topicSel.value = state.topic;
      topicSel.addEventListener('change', function () { selectTopic(topicSel.value); });
    }

    var diffSel = document.getElementById('learnDifficulty');
    if (diffSel) {
      diffSel.addEventListener('change', function () {
        state.difficulty = diffSel.value;
        resetSession();
        renderStudio();
      });
    }

    Array.prototype.forEach.call(view.querySelectorAll('#learnModeSwitch .mode-btn'), function (btn) {
      btn.addEventListener('click', function () {
        var mode = btn.getAttribute('data-mode');
        if (mode === state.mode) { return; }
        state.mode = mode;
        state.finished = false;
        renderStudio();
      });
    });

    var resetBtn = document.getElementById('learnResetBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        if (!window.confirm('Reset all Learn & Practice scores? This cannot be undone.')) { return; }
        store.remove(KEYS.best);
        store.remove(KEYS.attempts);
        renderDashboard();
        renderStudio();
        toast('Learn & Practice progress reset.', 'success');
      });
    }

    view.addEventListener('click', onViewClick);
    view.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' && event.target && event.target.id === 'learnSaInput') {
        event.preventDefault();
        checkShortAnswer();
      }
    });

    renderDashboard();
    renderStudio();
  }

  DSA.register('learning', { init: init, bank: LEARN_BANK, topics: TOPICS });
})();
