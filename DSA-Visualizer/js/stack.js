/* =============================================================================
   DSA Visualizer - stack.js
   Interactive Stack (LIFO - Last In, First Out) visualizer module.

   Provides Push / Pop / Peek / Clear operations with animated feedback, live
   metrics (size and top element), Local Storage persistence, a beginner
   friendly description and pseudocode. Registers itself on window.DSA.

   Author : Nitesh Yadav (Roll No. 11232688)
   Project: B.Tech Industrial Training Project - Hitbullseye
   ========================================================================== */
(function () {
  'use strict';

  /* Hard cap on the number of elements the stack may hold. */
  var MAX_CAPACITY = 100;
  /* How long a popped element stays in the DOM while it animates away. */
  var REMOVE_MS = 280;
  /* Local Storage key used to remember the last stack contents. */
  var STORE_KEY = 'dsa:stack';
  /* En dash shown in metrics when the stack has no top element. */
  var DASH = '\u2013';

  function init() {
    /* --- DOM lookups (each guarded so a missing node never breaks the page) --- */
    var valueInput = document.getElementById('stackValue');
    if (!valueInput) { return; }
    var pushBtn = document.getElementById('stackPushBtn');
    if (!pushBtn) { return; }
    var popBtn = document.getElementById('stackPopBtn');
    if (!popBtn) { return; }
    var peekBtn = document.getElementById('stackPeekBtn');
    if (!peekBtn) { return; }
    var clearBtn = document.getElementById('stackClearBtn');
    if (!clearBtn) { return; }
    var viz = document.getElementById('stackViz');
    if (!viz) { return; }
    var statusEl = document.getElementById('stackStatus');
    if (!statusEl) { return; }
    var sizeEl = document.getElementById('stackSize');
    if (!sizeEl) { return; }
    var topEl = document.getElementById('stackTop');
    if (!topEl) { return; }
    var peekOut = document.getElementById('stackPeekOut');
    if (!peekOut) { return; }
    var descEl = document.getElementById('stackDescription');
    if (!descEl) { return; }
    var pseudoEl = document.getElementById('stackPseudocode');
    if (!pseudoEl) { return; }

    /* --- Model: index 0 is the bottom, the last index is the top --- */
    var items = [];
    /* Re-entrancy guard so rapid clicks cannot corrupt the model. */
    var isBusy = false;

    /* ---------------------------------------------------------------- helpers */
    function setStatus(text) {
      statusEl.textContent = 'Status: ' + text;
    }

    function updateMetrics() {
      sizeEl.textContent = String(items.length);
      topEl.textContent = items.length ? String(items[items.length - 1]) : DASH;
    }

    /* Persist the current contents (bottom to top) into Local Storage. */
    function persist() {
      DSA.store.set(STORE_KEY, items.slice());
    }

    /* Redraw the whole stack. Appended in array order (index 0 = bottom);
       the CSS column-reverse layout turns that into a real vertical stack. */
    function render(isNew, isLeaving) {
      if (!items.length) {
        viz.innerHTML = '<p class="empty-note">Stack is empty. Push a value to begin.</p>';
        updateMetrics();
        return;
      }
      var topIndex = items.length - 1;
      var html = '';
      for (var i = 0; i < items.length; i++) {
        var cls = 'stack-item';
        if (i === topIndex) { cls += ' is-top'; }
        if (i === topIndex && isNew) { cls += ' is-new'; }
        if (i === topIndex && isLeaving) { cls += ' is-leaving'; }
        html += '<div class="' + cls + '">' +
          '<span class="stack-value">' + DSA.utils.escapeHtml(items[i]) + '</span>' +
          (i === topIndex ? '<span class="stack-flag">TOP</span>' : '') +
          '</div>';
      }
      viz.innerHTML = html;
      updateMetrics();
    }

    /* ------------------------------------------------------------- operations */
    function push() {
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
        DSA.toast('Stack overflow: capacity is ' + MAX_CAPACITY + ' elements', 'error');
        setStatus('Stack overflow - capacity is ' + MAX_CAPACITY + ' elements. Pop before pushing.');
        return;
      }

      items.push(check.value);
      persist();
      render(true, false);
      setStatus('Pushed ' + check.value + ' \u2192 new top is ' + check.value +
        ' (LIFO: the last pushed element is removed first).');
      DSA.toast('Pushed ' + check.value + ' (size ' + items.length + ')', 'success');

      valueInput.value = '';
      valueInput.focus();
    }

    function pop() {
      if (isBusy) { return; }

      if (!items.length) {
        DSA.toast('Stack underflow: nothing to pop', 'error');
        setStatus('Stack underflow - there is nothing to pop.');
        return;
      }

      isBusy = true;
      var value = items[items.length - 1];
      /* Keep the element visible while it animates out, then remove it. */
      render(false, true);

      window.setTimeout(function () {
        items.pop();
        persist();
        render(false, false);

        var newTop = items.length ? items[items.length - 1] : null;
        setStatus('Popped ' + value + ' \u2192 ' +
          (newTop === null ? 'stack is now empty.' : 'new top is ' + newTop + '.'));
        DSA.toast('Popped ' + value, 'success');
        isBusy = false;
      }, REMOVE_MS);
    }

    function peek() {
      if (isBusy) { return; }

      if (!items.length) {
        DSA.toast('Peek: stack is empty', 'warn');
        peekOut.textContent = 'Peek result: stack is empty';
        setStatus('Peek failed - the stack is empty (underflow).');
        return;
      }

      var value = items[items.length - 1];
      peekOut.textContent = 'Peek result: ' + value;
      setStatus('Peek returned ' + value + ' without removing it; size is still ' + items.length + '.');
      DSA.toast('Peek: ' + value, 'info');
    }

    function clear() {
      if (isBusy) { return; }

      if (!items.length) {
        DSA.toast('Stack is already empty', 'info');
        setStatus('Clear - the stack is already empty.');
        return;
      }

      var count = items.length;
      items = [];
      persist();
      render(false, false);
      peekOut.textContent = 'Peek result: ' + DASH;
      setStatus('Cleared the stack by removing all ' + count + ' element(s).');
      DSA.toast('Stack cleared', 'success');
    }

    /* ------------------------------------------------------------- static text */
    function renderDescription() {
      descEl.textContent =
        'A Stack is a linear data structure that follows the LIFO rule \u2014 Last In, ' +
        'First Out: the element you push most recently is the first one you pop. ' +
        'Think of a pile of plates or the undo/redo history of an editor, where the ' +
        'latest action is reversed first. Stacks also power the function call stack ' +
        '(the computer tracks active function calls) and help compilers match brackets. ' +
        'Both push and pop only touch the top element, so every operation runs in O(1) constant time.';
    }

    function renderPseudocode() {
      pseudoEl.textContent = [
        'STACK with MAX capacity = 100',
        'push(value):',
        '    if size == MAX: return OVERFLOW',
        '    data[size] = value',
        '    size = size + 1',
        '',
        'pop():',
        '    if size == 0: return UNDERFLOW',
        '    size = size - 1',
        '    return data[size]',
        '',
        'peek():',
        '    if size == 0: return UNDERFLOW',
        '    return data[size - 1]'
      ].join('\n');
    }

    /* -------------------------------------------------------------- wiring up */
    pushBtn.addEventListener('click', push);
    popBtn.addEventListener('click', pop);
    peekBtn.addEventListener('click', peek);
    clearBtn.addEventListener('click', clear);

    valueInput.addEventListener('keydown', function (event) {
      if (event.key === 'Enter') {
        event.preventDefault();
        push();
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

  DSA.register('stack', { init: init });
})();
