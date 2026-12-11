/* =============================================================================
   DSA Visualizer - sorting.js
   Sorting algorithms module: Bubble, Selection, Insertion, Merge, Quick, Heap.

   Design notes
   ------------
   Every algorithm first *produces a list of steps* (a "trace") instead of
   animating while it sorts. A step is:

       {
         snapshot    : number[]   // full array state after the step
         highlights  : { index: 'compare' | 'swap' | 'pivot' | 'min' | 'sorted' }
         note        : string     // beginner friendly description
         comparisons : number     // cumulative comparison count
         swaps       : number     // cumulative swap / write count
       }

   Because the whole trace is known up-front, Play, Pause, Resume, Next Step
   and Previous Step are all deterministic and can never desynchronise from the
   visualisation - jumping backwards simply re-renders an earlier snapshot.

   Author : Nitesh Yadav (Roll No. 11232688)
   ========================================================================== */
(function () {
  'use strict';

  /* ---------------------------------------------------------------------------
     Algorithm metadata: complexity, description, sample I/O and pseudocode.
  --------------------------------------------------------------------------- */
  var META = {
    bubble: {
      label: 'Bubble Sort',
      best: 'O(n)', worst: 'O(n\u00B2)', space: 'O(1)', stable: 'Yes',
      complexity: 'Time \u2014 Best O(n), Average O(n\u00B2), Worst O(n\u00B2) | Space \u2014 O(1)',
      description: 'Bubble Sort repeatedly walks through the array, compares each pair of ' +
        'adjacent elements and swaps them when they are in the wrong order. After every pass the ' +
        'largest unsorted element "bubbles" to the end, so the sorted region grows from the right. ' +
        'If a pass finishes with no swaps the array must already be sorted and the algorithm stops ' +
        'early (best case O(n)). It is the easiest sorting algorithm to visualise, but the nested ' +
        'loops make it O(n\u00B2) on average and in the worst case.',
      sampleIo: 'Input: [64, 25, 12, 22, 11] \u2192 Output: [11, 12, 22, 25, 64]  ' +
        '(10 comparisons, 6 swaps)',
      pseudocode: [
        'procedure bubbleSort(A, n)',
        '    for i \u2190 0 to n - 2 do',
        '        swapped \u2190 false',
        '        for j \u2190 0 to n - 2 - i do',
        '            compare A[j] with A[j + 1]',
        '            if A[j] > A[j + 1] then',
        '                swap A[j] and A[j + 1]',
        '                swapped \u2190 true',
        '            end if',
        '        end for',
        '        if swapped = false then',
        '            break              // array already sorted',
        '        end if',
        '    end for',
        'end procedure'
      ].join('\n')
    },
    selection: {
      label: 'Selection Sort',
      best: 'O(n\u00B2)', worst: 'O(n\u00B2)', space: 'O(1)', stable: 'No',
      complexity: 'Time \u2014 Best/Average/Worst O(n\u00B2) | Space \u2014 O(1)',
      description: 'Selection Sort divides the array into a sorted part on the left and an ' +
        'unsorted part on the right. In each pass it scans the unsorted part to find the smallest ' +
        'element, then swaps that element into the first unsorted position. Only one swap happens ' +
        'per pass, which makes it useful when writing is expensive, but it always performs about ' +
        'n\u00B2/2 comparisons so it is never faster than O(n\u00B2).',
      sampleIo: 'Input: [64, 25, 12, 22, 11] \u2192 Output: [11, 12, 22, 25, 64]  ' +
        '(10 comparisons, 4 swaps)',
      pseudocode: [
        'procedure selectionSort(A, n)',
        '    for i \u2190 0 to n - 2 do',
        '        minIndex \u2190 i',
        '        for j \u2190 i + 1 to n - 1 do',
        '            compare A[j] with A[minIndex]',
        '            if A[j] < A[minIndex] then',
        '                minIndex \u2190 j     // remember the new minimum',
        '            end if',
        '        end for',
        '        if minIndex \u2260 i then',
        '            swap A[i] and A[minIndex]',
        '        end if',
        '    end for',
        'end procedure'
      ].join('\n')
    },
    insertion: {
      label: 'Insertion Sort',
      best: 'O(n)', worst: 'O(n\u00B2)', space: 'O(1)', stable: 'Yes',
      complexity: 'Time \u2014 Best O(n), Average/Worst O(n\u00B2) | Space \u2014 O(1)',
      description: 'Insertion Sort builds the sorted array one element at a time, exactly like ' +
        'sorting playing cards in your hand. It takes the next unsorted element as a "key" and ' +
        'shifts every larger element one position to the right until the key finds its correct ' +
        'place. It is stable, in-place and very fast on small or nearly sorted arrays (best case ' +
        'O(n)), which is why real libraries use it for small partitions.',
      sampleIo: 'Input: [5, 2, 9, 1] \u2192 Output: [1, 2, 5, 9]  ' +
        '(4 comparisons, 4 shifts)',
      pseudocode: [
        'procedure insertionSort(A, n)',
        '    for i \u2190 1 to n - 1 do',
        '        key \u2190 A[i]',
        '        j \u2190 i - 1',
        '        while j \u2265 0 and A[j] > key do',
        '            A[j + 1] \u2190 A[j]    // shift larger element right',
        '            j \u2190 j - 1',
        '        end while',
        '        A[j + 1] \u2190 key        // insert the key in place',
        '    end for',
        'end procedure'
      ].join('\n')
    },
    merge: {
      label: 'Merge Sort',
      best: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)', stable: 'Yes',
      complexity: 'Time \u2014 Best/Average/Worst O(n log n) | Space \u2014 O(n)',
      description: 'Merge Sort uses the divide-and-conquer strategy. It splits the array into ' +
        'two halves, sorts each half recursively and then merges the two sorted halves by always ' +
        'taking the smaller front element. The recursion tree has log n levels and each level ' +
        'does O(n) merging work, giving O(n log n) time in every case. It is stable, but it is not ' +
        'in-place because the merge step needs O(n) temporary memory.',
      sampleIo: 'Input: [38, 27, 43, 3] \u2192 Output: [3, 27, 38, 43]',
      pseudocode: [
        'procedure mergeSort(A, low, high)',
        '    if low \u2265 high then return',
        '    mid \u2190 (low + high) / 2',
        '    mergeSort(A, low, mid)',
        '    mergeSort(A, mid + 1, high)',
        '    merge(A, low, mid, high)',
        'end procedure',
        '',
        'procedure merge(A, low, mid, high)',
        '    left  \u2190 A[low .. mid]',
        '    right \u2190 A[mid + 1 .. high]',
        '    i \u2190 j \u2190 0 ; k \u2190 low',
        '    while i < len(left) and j < len(right) do',
        '        if left[i] \u2264 right[j] then A[k] \u2190 left[i]; i \u2190 i + 1',
        '        else A[k] \u2190 right[j]; j \u2190 j + 1',
        '        k \u2190 k + 1',
        '    end while',
        '    copy any remaining elements of left / right into A',
        'end procedure'
      ].join('\n')
    },
    quick: {
      label: 'Quick Sort',
      best: 'O(n log n)', worst: 'O(n\u00B2)', space: 'O(log n)', stable: 'No',
      complexity: 'Time \u2014 Best/Average O(n log n), Worst O(n\u00B2) | Space \u2014 O(log n)',
      description: 'Quick Sort picks a pivot element and partitions the array so that everything ' +
        'smaller than the pivot goes to its left and everything larger goes to its right. The ' +
        'pivot is then in its final position and both sides are sorted recursively. With good ' +
        'pivots it is extremely fast (O(n log n)) and it works in-place, but choosing the first or ' +
        'last element as pivot on already sorted data creates unbalanced partitions and degrades ' +
        'to O(n\u00B2).',
      sampleIo: 'Input: [10, 7, 8, 9, 1, 5] \u2192 Output: [1, 5, 7, 8, 9, 10]',
      pseudocode: [
        'procedure quickSort(A, low, high)',
        '    if low \u2265 high then return',
        '    pivot \u2190 A[high]          // Lomuto scheme, last element',
        '    i \u2190 low',
        '    for j \u2190 low to high - 1 do',
        '        if A[j] < pivot then',
        '            swap A[i] and A[j]',
        '            i \u2190 i + 1',
        '        end if',
        '    end for',
        '    swap A[i] and A[high]      // pivot reaches final position',
        '    quickSort(A, low, i - 1)',
        '    quickSort(A, i + 1, high)',
        'end procedure'
      ].join('\n')
    },
    heap: {
      label: 'Heap Sort',
      best: 'O(n log n)', worst: 'O(n log n)', space: 'O(1)', stable: 'No',
      complexity: 'Time \u2014 Best/Average/Worst O(n log n) | Space \u2014 O(1)',
      description: 'Heap Sort first arranges the array into a max-heap, where every parent is ' +
        'greater than or equal to its children. The largest value therefore always sits at index 0, ' +
        'so it is swapped to the end of the array and removed from the heap. Heapifying the ' +
        'remaining elements again takes O(log n), which is repeated n times for an O(n log n) ' +
        'algorithm that needs only O(1) extra memory. It is not stable.',
      sampleIo: 'Input: [12, 11, 13, 5, 6, 7] \u2192 Output: [5, 6, 7, 11, 12, 13]',
      pseudocode: [
        'procedure heapSort(A, n)',
        '    // phase 1: build the max-heap',
        '    for i \u2190 n / 2 - 1 down to 0 do',
        '        heapify(A, n, i)',
        '    // phase 2: extract the maximum one by one',
        '    for end \u2190 n - 1 down to 1 do',
        '        swap A[0] and A[end]',
        '        heapify(A, end, 0)',
        '    end for',
        'end procedure',
        '',
        'procedure heapify(A, size, i)',
        '    largest \u2190 i ; l \u2190 2i + 1 ; r \u2190 2i + 2',
        '    if l < size and A[l] > A[largest] then largest \u2190 l',
        '    if r < size and A[r] > A[largest] then largest \u2190 r',
        '    if largest \u2260 i then',
        '        swap A[i] and A[largest]',
        '        heapify(A, size, largest)',
        '    end if',
        'end procedure'
      ].join('\n')
    }
  };

  /* ---------------------------------------------------------------------------
     TRACE BUILDERS
     Each builder returns the full step list for a given input array. They are
     pure functions (no DOM access) which also makes them easy to test.
  --------------------------------------------------------------------------- */
  function makeEmitter(steps) {
    return {
      comparisons: 0,
      swaps: 0,
      /* Record the current array state with highlights and a note. */
      push: function (work, highlights, note) {
        steps.push({
          snapshot: work.slice(),
          highlights: highlights || {},
          note: note,
          comparisons: this.comparisons,
          swaps: this.swaps
        });
      }
    };
  }

  /* Mark every index from `start` (inclusive) to the end as already sorted. */
  function sortedTail(highlights, start, length) {
    for (var k = start; k < length; k++) {
      if (k >= 0) { highlights[k] = 'sorted'; }
    }
    return highlights;
  }

  function allSorted(length) {
    var highlights = {};
    for (var i = 0; i < length; i++) { highlights[i] = 'sorted'; }
    return highlights;
  }

  /* --- Bubble Sort ---------------------------------------------------------- */
  function buildBubble(input) {
    var steps = [];
    var emit = makeEmitter(steps);
    var work = input.slice();
    var n = work.length;
    emit.push(work, {}, 'Starting Bubble Sort on ' + n + ' elements. Adjacent pairs are compared and swapped when out of order.');

    for (var pass = 0; pass < n - 1; pass++) {
      var swapped = false;

      for (var j = 0; j < n - 1 - pass; j++) {
        emit.comparisons++;
        var compareMap = {};
        compareMap[j] = 'compare';
        compareMap[j + 1] = 'compare';
        sortedTail(compareMap, n - pass, n);
        emit.push(work, compareMap,
          'Pass ' + (pass + 1) + ': comparing index ' + j + ' (' + work[j] + ') with index ' +
          (j + 1) + ' (' + work[j + 1] + ').');

        if (work[j] > work[j + 1]) {
          var bigger = work[j];
          var smaller = work[j + 1];
          work[j] = smaller;
          work[j + 1] = bigger;
          emit.swaps++;
          var swapMap = {};
          swapMap[j] = 'swap';
          swapMap[j + 1] = 'swap';
          sortedTail(swapMap, n - pass, n);
          emit.push(work, swapMap,
            'Swapping ' + bigger + ' and ' + smaller + ' \u2014 the larger element bubbles to the right.');
          swapped = true;
        }
      }

      // The element that reached the end of this pass is final.
      if (!swapped) {
        emit.push(work, allSorted(n),
          'No swaps happened in pass ' + (pass + 1) + ', so the array is already sorted. Early exit!');
        return steps;
      }
    }

    emit.push(work, allSorted(n), 'Bubble Sort complete \u2014 every element is in ascending order.');
    return steps;
  }

  /* --- Selection Sort ------------------------------------------------------ */
  function buildSelection(input) {
    var steps = [];
    var emit = makeEmitter(steps);
    var work = input.slice();
    var n = work.length;
    emit.push(work, {}, 'Starting Selection Sort on ' + n + ' elements. Each pass selects the smallest remaining value.');

    for (var i = 0; i < n - 1; i++) {
      var minIndex = i;

      for (var j = i + 1; j < n; j++) {
        emit.comparisons++;
        var compareMap = {};
        sortedTail(compareMap, 0, i);
        compareMap[minIndex] = 'min';
        compareMap[j] = 'compare';
        emit.push(work, compareMap,
          'Pass ' + (i + 1) + ': current minimum is ' + work[minIndex] + ' at index ' + minIndex +
          ', comparing with index ' + j + ' (' + work[j] + ').');

        if (work[j] < work[minIndex]) {
          var foundMap = {};
          sortedTail(foundMap, 0, i);
          foundMap[j] = 'min';
          emit.push(work, foundMap,
            'New minimum found: ' + work[j] + ' at index ' + j + ' (smaller than ' + work[minIndex] + ').');
          minIndex = j;
        }
      }

      if (minIndex !== i) {
        var swappedOut = work[i];
        work[i] = work[minIndex];
        work[minIndex] = swappedOut;
        emit.swaps++;
        var swapMap = {};
        sortedTail(swapMap, 0, i);
        swapMap[i] = 'swap';
        swapMap[minIndex] = 'swap';
        emit.push(work, swapMap,
          'Swap ' + swappedOut + ' with the minimum ' + work[i] + ' \u2192 index ' + i +
          ' now holds the correct (smallest) value.');
      } else {
        var keepMap = {};
        sortedTail(keepMap, 0, i);
        keepMap[i] = 'min';
        emit.push(work, keepMap,
          'Index ' + i + ' already holds the minimum (' + work[i] + '), no swap needed.');
      }
    }

    emit.push(work, allSorted(n), 'Selection Sort complete \u2014 every element is in ascending order.');
    return steps;
  }

  /* --- Insertion Sort ------------------------------------------------------ */
  function buildInsertion(input) {
    var steps = [];
    var emit = makeEmitter(steps);
    var work = input.slice();
    var n = work.length;

    var startMap = { 0: 'sorted' };
    emit.push(work, startMap, 'Starting Insertion Sort. The first element counts as a sorted list of one.');

    for (var i = 1; i < n; i++) {
      var key = work[i];
      var j = i - 1;

      var keyMap = {};
      sortedTail(keyMap, 0, i);
      keyMap[i] = 'pivot';
      emit.push(work, keyMap, 'Taking ' + key + ' (index ' + i + ') as the key to insert into the sorted part.');

      // The key walks left through adjacent swaps - the array therefore stays a
      // clean permutation at every step (no duplicated bars on screen).
      while (j >= 0) {
        emit.comparisons++;
        var compareMap = {};
        sortedTail(compareMap, 0, i);
        compareMap[j] = 'compare';
        compareMap[j + 1] = 'compare';
        emit.push(work, compareMap,
          'Comparing key ' + work[j + 1] + ' with ' + work[j] + ' at index ' + j + '.');

        if (work[j] > work[j + 1]) {
          var leftValue = work[j];
          work[j] = work[j + 1];
          work[j + 1] = leftValue;
          emit.swaps++;
          var shiftMap = {};
          sortedTail(shiftMap, 0, i);
          shiftMap[j] = 'swap';
          shiftMap[j + 1] = 'swap';
          emit.push(work, shiftMap,
            key + ' is smaller than ' + leftValue + ', so it moves one position left.');
          j--;
        } else {
          break;
        }
      }

      var placeMap = {};
      sortedTail(placeMap, 0, i + 1);
      placeMap[j + 1] = 'swap';
      emit.push(work, placeMap,
        'Key ' + key + ' settled at index ' + (j + 1) + '. The sorted part is now indices 0..' + i + '.');
    }

    emit.push(work, allSorted(n), 'Insertion Sort complete \u2014 every element is in ascending order.');
    return steps;
  }

  /* --- Merge Sort (top-down, stable) -------------------------------------- */
  function buildMerge(input) {
    var steps = [];
    var emit = makeEmitter(steps);
    var work = input.slice();
    var n = work.length;
    emit.push(work, {}, 'Starting Merge Sort on ' + n + ' elements. The array is split into halves, sorted and merged back.');

    function mergeSort(lo, hi, depth) {
      if (lo >= hi) { return; }

      var mid = lo + Math.floor((hi - lo) / 2);
      var splitMap = {};
      splitMap[lo] = 'compare';
      splitMap[hi] = 'compare';
      splitMap[mid] = 'pivot';
      emit.push(work, splitMap,
        'Split range [' + lo + '..' + hi + '] at mid = ' + mid + ' (depth ' + depth + ').');

      mergeSort(lo, mid, depth + 1);
      mergeSort(mid + 1, hi, depth + 1);

      var left = work.slice(lo, mid + 1);
      var right = work.slice(mid + 1, hi + 1);
      var i = 0, j = 0, k = lo;

      /* Place `value` at index k. The value is swapped with its current position
         instead of being overwritten, so the array stays a true permutation and
         the animation never shows duplicated bars. */
      function writeAt(index, value) {
        var from = index;
        while (from <= hi && work[from] !== value) { from++; }
        if (from > hi) { from = index; }
        if (from !== index) {
          var moved = work[index];
          work[index] = work[from];
          work[from] = moved;
        }
        emit.swaps++;
        var map = {};
        map[index] = 'swap';
        if (from !== index) { map[from] = 'swap'; }
        emit.push(work, map,
          'Merging [' + lo + '..' + hi + ']: placing ' + value + ' at index ' + index + '.');
      }

      while (i < left.length && j < right.length) {
        emit.comparisons++;
        if (left[i] <= right[j]) {
          emit.push(work, { }, 'Merging [' + lo + '..' + hi + ']: left ' + left[i] + ' \u2264 right ' +
            right[j] + ', so ' + left[i] + ' comes first.');
          writeAt(k, left[i]);
          i++;
        } else {
          emit.push(work, { }, 'Merging [' + lo + '..' + hi + ']: right ' + right[j] + ' < left ' +
            left[i] + ', so ' + right[j] + ' comes first.');
          writeAt(k, right[j]);
          j++;
        }
        k++;
      }
      while (i < left.length) {
        writeAt(k, left[i]);
        i++;
        k++;
      }
      while (j < right.length) {
        writeAt(k, right[j]);
        j++;
        k++;
      }

      var doneMap = {};
      for (var m = lo; m <= hi; m++) { doneMap[m] = 'pivot'; }
      emit.push(work, doneMap, 'Range [' + lo + '..' + hi + '] is now internally sorted.');
    }

    mergeSort(0, n - 1, 0);
    emit.push(work, allSorted(n), 'Merge Sort complete \u2014 the whole array is sorted in ascending order.');
    return steps;
  }

  /* --- Quick Sort (Lomuto partition) -------------------------------------- */
  function buildQuick(input) {
    var steps = [];
    var emit = makeEmitter(steps);
    var work = input.slice();
    var n = work.length;
    var placed = {}; // indices that already hold their final value

    function markPlaced(highlights) {
      Object.keys(placed).forEach(function (key) { highlights[key] = 'sorted'; });
      return highlights;
    }

    emit.push(work, {}, 'Starting Quick Sort on ' + n + ' elements. A pivot partitions the array into smaller and larger halves.');

    function quickSort(lo, hi, depth) {
      if (lo > hi) { return; }
      if (lo === hi) {
        placed[lo] = true;
        var singleMap = markPlaced({});
        singleMap[lo] = 'sorted';
        emit.push(work, singleMap, 'Range [' + lo + '] holds a single element \u2014 already in its final position.');
        return;
      }

      var pivot = work[hi];
      var pivotMap = markPlaced({});
      for (var p = lo; p < hi; p++) { pivotMap[p] = 'pivot'; }
      pivotMap[hi] = 'pivot';
      emit.push(work, pivotMap,
        'Partition range [' + lo + '..' + hi + '] using pivot ' + pivot + ' (last element, depth ' + depth + ').');

      var i = lo;
      for (var j = lo; j < hi; j++) {
        emit.comparisons++;
        var compareMap = markPlaced({});
        compareMap[j] = 'compare';
        compareMap[hi] = 'pivot';
        emit.push(work, compareMap,
          'Comparing ' + work[j] + ' with pivot ' + pivot + (work[j] < pivot ? ' \u2192 smaller, move it left.' : ' \u2192 not smaller, leave it.'));

        if (work[j] < pivot) {
          if (i !== j) {
            var a = work[i];
            work[i] = work[j];
            work[j] = a;
            emit.swaps++;
            var swapMap = markPlaced({});
            swapMap[i] = 'swap';
            swapMap[j] = 'swap';
            swapMap[hi] = 'pivot';
            emit.push(work, swapMap, 'Swap ' + a + ' and ' + work[i] + ' to push the smaller value to the left partition.');
          }
          i++;
        }
      }

      if (i !== hi) {
        var pivotValue = work[hi];
        work[hi] = work[i];
        work[i] = pivotValue;
        emit.swaps++;
      }
      placed[i] = true;
      var finalMap = markPlaced({});
      finalMap[i] = 'sorted';
      emit.push(work, finalMap, 'Pivot ' + work[i] + ' placed at its final index ' + i + '. Left part has ' +
        (i - lo) + ' element(s), right part has ' + (hi - i) + ' element(s).');

      quickSort(lo, i - 1, depth + 1);
      quickSort(i + 1, hi, depth + 1);
    }

    quickSort(0, n - 1, 0);
    emit.push(work, allSorted(n), 'Quick Sort complete \u2014 every element is in ascending order.');
    return steps;
  }

  /* --- Heap Sort ----------------------------------------------------------- */
  function buildHeap(input) {
    var steps = [];
    var emit = makeEmitter(steps);
    var work = input.slice();
    var n = work.length;
    var heapSize = n;
    var sortedFrom = n; // indices >= sortedFrom are already final

    emit.push(work, {}, 'Starting Heap Sort on ' + n + ' elements. First a max-heap is built, then the maximum is extracted repeatedly.');

    function heapify(size, root, phase) {
      var largest = root;
      var left = 2 * root + 1;
      var right = 2 * root + 2;

      if (left < size) {
        emit.comparisons++;
        var leftMap = {};
        for (var s = sortedFrom; s < n; s++) { leftMap[s] = 'sorted'; }
        leftMap[root] = 'compare';
        leftMap[left] = 'compare';
        emit.push(work, leftMap,
          phase + ': comparing parent ' + work[root] + ' (index ' + root + ') with left child ' +
          work[left] + ' (index ' + left + ').');
        if (work[left] > work[largest]) { largest = left; }
      }

      if (right < size) {
        emit.comparisons++;
        var rightMap = {};
        for (var s2 = sortedFrom; s2 < n; s2++) { rightMap[s2] = 'sorted'; }
        rightMap[root] = 'compare';
        rightMap[right] = 'compare';
        rightMap[largest] = 'min';
        emit.push(work, rightMap,
          phase + ': comparing current largest ' + work[largest] + ' with right child ' + work[right] +
          ' (index ' + right + ').');
        if (work[right] > work[largest]) { largest = right; }
      }

      if (largest !== root) {
        var temp = work[root];
        work[root] = work[largest];
        work[largest] = temp;
        emit.swaps++;
        var swapMap = {};
        for (var s3 = sortedFrom; s3 < n; s3++) { swapMap[s3] = 'sorted'; }
        swapMap[root] = 'swap';
        swapMap[largest] = 'swap';
        emit.push(work, swapMap,
          phase + ': parent is smaller than the child, so they are swapped (' + work[largest] +
          ' \u2194 ' + work[root] + ').');
        heapify(size, largest, phase);
      }
    }

    // Phase 1 - build the max-heap bottom up.
    for (var i = Math.floor(n / 2) - 1; i >= 0; i--) {
      heapify(n, i, 'Build heap');
    }
    emit.push(work, {}, 'Max-heap built \u2014 the largest value (' + work[0] + ') is now at index 0.');

    // Phase 2 - repeatedly move the maximum to the end.
    for (var end = n - 1; end > 0; end--) {
      var max = work[0];
      work[0] = work[end];
      work[end] = max;
      emit.swaps++;
      sortedFrom = end;
      var extractMap = {};
      for (var s4 = sortedFrom; s4 < n; s4++) { extractMap[s4] = 'sorted'; }
      extractMap[0] = 'swap';
      emit.push(work, extractMap,
        'Extract maximum ' + max + ': swapped to index ' + end + ' which is now final.');
      heapSize = end;
      heapify(heapSize, 0, 'Heapify');
    }

    emit.push(work, allSorted(n), 'Heap Sort complete \u2014 every element is in ascending order.');
    return steps;
  }

  var BUILDERS = {
    bubble: buildBubble,
    selection: buildSelection,
    insertion: buildInsertion,
    merge: buildMerge,
    quick: buildQuick,
    heap: buildHeap
  };

  /* Public trace builder: buildSteps('quick', [5, 2, 9]) -> step list. */
  function buildSteps(name, values) {
    var builder = BUILDERS[name] || BUILDERS.bubble;
    return builder(values);
  }

  /* ---------------------------------------------------------------------------
     MODULE STATE
  --------------------------------------------------------------------------- */
  var SPEED_WORDS = {
    1: 'Very Slow', 2: 'Very Slow', 3: 'Slow', 4: 'Slow',
    5: 'Normal', 6: 'Normal', 7: 'Fast', 8: 'Fast', 9: 'Very Fast', 10: 'Very Fast'
  };

  var state = {
    algorithm: 'bubble',
    speed: 5,
    size: 20,
    original: [],   // array before sorting
    steps: [],
    stepIndex: 0,   // 0 = untouched input, steps.length - 1 = fully sorted
    isPlaying: false,
    runToken: 0
  };

  var playback = null;
  var barNodes = [];
  var els = {};
  var elapsedAccum = 0;
  var runningSince = null;
  var ticker = null;

  /* ---------------------------------------------------------------------------
     DOM HELPERS
  --------------------------------------------------------------------------- */
  function $(id) { return document.getElementById(id); }

  function setStatus(text) {
    if (els.status) { els.status.textContent = 'Status: ' + text; }
  }

  function setText(el, text) {
    if (el) { el.textContent = text; }
  }

  /* Build the bar elements for an array (called only when the data changes). */
  function buildBars(values) {
    if (!els.bars) { return; }
    els.bars.innerHTML = '';
    barNodes = [];
    els.bars.classList.toggle('bars-dense', values.length > 28);

    var max = Math.max.apply(null, values);
    if (!isFinite(max) || max <= 0) { max = 1; }

    for (var i = 0; i < values.length; i++) {
      var bar = document.createElement('div');
      bar.className = 'bar';
      bar.style.height = (8 + (values[i] / max) * 88) + '%';

      var label = document.createElement('span');
      label.className = 'bar-value';
      label.textContent = String(values[i]);
      bar.appendChild(label);

      els.bars.appendChild(bar);
      barNodes.push(bar);
    }
  }

  /* Paint one trace step: heights, colours, metrics and narration. */
  function renderStep(index) {
    if (!state.steps.length) { return; }
    index = DSA.utils.clamp(index, 0, state.steps.length - 1);
    state.stepIndex = index;

    var step = state.steps[index];
    var max = Math.max.apply(null, step.snapshot);
    if (!isFinite(max) || max <= 0) { max = 1; }

    for (var i = 0; i < barNodes.length; i++) {
      var bar = barNodes[i];
      var value = step.snapshot[i];
      bar.style.height = (8 + (value / max) * 88) + '%';
      if (bar.firstChild) { bar.firstChild.textContent = String(value); }
      var className = 'bar' + (step.highlights[i] ? ' ' + step.highlights[i] : '');
      if (bar.className !== className) { bar.className = className; }
    }

    setText(els.comparisons, step.comparisons);
    setText(els.swaps, step.swaps);
    setText(els.stepCount, index + ' / ' + (state.steps.length - 1));
    setText(els.stepText, step.note);
  }

  /* ---------------------------------------------------------------------------
     TIMER
  --------------------------------------------------------------------------- */
  function startTimer() {
    if (runningSince === null) { runningSince = performance.now(); }
    if (!ticker) {
      ticker = window.setInterval(function () {
        if (els.elapsed) { els.elapsed.textContent = DSA.utils.fmtElapsed(currentElapsed()); }
      }, 100);
    }
  }
  function pauseTimer() {
    if (runningSince !== null) {
      elapsedAccum += performance.now() - runningSince;
      runningSince = null;
    }
    if (els.elapsed) { els.elapsed.textContent = DSA.utils.fmtElapsed(elapsedAccum); }
  }
  function resetTimer() {
    elapsedAccum = 0;
    runningSince = null;
    if (els.elapsed) { els.elapsed.textContent = '0.00s'; }
  }
  function currentElapsed() {
    return elapsedAccum + (runningSince === null ? 0 : performance.now() - runningSince);
  }

  /* ---------------------------------------------------------------------------
     PLAYBACK
  --------------------------------------------------------------------------- */
  function speedWord(speed) { return SPEED_WORDS[speed] || 'Normal'; }

  /* Base delay from the speed slider, further shortened for long traces so a
     60 element bubble sort stays watchable. */
  function stepDelay() {
    var base = 460 - (state.speed - 1) * 38;          // 460 ms .. 118 ms
    var factor = Math.min(1, 320 / Math.max(1, state.steps.length));
    return DSA.utils.clamp(base * factor, 6, 600);
  }

  function isFinished() {
    return state.stepIndex >= state.steps.length - 1;
  }

  function playLoop() {
    if (state.isPlaying) { return; }
    if (isFinished()) {
      DSA.toast('Sorting already finished \u2014 press Reset to run again.', 'info');
      return;
    }

    state.isPlaying = true;
    var token = ++state.runToken;
    playback.reset();
    playback.setSpeed(1);
    startTimer();
    setStatus('sorting in progress with ' + META[state.algorithm].label + '\u2026');

    (function run() {
      if (state.stepIndex >= state.steps.length - 1) { finish(); return; }
      playback.wait(stepDelay()).then(function (ok) {
        if (!ok || token !== state.runToken) { state.isPlaying = false; return; }
        renderStep(state.stepIndex + 1);
        if (state.stepIndex >= state.steps.length - 1) { finish(); return; }
        run();
      });
    })();
  }

  function finish() {
    state.isPlaying = false;
    pauseTimer();
    var total = (elapsedAccum / 1000).toFixed(2) + 's';
    setStatus('sorted! ' + META[state.algorithm].label + ' finished in ' + total + ' with ' +
      state.steps[state.steps.length - 1].comparisons + ' comparisons and ' +
      state.steps[state.steps.length - 1].swaps + ' swaps/writes.');
    DSA.toast(META[state.algorithm].label + ' finished in ' + total, 'success');
  }

  /* ---------------------------------------------------------------------------
     DATA / CONTROLS
  --------------------------------------------------------------------------- */
  function randomArray(size) {
    var values = [];
    for (var i = 0; i < size; i++) {
      values.push(DSA.utils.randInt(5, 999));
    }
    return values;
  }

  /* Load a new array: rebuild bars, regenerate the trace, reset the player. */
  function loadArray(values) {
    state.original = values.slice();
    state.steps = buildSteps(state.algorithm, values);
    buildBars(values);
    resetTimer();
    state.runToken++;
    state.isPlaying = false;
    if (playback) { playback.stop(); playback.reset(); }
    renderStep(0);
    if (els.size) { els.size.value = String(DSA.utils.clamp(values.length, 5, 60)); }
    setText(els.sizeValue, values.length);
    setStatus(values.length + ' elements loaded \u2014 trace has ' + (state.steps.length - 1) +
      ' step(s). Press Start Sorting.');
  }

  function updateAlgorithmInfo() {
    var meta = META[state.algorithm];
    setText(els.complexity, meta.complexity);
    setText(els.best, meta.best);
    setText(els.worst, meta.worst);
    setText(els.space, meta.space);
    setText(els.stability, meta.stable);
    if (els.description) { els.description.textContent = meta.description; }
    if (els.sampleIo) { els.sampleIo.textContent = meta.sampleIo; }
    if (els.pseudocode) { els.pseudocode.textContent = meta.pseudocode; }
  }

  function handleAlgorithmChange() {
    state.algorithm = els.algo.value;
    DSA.store.set('dsa:sortAlgo', state.algorithm);
    updateAlgorithmInfo();
    loadArray(state.original.slice());   // keep the same data, rebuild the trace
    DSA.toast('Now visualising ' + META[state.algorithm].label, 'info');
  }

  function handleRandom() {
    loadArray(randomArray(state.size));
    DSA.toast('Generated a random array of ' + state.size + ' elements.', 'info');
  }

  function handleCustomArray() {
    var input = els.customInput;
    if (!input) { return; }
    var parsed = DSA.utils.parseIntList(input.value, { min: 1, max: 999, maxCount: 60 });
    if (parsed.error) {
      input.classList.add('is-invalid');
      DSA.toast(parsed.error, 'error');
      setStatus('invalid custom array \u2014 ' + parsed.error);
      return;
    }
    if (parsed.values.length < 2) {
      input.classList.add('is-invalid');
      DSA.toast('Please enter at least 2 values to sort.', 'error');
      return;
    }
    input.classList.remove('is-invalid');
    state.size = DSA.utils.clamp(parsed.values.length, 5, 60);
    DSA.store.set('dsa:sortSize', state.size);
    loadArray(parsed.values);
    DSA.toast('Custom array accepted (' + parsed.values.length + ' values).', 'success');
  }

  function handleStart() {
    if (!state.steps.length) { return; }
    if (isFinished()) {
      DSA.toast('Array is already sorted \u2014 press Reset to sort again.', 'info');
      return;
    }
    playLoop();
  }

  function handlePause() {
    if (!state.isPlaying) {
      DSA.toast('Nothing is playing right now.', 'warn');
      return;
    }
    playback.pause();
    pauseTimer();
    setStatus('paused at step ' + state.stepIndex + ' / ' + (state.steps.length - 1) + '.');
  }

  function handleResume() {
    if (!state.isPlaying) {
      // Start again from the current position if the run was stopped.
      playLoop();
      return;
    }
    playback.resume();
    startTimer();
    setStatus('resumed\u2026');
  }

  function handleStep(delta) {
    if (!state.steps.length) { return; }
    if (state.isPlaying) {
      playback.pause();
      pauseTimer();
      setStatus('paused (manual stepping).');
    }
    var next = state.stepIndex + delta;
    if (next < 0) { next = 0; DSA.toast('Already at the first step.', 'info'); }
    if (next > state.steps.length - 1) {
      next = state.steps.length - 1;
      DSA.toast('Already at the last step.', 'info');
    }
    if (next !== state.stepIndex) { renderStep(next); }
  }

  function handleReset() {
    state.runToken++;
    state.isPlaying = false;
    if (playback) { playback.stop(); playback.reset(); }
    loadArray(state.original.slice());
    setStatus('reset \u2014 array restored, counters cleared. Press Start Sorting.');
    DSA.toast('Visualizer reset.', 'info');
  }

  function handleSizeChange() {
    state.size = parseInt(els.size.value, 10);
    DSA.store.set('dsa:sortSize', state.size);
    setText(els.sizeValue, state.size);
    loadArray(randomArray(state.size));
  }

  function handleSpeedChange() {
    state.speed = parseInt(els.speed.value, 10);
    DSA.store.set('dsa:sortSpeed', state.speed);
    setText(els.speedValue, speedWord(state.speed));
  }

  /* ---------------------------------------------------------------------------
     INIT
  --------------------------------------------------------------------------- */
  function init() {
    els = {
      algo: $('sortAlgo'),
      size: $('sortSize'),
      sizeValue: $('sortSizeValue'),
      speed: $('sortSpeed'),
      speedValue: $('sortSpeedValue'),
      customInput: $('sortCustomInput'),
      applyCustom: $('sortApplyCustomBtn'),
      start: $('sortStartBtn'),
      pause: $('sortPauseBtn'),
      resume: $('sortResumeBtn'),
      prev: $('sortPrevBtn'),
      step: $('sortStepBtn'),
      random: $('sortRandomBtn'),
      reset: $('sortResetBtn'),
      status: $('sortStatus'),
      bars: $('sortBars'),
      stepText: $('sortStepText'),
      comparisons: $('sortComparisonCount'),
      swaps: $('sortSwapCount'),
      stepCount: $('sortStepCount'),
      elapsed: $('sortElapsed'),
      complexity: $('sortComplexity'),
      best: $('sortBestCase'),
      worst: $('sortWorstCase'),
      space: $('sortSpaceComplexity'),
      stability: $('sortStability'),
      description: $('sortDescription'),
      sampleIo: $('sortSampleIo'),
      pseudocode: $('sortPseudocode')
    };
    if (!els.bars) { return; } // the sorting view is not present on this page

    playback = new DSA.Playback();

    // Restore saved preferences.
    state.algorithm = DSA.store.get('dsa:sortAlgo', 'bubble');
    if (!META[state.algorithm]) { state.algorithm = 'bubble'; }
    state.speed = DSA.utils.clamp(DSA.store.get('dsa:sortSpeed', 5), 1, 10);
    state.size = DSA.utils.clamp(DSA.store.get('dsa:sortSize', 20), 5, 60);

    if (els.algo) { els.algo.value = state.algorithm; }
    if (els.speed) { els.speed.value = String(state.speed); }
    if (els.size) { els.size.value = String(state.size); }
    setText(els.speedValue, speedWord(state.speed));
    setText(els.sizeValue, state.size);

    updateAlgorithmInfo();
    loadArray(randomArray(state.size));

    // Events
    if (els.algo) { els.algo.addEventListener('change', handleAlgorithmChange); }
    if (els.start) { els.start.addEventListener('click', handleStart); }
    if (els.pause) { els.pause.addEventListener('click', handlePause); }
    if (els.resume) { els.resume.addEventListener('click', handleResume); }
    if (els.prev) { els.prev.addEventListener('click', function () { handleStep(-1); }); }
    if (els.step) { els.step.addEventListener('click', function () { handleStep(1); }); }
    if (els.random) { els.random.addEventListener('click', handleRandom); }
    if (els.reset) { els.reset.addEventListener('click', handleReset); }
    if (els.size) { els.size.addEventListener('input', handleSizeChange); }
    if (els.speed) { els.speed.addEventListener('input', handleSpeedChange); }
    if (els.applyCustom) { els.applyCustom.addEventListener('click', handleCustomArray); }
    if (els.customInput) {
      els.customInput.addEventListener('keydown', function (event) {
        if (event.key === 'Enter') { event.preventDefault(); handleCustomArray(); }
      });
      els.customInput.addEventListener('input', function () { els.customInput.classList.remove('is-invalid'); });
    }
  }

  /* Expose the trace builder for inspection/testing alongside init(). */
  DSA.register('sorting', { init: init, buildSteps: buildSteps, META: META });
})();
