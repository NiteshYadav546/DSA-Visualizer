/* =============================================================================
   DSA Visualizer - queue.js
   Interactive Queue (FIFO - First In, First Out) visualizer module.

   Provides Enqueue / Dequeue / Front / Rear / Clear operations with animated
   feedback, live metrics (size, front and rear), Local Storage persistence, a
   beginner friendly description and pseudocode. Registers itself on window.DSA.

   Author : Nitesh Yadav (Roll No. 11232688)
   Project: B.Tech Industrial Training Project - Hitbullseye
   ========================================================================== */
(function () {
  'use strict';

  /* Hard cap on the number of elements the queue may hold. */
  var MAX_CAPACITY = 100;
  /* How long a dequeued element stays in the DOM while it animates away. */
  var REMOVE_MS = 280;
  /* Above this size the container is switched to a compact look (CSS driven). */
  var COMPACT_THRESHOLD = 12;
  /* Local Storage key used to remember the last queue contents. */
  var STORE_KEY = 'dsa:queue';
  /* En dash shown in metrics when the queue is empty. */
  var DASH = '\u2013';

  function init() {
    /* --- DOM lookups (each guarded so a missing node never breaks the page) --- */
    var valueInput = document.getElementById('queueValue');
    if (!valueInput) { return; }
    var enqueueBtn = document.getElementById('queueEnqueueBtn');
    if (!enqueueBtn) { return; }
    var dequeueBtn = document.getElementById('queueDequeueBtn');
    if (!dequeueBtn) { return; }
    var frontBtn = document.getElementById('queueFrontBtn');
    if (!frontBtn) { return; }
    var rearBtn = document.getElementById('queueRearBtn');
    if (!rearBtn) { return; }
    var clearBtn = document.getElementById('queueClearBtn');
    if (!clearBtn) { return; }
    var viz = document.getElementById('queueViz');
    if (!viz) { return; }
    var statusEl = document.getElementById('queueStatus');
    if (!statusEl) { return; }
    var sizeEl = document.getElementById('queueSize');
    if (!sizeEl) { return; }
    var frontEl = document.getElementById('queueFrontValue');
    if (!frontEl) { return; }
    var rearEl = document.getElementById('queueRearValue');
    if (!rearEl) { return; }
    var queryOut = document.getElementById('queueQueryOut');
    if (!queryOut) { return; }
    var descEl = document.getElementById('queueDescription');
    if (!descEl) { return; }
    var pseudoEl = document.getElementById('queuePseudocode');
    if (!pseudoEl) { return; }

    /* --- Model: index 0 is the front, the last index is the rear --- */
    var items = [];
    /* Re-entrancy guard so rapid clicks cannot corrupt the model. */
    var isBusy = false;

    /* ---------------------------------------------------------------- helpers */
    function setStatus(text) {
      statusEl.textContent = 'Status: ' + text;
    }

    function updateMetrics() {
      sizeEl.textContent = String(items.length);
      frontEl.textContent = items.length ? String(items[0]) : DASH;
      rearEl.textContent = items.length ? String(items[items.length - 1]) : DASH;
    }

    /* Persist the current contents (front to rear) into Local Storage. */
    function persist() {
      DSA.store.set(STORE_KEY, items.slice());
    }

    /* Keep the rear of a long queue in view after an insertion. */
    function scrollToRear() {
      viz.scrollLeft = viz.scrollWidth;
    }

    /* Redraw the whole queue. Appended in array order (index 0 = front), which
       matches the horizontal flex row; the CSS handles overflow when it grows. */
    function render(isNew, isLeaving) {
      viz.classList.toggle('is-compact', items.length > COMPACT_THRESHOLD);

      if (!items.length) {
        viz.innerHTML = '<p class="empty-note">Queue is empty. Enqueue a value to begin.</p>';
        updateMetrics();
        return;
      }

      var lastIndex = items.length - 1;
      var html = '';
      for (var i = 0; i < items.length; i++) {
        var cls = 'queue-item';
        if (i === 0) { cls += ' is-front'; }
        if (i === lastIndex) { cls += ' is-rear'; }
        if (i === lastIndex && isNew) { cls += ' is-new'; }
        if (i === 0 && isLeaving) { cls += ' is-leaving'; }

        var flag = '';
        if (i === 0) { flag = '<span class="queue-flag">FRONT</span>'; }
        else if (i === lastIndex) { flag = '<span class="queue-flag">REAR</span>'; }

        html += '<div class="' + cls + '">' +
          '<span class="queue-value">' + DSA.utils.escapeHtml(items[i]) + '</span>' +
          flag +
          '</div>';
      }
      viz.innerHTML = html;
      updateMetrics();
    }

    /* ------------------------------------------------------------- operations */
    function enqueue() {
      if (isBusy) { return; }

      var check = DSA.utils.parseInt(valueInput.value, { label: 'Value', min: -9999, max: 9999 });
      if (check.error) {
        valueInput.classList.add('is-invalid');
        DSA.toast(check.error, 'error');
        setStatus('Error - ' + check.error);
        return;
      }
      valueInput.classList.remove('is-invalid');

      if (items.length >= MAX_CAPACITY) {
        DSA.toast('Queue overflow: capacity is ' + MAX_CAPACITY + ' elements', 'error');
        setStatus('Queue overflow - capacity is ' + MAX_CAPACITY + ' elements. Dequeue before enqueuing.');
        return;
      }

      items.push(check.value);
      persist();
      render(true, false);
      scrollToRear();
      setStatus('Enqueued ' + check.value + ' at the rear \u2192 new rear is ' + check.value +
        ' (FIFO: the first enqueued element leaves first).');
      DSA.toast('Enqueued ' + check.value + ' (size ' + items.length + ')', 'success');

      valueInput.value = '';
      valueInput.focus();
    }

    function dequeue() {
      if (isBusy) { return; }

      if (!items.length) {
        DSA.toast('Queue underflow: nothing to dequeue', 'error');
        setStatus('Queue underflow - there is nothing to dequeue.');
        return;
      }

      isBusy = true;
      var value = items[0];
      /* Keep the front element visible while it animates out, then remove it. */
      render(false, true);

      window.setTimeout(function () {
        items.shift();
        persist();
        render(false, false);
        viz.scrollLeft = 0;

        var newFront = items.length ? items[0] : null;
        setStatus('Dequeued ' + value + ' from the front \u2192 ' +
          (newFront === null ? 'queue is now empty.' : 'new front is ' + newFront + '.'));
        DSA.toast('Dequeued ' + value, 'success');
        isBusy = false;
      }, REMOVE_MS);
    }

    function front() {
      if (isBusy) { return; }

      if (!items.length) {
        DSA.toast('Front: queue is empty', 'warn');
        queryOut.textContent = 'Queue is empty - there is no front element yet.';
        setStatus('Front failed - the queue is empty (underflow).');
        return;
      }

      var value = items[0];
      queryOut.textContent = 'Front: ' + value;
      setStatus('Front returns ' + value + ' without removing it; size is still ' + items.length + '.');
      DSA.toast('Front: ' + value, 'info');
    }

    function rear() {
      if (isBusy) { return; }

      if (!items.length) {
        DSA.toast('Rear: queue is empty', 'warn');
        queryOut.textContent = 'Queue is empty - there is no rear element yet.';
        setStatus('Rear failed - the queue is empty (underflow).');
        return;
      }

      var value = items[items.length - 1];
      queryOut.textContent = 'Rear: ' + value;
      setStatus('Rear returns ' + value + ' without removing it; size is still ' + items.length + '.');
      DSA.toast('Rear: ' + value, 'info');
    }

    function clear() {
      if (isBusy) { return; }

      if (!items.length) {
        DSA.toast('Queue is already empty', 'info');
        setStatus('Clear - the queue is already empty.');
        return;
      }

      var count = items.length;
      items = [];
      persist();
      render(false, false);
      queryOut.textContent = 'Front/Rear result: ' + DASH;
      setStatus('Cleared the queue by removing all ' + count + ' element(s).');
      DSA.toast('Queue cleared', 'success');
    }

    /* ------------------------------------------------------------- static text */
    function renderDescription() {
      descEl.textContent =
        'A Queue is a linear data structure that follows the FIFO rule \u2014 First In, ' +
        'First Out: the element added first is the one removed first, just like people ' +
        'standing in a line. Real systems use queues everywhere \u2014 a printer spooler that ' +
        'prints jobs in arrival order, a ticket counter, or the ready queue a CPU ' +
        'scheduler uses to pick the next process to run. Enqueue adds an element at the ' +
        'rear and dequeue removes one from the front, so keeping a rear pointer makes ' +
        'both operations O(1) constant time.';
    }

    function renderPseudocode() {
      pseudoEl.textContent = [
        'QUEUE with front and rear pointers, MAX capacity = 100',
        'enqueue(value):',
        '    if size == MAX: return OVERFLOW',
        '    rear = rear + 1',
        '    data[rear] = value',
        '    size = size + 1',
        'dequeue():',
        '    if size == 0: return UNDERFLOW',
        '    value = data[front]',
        '    front = front + 1',
        '    size = size - 1',
        '    return value',
        'front(): if empty return UNDERFLOW else return data[front]',
        'rear():  if empty return UNDERFLOW else return data[rear]'
      ].join('\n');
    }

    /* -------------------------------------------------------------- wiring up */
    enqueueBtn.addEventListener('click', enqueue);
    dequeueBtn.addEventListener('click', dequeue);
    frontBtn.addEventListener('click', front);
    rearBtn.addEventListener('click', rear);
    clearBtn.addEventListener('click', clear);

    valueInput.addEventListener('keydown', function (event) {
      if (event.key === 'Enter') {
        event.preventDefault();
        enqueue();
      }
    });

    /* Remove the invalid highlight as soon as the user edits the field. */
    valueInput.addEventListener('input', function () {
      valueInput.classList.remove('is-invalid');
    });

    /* --------------------------------------------------------------- bootstrap */
    renderDescription();
    renderPseudocode();

    var saved = DSA.store.get(STORE_KEY, []);
    if (Array.isArray(saved)) {
      items = saved
        .filter(function (v) { return typeof v === 'number' && isFinite(v); })
        .slice(0, MAX_CAPACITY);
    }

    render(false, false);
    if (items.length) {
      setStatus('Restored ' + items.length + ' element(s) from your last session.');
    }
  }

  DSA.register('queue', { init: init });
})();
