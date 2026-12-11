/* =============================================================================
   DSA Visualizer - searching.js
   Searching Algorithms module.
   Implements Linear Search and Binary Search for real, precomputes a list of
   deterministic steps, then plays them back through a media-player style
   controller (Start / Prev / Next / Pause / Reset) with a live visualization,
   a step log and a beginner-friendly learning panel.

   Author : Nitesh Yadav (Roll No. 11232688)
   Project: B.Tech Industrial Training Project - Hitbullseye
   ========================================================================== */
(function () {
  'use strict';

  /* ---------------------------------------------------------------------------
     1. STORAGE KEYS + STATIC CONTENT
  --------------------------------------------------------------------------- */
  var KEYS = {
    algo: 'dsa:searchAlgo',
    speed: 'dsa:searchSpeed',
    array: 'dsa:searchArray',
    target: 'dsa:searchTarget'
  };

  var DEFAULT_ARRAY = '5, 12, 23, 34, 47, 58, 69';
  var DEFAULT_TARGET = 47;

  /* Learning panel content for each algorithm. */
  var ALGO_INFO = {
    linear: {
      time: 'Time: O(n) — Best O(1)',
      space: 'Space: O(1)',
      description:
        'Linear search (also called sequential search) checks each element of the array from left ' +
        'to right until it finds the target or reaches the end. It does not require the data to be ' +
        'sorted, which makes it very flexible and easy to understand. In the worst case it must look ' +
        'at every element, giving it O(n) time. As soon as the target is found, the search stops early.',
      sample:
        'Array: [5, 42, 7], target 42 → found at index 1 after 2 comparisons. ' +
        'Target 100 → not found after 3 comparisons (the whole array is scanned).',
      pseudocode:
        'LINEAR_SEARCH(array, target):\n' +
        '  n = length(array)\n' +
        '  index = 0\n' +
        '  while index < n:\n' +
        '    current = array[index]        # probe this element\n' +
        '    if current == target:\n' +
        '      return index                # found: stop early\n' +
        '    index = index + 1             # move to next element\n' +
        '  return -1                       # scanned everything, not present'
    },
    binary: {
      time: 'Time: O(log n) — Best O(1)',
      space: 'Space: O(1)',
      description:
        'Binary search works only on sorted data. It looks at the middle element and compares it ' +
        'with the target; if the middle is too small it searches the right half, otherwise it ' +
        'searches the left half. Every comparison throws away half of the remaining elements, so the ' +
        'search space shrinks very quickly. This gives O(log n) time — for one million items it needs ' +
        'at most about twenty comparisons. If the array is not sorted, the visualizer sorts a copy of ' +
        'it first and tells you so.',
      sample:
        'Array: [4, 8, 15, 16, 23, 42], target 23 → found at index 4 after 2 comparisons. ' +
        'Target 100 → not found after 3 comparisons (the range becomes empty).',
      pseudocode:
        'BINARY_SEARCH(array, target):\n' +
        '  low = 0\n' +
        '  high = length(array) - 1\n' +
        '  while low <= high:\n' +
        '    mid = low + floor((high - low) / 2)\n' +
        '    if array[mid] == target:\n' +
        '      return mid                  # found in the middle\n' +
        '    else if array[mid] < target:\n' +
        '      low = mid + 1               # discard left half\n' +
        '    else:\n' +
        '      high = mid - 1              # discard right half\n' +
        '  return -1                       # range empty, not present'
    }
  };

  /* ---------------------------------------------------------------------------
     2. MODULE STATE
  --------------------------------------------------------------------------- */
  var pb = new DSA.Playback();

  var values = [];          // array exactly as the user typed it
  var displayValues = [];   // array currently shown (sorted copy for binary search)
  var target = null;        // current target value
  var algo = 'linear';      // 'linear' | 'binary'

  var steps = [];           // precomputed list of steps
  var currentStep = -1;     // index of the step currently shown (-1 = nothing shown)
  var isPlaying = false;    // true while the auto-play loop is running
  var runId = 0;            // token used to cancel a stale auto-play loop
  var startTime = 0;        // timestamp of the first rendered step
  var boxes = [];           // cached .sbox elements

  /* DOM references (filled in init). */
  var algoSel, targetInput, speedRange, speedValueEl, arrayInput;
  var applyBtn, randomBtn, startBtn, prevBtn, stepBtn, pauseBtn, resetBtn;
  var statusEl, boxesEl, stepTextEl, stepsEl, comparisonEl, indexEl, elapsedEl;
  var resultEl, complexityEl, spaceEl, descEl, sampleEl, pseudoEl;

  /* ---------------------------------------------------------------------------
     3. SMALL HELPERS
  --------------------------------------------------------------------------- */
  function setStatus(text) {
    if (statusEl) { statusEl.textContent = text; }
  }

  function setResult(text) {
    if (resultEl) { resultEl.textContent = text; }
  }

  function currentSpeed() {
    var v = speedRange ? parseInt(speedRange.value, 10) : 5;
    if (!isFinite(v)) { v = 5; }
    return DSA.utils.clamp(v, 1, 10);
  }

  function speedLabel(speed) {
    if (speed <= 2) { return 'Very Slow'; }
    if (speed <= 4) { return 'Slow'; }
    if (speed <= 6) { return 'Normal'; }
    if (speed <= 8) { return 'Fast'; }
    return 'Very Fast';
  }

  /* Delay mapped from the speed slider (1 = slowest, 10 = fastest). */
  function currentDelay() {
    return 620 - (currentSpeed() - 1) * 55;
  }

  function updateSpeedLabel() {
    if (speedValueEl) { speedValueEl.textContent = speedLabel(currentSpeed()); }
  }

  function isSortedArray(list) {
    for (var i = 1; i < list.length; i++) {
      if (list[i - 1] > list[i]) { return false; }
    }
    return true;
  }

  /* ---------------------------------------------------------------------------
     4. VISUALIZATION (boxes are built once, only classes/text change afterwards)
  --------------------------------------------------------------------------- */
  function buildBoxes(list) {
    if (!boxesEl) { return; }
    boxes = [];
    if (!list || !list.length) {
      boxesEl.innerHTML = '<p class="empty-note">No array yet. ' +
        'Type comma separated values or press Random to generate an array.</p>';
      return;
    }
    var html = '';
    for (var i = 0; i < list.length; i++) {
      html += '<div class="sbox">' +
        '<span class="sbox-value">' + list[i] + '</span>' +
        '<span class="sbox-index">idx ' + i + '</span>' +
        '</div>';
    }
    boxesEl.innerHTML = html;
    boxes = Array.prototype.slice.call(boxesEl.querySelectorAll('.sbox'));
  }

  function clearBoxStates() {
    for (var i = 0; i < boxes.length; i++) {
      boxes[i].classList.remove('in-range', 'active', 'discarded', 'found');
    }
  }

  function renderLog(uptoIndex) {
    if (!stepsEl) { return; }
    var html = '';
    for (var i = 0; i <= uptoIndex && i < steps.length; i++) {
      var cls = 'step-item' + (steps[i].type === 'found' ? ' is-found' : '');
      html += '<li class="' + cls + '">' + DSA.utils.escapeHtml(steps[i].text) + '</li>';
    }
    stepsEl.innerHTML = html;
  }

  function finishElapsed() {
    if (!elapsedEl) { return; }
    var ms = startTime ? (Date.now() - startTime) : 0;
    elapsedEl.textContent = DSA.utils.fmtElapsed(ms);
  }

  function resultFoundText(step) {
    if (algo === 'binary') {
      var note = step.originalIndex !== step.index
        ? ' (original position ' + step.originalIndex + ' in your input)'
        : '';
      return 'Result: found ' + target + ' at sorted index ' + step.index + note +
        ' after ' + step.comparisons + ' comparison(s).';
    }
    return 'Result: found ' + target + ' at index ' + step.index +
      ' after ' + step.comparisons + ' comparison(s).';
  }

  function resultNotFoundText(step) {
    return 'Result: ' + target + ' was not found after ' + step.comparisons + ' comparison(s).';
  }

  /* Apply a single precomputed step to the visualization and metrics. */
  function renderStep(i) {
    if (!steps.length || i < 0 || i >= steps.length) { return; }
    var step = steps[i];
    var n = boxes.length;
    clearBoxStates();

    if (step.type === 'compare' || step.type === 'range') {
      var lo, hi;
      if (algo === 'linear') {
        lo = step.index;      // current candidate space starts at the probe
        hi = n - 1;
      } else {
        lo = step.low;        // candidate window where mid was computed
        hi = step.high;
      }
      for (var k = 0; k < n; k++) {
        if (k >= lo && k <= hi) { boxes[k].classList.add('in-range'); }
        else { boxes[k].classList.add('discarded'); }
      }
      if (step.index !== null && step.index >= 0 && boxes[step.index]) {
        boxes[step.index].classList.remove('in-range');
        boxes[step.index].classList.add('active');
      }
    } else if (step.type === 'found') {
      for (var m = 0; m < n; m++) {
        if (displayValues[m] === target) { boxes[m].classList.add('found'); }
        else { boxes[m].classList.add('discarded'); }
      }
    } else { // notfound
      for (var j = 0; j < n; j++) { boxes[j].classList.add('discarded'); }
    }

    if (comparisonEl) { comparisonEl.textContent = String(step.comparisons); }
    if (indexEl) {
      if (step.type === 'found') { indexEl.textContent = String(step.index); }
      else if (step.type === 'notfound') { indexEl.textContent = '\u2013'; }
    }
    if (stepTextEl) { stepTextEl.textContent = step.text; }
    renderLog(i);

    if (step.type === 'found') { setResult(resultFoundText(step)); }
    else if (step.type === 'notfound') { setResult(resultNotFoundText(step)); }
    else { setResult('Result: searching...'); }

    if (i === steps.length - 1) { finishElapsed(); }
  }

  /* ---------------------------------------------------------------------------
     5. STEP PRECOMPUTATION
     A step is: { type, index, low, high, comparisons, text } (+ optional mid).
  --------------------------------------------------------------------------- */

  /* Linear search: compare from index 0 upwards, report the FIRST match. */
  function buildLinearSteps(list, wanted) {
    var steps = [];
    var comparisons = 0;
    var found = -1;

    for (var i = 0; i < list.length; i++) {
      comparisons++;
      if (list[i] === wanted) {
        steps.push({
          type: 'found', index: i, low: 0, high: i - 1, comparisons: comparisons,
          text: 'Step ' + comparisons + ': comparing index ' + i + ' (value ' + list[i] +
            ') with target ' + wanted + ' — match! Found at index ' + i + '.'
        });
        found = i;
        break;
      }
      steps.push({
        type: 'compare', index: i, low: 0, high: i - 1, comparisons: comparisons,
        text: 'Step ' + comparisons + ': comparing index ' + i + ' (value ' + list[i] +
          ') with target ' + wanted + ' — not equal, move to index ' + (i + 1) + '.'
      });
    }

    if (found === -1) {
      steps.push({
        type: 'notfound', index: null, low: 0, high: list.length - 1, comparisons: comparisons,
        text: 'Scanned all ' + list.length + ' element(s) — ' + wanted +
          ' is not present in the array. Total comparisons: ' + comparisons + '.'
      });
    }
    return { steps: steps, found: found };
  }

  /* Binary search on a sorted array of { value, originalIndex } pairs.
     Uses mid = low + floor((high - low) / 2) and reports the leftmost
     occurrence when duplicates exist. */
  function buildBinarySteps(pairs, wanted) {
    var steps = [];
    var low = 0;
    var high = pairs.length - 1;
    var comparisons = 0;
    var found = -1;

    while (low <= high) {
      var mid = low + Math.floor((high - low) / 2);
      var midVal = pairs[mid].value;
      comparisons++;

      if (midVal === wanted) {
        // Scan left to report the leftmost duplicate (only loops when duplicates exist).
        var leftmost = mid;
        while (leftmost > low && pairs[leftmost - 1].value === wanted) { leftmost--; }
        var dupNote = leftmost !== mid ? ' (duplicate value — reporting the leftmost occurrence)' : '';
        steps.push({
          type: 'found', index: leftmost, originalIndex: pairs[leftmost].originalIndex,
          low: low, high: high, mid: mid, comparisons: comparisons,
          text: 'Binary search: low=' + low + ', high=' + high + ', mid=' + mid +
            ' (value ' + midVal + ') equals ' + wanted + ' → found at sorted index ' + leftmost +
            ' (original position ' + pairs[leftmost].originalIndex + ')' + dupNote +
            ', after ' + comparisons + ' comparison(s).'
        });
        found = leftmost;
        break;
      }

      if (midVal < wanted) {
        steps.push({
          type: 'range', index: mid, low: low, high: high, mid: mid, comparisons: comparisons,
          text: 'Binary search: low=' + low + ', high=' + high + ', mid=' + mid +
            ' (value ' + midVal + ') < ' + wanted + ' → search the right half.'
        });
        low = mid + 1;
      } else {
        steps.push({
          type: 'range', index: mid, low: low, high: high, mid: mid, comparisons: comparisons,
          text: 'Binary search: low=' + low + ', high=' + high + ', mid=' + mid +
            ' (value ' + midVal + ') > ' + wanted + ' → search the left half.'
        });
        high = mid - 1;
      }
    }

    if (found === -1) {
      steps.push({
        type: 'notfound', index: null, low: low, high: high, comparisons: comparisons,
        text: 'Binary search: low=' + low + ', high=' + high +
          ' → the range is now empty, so ' + wanted + ' is not present. Total comparisons: ' +
          comparisons + '.'
      });
    }
    return { steps: steps, found: found };
  }

  /* ---------------------------------------------------------------------------
     6. PLAYER (auto-play, single stepping, pause, reset)
  --------------------------------------------------------------------------- */
  function abortPlayback() {
    runId++;          // invalidate any in-flight loop
    pb.stop();        // release a loop that is currently awaiting pb.wait()
    isPlaying = false;
  }

  async function playFrom() {
    var myRun = ++runId;
    isPlaying = true;
    pb.reset();
    pb.setSpeed(currentSpeed()); // let the slider influence playback pacing

    while (true) {
      if (myRun !== runId) { return; }
      if (currentStep >= steps.length - 1) { break; }
      var ok = await pb.wait(currentDelay());
      if (myRun !== runId) { return; }
      if (!ok) { isPlaying = false; return; }
      currentStep++;
      renderStep(currentStep);
    }

    isPlaying = false;
    finishElapsed();
    setStatus('Status: search complete — ' + steps.length + ' step(s) shown.');
  }

  function prepareAndPlay() {
    var display = values.slice();
    var entries = null;

    if (algo === 'binary') {
      entries = values.map(function (v, idx) { return { value: v, originalIndex: idx }; });
      if (!isSortedArray(values)) {
        entries.sort(function (a, b) {
          return (a.value - b.value) || (a.originalIndex - b.originalIndex);
        });
        display = entries.map(function (e) { return e.value; });
        DSA.toast('Array was sorted automatically for binary search', 'info');
        setStatus('Status: the array was not sorted — a sorted copy is used for binary search. Searching...');
      } else {
        setStatus('Status: searching with binary search...');
      }
    } else {
      setStatus('Status: searching with linear search...');
    }

    displayValues = display;
    buildBoxes(displayValues);
    clearBoxStates();

    var built = (algo === 'binary')
      ? buildBinarySteps(entries, target)
      : buildLinearSteps(values, target);
    steps = built.steps;

    currentStep = -1;
    startTime = Date.now();

    if (comparisonEl) { comparisonEl.textContent = '0'; }
    if (indexEl) { indexEl.textContent = '\u2013'; }
    if (elapsedEl) { elapsedEl.textContent = '0.00s'; }
    if (stepsEl) { stepsEl.innerHTML = ''; }
    if (stepTextEl) {
      stepTextEl.textContent = 'Starting ' + (algo === 'binary' ? 'binary' : 'linear') +
        ' search for ' + target + ' over ' + displayValues.length + ' element(s)...';
    }
    setResult('Result: searching...');

    playFrom();
  }

  function stepNext() {
    if (!steps.length) { DSA.toast('Press Start Search first — there are no steps yet.', 'warn'); return; }
    abortPlayback();
    pb.reset();
    if (currentStep < steps.length - 1) {
      if (startTime === 0) { startTime = Date.now(); }
      currentStep++;
      renderStep(currentStep);
      if (currentStep === steps.length - 1) {
        setStatus('Status: search complete — ' + steps.length + ' step(s) shown.');
      } else {
        setStatus('Status: step ' + (currentStep + 1) + ' of ' + steps.length + '.');
      }
    } else {
      setStatus('Status: search complete — no more steps to show.');
    }
  }

  function stepPrev() {
    if (!steps.length) { DSA.toast('Press Start Search first — there are no steps yet.', 'warn'); return; }
    abortPlayback();
    pb.reset();
    if (currentStep > 0) {
      currentStep--;
      renderStep(currentStep);
      setStatus('Status: step ' + (currentStep + 1) + ' of ' + steps.length + '.');
    } else {
      currentStep = Math.max(0, currentStep);
      setStatus('Status: already at the first step.');
    }
  }

  function pauseSearch() {
    if (!isPlaying) { DSA.toast('Search is not running', 'info'); return; }
    pb.pause();
    setStatus('Status: paused — press Start Search to resume or Next Step to advance one step.');
  }

  /* ---------------------------------------------------------------------------
     7. INPUT HANDLING / VALIDATION
  --------------------------------------------------------------------------- */
  function renderIdle() {
    currentStep = -1;
    steps = [];
    displayValues = values.slice();
    buildBoxes(displayValues);
    clearBoxStates();

    if (comparisonEl) { comparisonEl.textContent = '0'; }
    if (indexEl) { indexEl.textContent = '\u2013'; }
    if (elapsedEl) { elapsedEl.textContent = '0.00s'; }
    if (stepsEl) { stepsEl.innerHTML = ''; }
    if (resultEl) { resultEl.textContent = 'Result: not started.'; }
    if (stepTextEl) {
      stepTextEl.textContent = values.length
        ? 'Search steps will be described here once you press Start Search.'
        : 'Add an array to begin.';
    }
    setStatus('Status: ready. Enter an array and a target value, then press Start Search.');
  }

  function resetSearch() {
    abortPlayback();
    pb.reset();
    startTime = 0;
    renderIdle();
  }

  function applyArray() {
    var res = DSA.utils.parseIntList(arrayInput.value, { min: -9999, max: 9999, maxCount: 40 });
    if (res.error) {
      if (arrayInput) { arrayInput.classList.add('is-invalid'); }
      DSA.toast(res.error, 'error');
      setStatus('Status: ' + res.error);
      return false;
    }
    if (arrayInput) { arrayInput.classList.remove('is-invalid'); }
    values = res.values;
    DSA.store.set(KEYS.array, arrayInput.value);
    resetSearch();
    setStatus('Status: array updated (' + values.length +
      ' value(s)). Enter a target value and press Start Search.');
    return true;
  }

  function readTarget() {
    var res = DSA.utils.parseInt(targetInput.value, {
      label: 'Target value', min: -9999, max: 9999
    });
    if (res.error) {
      if (targetInput) { targetInput.classList.add('is-invalid'); }
      DSA.toast(res.error, 'error');
      setStatus('Status: ' + res.error);
      return null;
    }
    if (targetInput) { targetInput.classList.remove('is-invalid'); }
    return res.value;
  }

  function startSearch() {
    if (isPlaying) {
      if (pb.isPaused()) {
        pb.resume();
        setStatus('Status: resumed search.');
      } else {
        DSA.toast('Search is already running.', 'info');
      }
      return;
    }

    var arr = DSA.utils.parseIntList(arrayInput.value, { min: -9999, max: 9999, maxCount: 40 });
    if (arr.error) {
      arrayInput.classList.add('is-invalid');
      DSA.toast(arr.error, 'error');
      setStatus('Status: ' + arr.error);
      return;
    }
    arrayInput.classList.remove('is-invalid');

    var wanted = readTarget();
    if (wanted === null) { return; }

    values = arr.values;
    target = wanted;
    DSA.store.set(KEYS.array, arrayInput.value);
    DSA.store.set(KEYS.target, target);

    prepareAndPlay();
  }

  function randomArray() {
    var count = DSA.utils.randInt(8, 14);
    var seen = {};
    var arr = [];
    while (arr.length < count) {
      var v = DSA.utils.randInt(1, 99);
      if (!seen[v]) { seen[v] = true; arr.push(v); }
    }
    arrayInput.value = arr.join(', ');
    arrayInput.classList.remove('is-invalid');
    applyArray();
    DSA.toast('Generated a random array of ' + count + ' values.', 'success');
  }

  /* ---------------------------------------------------------------------------
     8. LEARNING PANEL
  --------------------------------------------------------------------------- */
  function applyAlgoInfo() {
    var info = ALGO_INFO[algo];
    if (complexityEl) { complexityEl.textContent = info.time; }
    if (spaceEl) { spaceEl.textContent = info.space; }
    if (descEl) { descEl.textContent = info.description; }
    if (sampleEl) { sampleEl.textContent = info.sample; }
    if (pseudoEl) { pseudoEl.textContent = info.pseudocode; }
  }

  /* ---------------------------------------------------------------------------
     9. INIT
  --------------------------------------------------------------------------- */
  function init() {
    // Resolve DOM references.
    algoSel = document.getElementById('searchAlgo');
    targetInput = document.getElementById('searchTarget');
    speedRange = document.getElementById('searchSpeed');
    speedValueEl = document.getElementById('searchSpeedValue');
    arrayInput = document.getElementById('searchArrayInput');
    applyBtn = document.getElementById('searchApplyBtn');
    randomBtn = document.getElementById('searchRandomBtn');
    startBtn = document.getElementById('searchStartBtn');
    prevBtn = document.getElementById('searchPrevBtn');
    stepBtn = document.getElementById('searchStepBtn');
    pauseBtn = document.getElementById('searchPauseBtn');
    resetBtn = document.getElementById('searchResetBtn');
    statusEl = document.getElementById('searchStatus');
    boxesEl = document.getElementById('searchBoxes');
    stepTextEl = document.getElementById('searchStepText');
    stepsEl = document.getElementById('searchSteps');
    comparisonEl = document.getElementById('searchComparisonCount');
    indexEl = document.getElementById('searchIndex');
    elapsedEl = document.getElementById('searchElapsed');
    resultEl = document.getElementById('searchResult');
    complexityEl = document.getElementById('searchComplexity');
    spaceEl = document.getElementById('searchSpaceComplexity');
    descEl = document.getElementById('searchDescription');
    sampleEl = document.getElementById('searchSampleIo');
    pseudoEl = document.getElementById('searchPseudocode');

    if (!algoSel || !startBtn) { return; } // module not present on this page

    // Restore persisted settings.
    var savedAlgo = DSA.store.get(KEYS.algo, 'linear');
    algo = savedAlgo === 'binary' ? 'binary' : 'linear';
    algoSel.value = algo;

    var savedSpeed = parseInt(DSA.store.get(KEYS.speed, 5), 10);
    if (!isFinite(savedSpeed)) { savedSpeed = 5; }
    savedSpeed = DSA.utils.clamp(savedSpeed, 1, 10);
    if (speedRange) { speedRange.value = String(savedSpeed); }

    var savedArray = DSA.store.get(KEYS.array, DEFAULT_ARRAY);
    if (arrayInput) {
      arrayInput.value = (typeof savedArray === 'string' && savedArray.trim())
        ? savedArray : DEFAULT_ARRAY;
    }

    var savedTarget = DSA.store.get(KEYS.target, DEFAULT_TARGET);
    if (targetInput && savedTarget !== null && savedTarget !== undefined && savedTarget !== '') {
      targetInput.value = String(savedTarget);
    }

    // Parse the restored array.
    var parsed = DSA.utils.parseIntList(arrayInput.value, { min: -9999, max: 9999, maxCount: 40 });
    values = parsed.error ? [] : parsed.values;

    // Bind controls.
    algoSel.addEventListener('change', function () {
      algo = algoSel.value === 'binary' ? 'binary' : 'linear';
      DSA.store.set(KEYS.algo, algo);
      applyAlgoInfo();
      resetSearch();
    });

    if (speedRange) {
      speedRange.addEventListener('input', function () {
        updateSpeedLabel();
        DSA.store.set(KEYS.speed, currentSpeed());
      });
    }

    if (arrayInput) {
      arrayInput.addEventListener('input', function () { arrayInput.classList.remove('is-invalid'); });
      arrayInput.addEventListener('keydown', function (event) {
        if (event.key === 'Enter') { event.preventDefault(); applyArray(); }
      });
    }

    if (targetInput) {
      targetInput.addEventListener('input', function () { targetInput.classList.remove('is-invalid'); });
      targetInput.addEventListener('keydown', function (event) {
        if (event.key === 'Enter') { event.preventDefault(); applyArray(); }
      });
    }

    if (applyBtn) { applyBtn.addEventListener('click', applyArray); }
    if (randomBtn) { randomBtn.addEventListener('click', randomArray); }
    if (startBtn) { startBtn.addEventListener('click', startSearch); }
    if (prevBtn) { prevBtn.addEventListener('click', stepPrev); }
    if (stepBtn) { stepBtn.addEventListener('click', stepNext); }
    if (pauseBtn) { pauseBtn.addEventListener('click', pauseSearch); }
    if (resetBtn) { resetBtn.addEventListener('click', resetSearch); }

    // Idle render.
    applyAlgoInfo();
    updateSpeedLabel();
    renderIdle();
  }

  DSA.register('searching', { init: init });
})();
