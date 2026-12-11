/* =============================================================================
   DSA Visualizer - linkedlist.js
   Singly linked list visualizer: insert at beginning / end, delete, search and
   clear, rendered as SVG nodes and pointer arrows with step-by-step animation.

   Author : Nitesh Yadav (Roll No. 11232688)
   Project: B.Tech Industrial Training Project - Hitbullseye
   ========================================================================== */
(function () {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var STORE_KEY = 'dsa:linkedlist';

  // SVG geometry constants (viewBox base is 0 0 900 170).
  var VIEW_W = 900;
  var VIEW_H = 170;
  var X_START = 40;    // left edge of the first node box
  var X_END = 860;     // right edge of the last usable node box
  var BOX_H = 54;      // node box height
  var CENTER_Y = 98;   // vertical centre of the node row

  var refs = {};
  var list = [];       // [{ id, value }], head at index 0
  var nextId = 1;
  var isBusy = false;  // guards against overlapping animations

  /* ---------------------------------------------------------------------------
     SMALL SVG / ASYNC HELPERS
  --------------------------------------------------------------------------- */
  function svgEl(name) {
    return document.createElementNS(SVG_NS, name);
  }

  function sleep(ms) {
    return new Promise(function (resolve) { window.setTimeout(resolve, ms); });
  }

  function makeText(x, y, text, cls) {
    var el = svgEl('text');
    el.setAttribute('x', x);
    el.setAttribute('y', y);
    el.setAttribute('text-anchor', 'middle');
    el.setAttribute('dominant-baseline', 'middle');
    if (cls) { el.setAttribute('class', cls); }
    el.textContent = text;
    return el;
  }

  function setStatus(text) {
    if (refs.llStatus) { refs.llStatus.textContent = text; }
  }

  function setQueryOut(text) {
    if (refs.llQueryOut) { refs.llQueryOut.textContent = text; }
  }

  /* ---------------------------------------------------------------------------
     RENDERING
     render(states) redraws the whole list. states maps a node id to an array of
     state class names such as ['is-active'] or ['is-new'].
  --------------------------------------------------------------------------- */
  function render(states) {
    var svg = refs.llViz;
    if (!svg) { return; }
    states = states || {};

    while (svg.firstChild) { svg.removeChild(svg.firstChild); }

    if (refs.llSize) { refs.llSize.textContent = String(list.length); }

    if (list.length === 0) {
      svg.setAttribute('viewBox', '0 0 ' + VIEW_W + ' ' + VIEW_H);
      var empty = makeText(VIEW_W / 2, VIEW_H / 2, 'Linked list is empty. Insert a node to begin.', 'empty-note');
      empty.setAttribute('fill', 'currentColor');
      svg.appendChild(empty);
      return;
    }

    var count = list.length;
    var spacing = Math.min(120, (X_END - X_START) / Math.max(1, count));
    var boxWidth = Math.min(74, spacing - 14);
    var fontSize = Math.max(8, Math.min(16, Math.round(boxWidth * 0.24)));

    // Centre x of every node box.
    var centers = [];
    var i;
    for (i = 0; i < count; i++) {
      centers.push(X_START + i * spacing + boxWidth / 2);
    }

    // Grow the viewBox instead of clipping very long lists.
    var lastRight = centers[count - 1] + boxWidth / 2;
    var nullX = lastRight + 30;
    var neededWidth = Math.max(VIEW_W, nullX + 70);
    svg.setAttribute('viewBox', '0 0 ' + neededWidth + ' ' + VIEW_H);

    // 1. Links (with a small arrow head) drawn behind the node boxes.
    for (i = 0; i < count - 1; i++) {
      var x1 = centers[i] + boxWidth / 2;
      var x2 = centers[i + 1] - boxWidth / 2;

      var line = svgEl('line');
      line.setAttribute('class', 'll-link');
      line.setAttribute('x1', x1);
      line.setAttribute('y1', CENTER_Y);
      line.setAttribute('x2', x2 - 4);
      line.setAttribute('y2', CENTER_Y);
      line.setAttribute('stroke-width', '2');
      svg.appendChild(line);

      var arrow = svgEl('polygon');
      arrow.setAttribute('class', 'll-link');
      arrow.setAttribute('points',
        (x2 - 9) + ',' + (CENTER_Y - 5) + ' ' +
        x2 + ',' + CENTER_Y + ' ' +
        (x2 - 9) + ',' + (CENTER_Y + 5));
      svg.appendChild(arrow);
    }

    // 2. Node boxes with their centred value.
    list.forEach(function (node, index) {
      var g = svgEl('g');
      g.setAttribute('class', 'll-node');
      var stateClasses = states[node.id];
      if (stateClasses) {
        for (var s = 0; s < stateClasses.length; s++) {
          g.classList.add(stateClasses[s]);
        }
      }

      var rect = svgEl('rect');
      rect.setAttribute('class', 'll-node-box');
      rect.setAttribute('x', centers[index] - boxWidth / 2);
      rect.setAttribute('y', CENTER_Y - BOX_H / 2);
      rect.setAttribute('width', boxWidth);
      rect.setAttribute('height', BOX_H);
      rect.setAttribute('rx', 10);
      g.appendChild(rect);

      var value = makeText(centers[index], CENTER_Y, String(node.value), 'll-node-text');
      value.setAttribute('font-size', String(fontSize));
      g.appendChild(value);

      svg.appendChild(g);
    });

    // 3. NULL terminator after the last node.
    var nullText = makeText(nullX, CENTER_Y, 'NULL', 'll-null');
    nullText.setAttribute('font-size', String(Math.max(12, fontSize)));
    svg.appendChild(nullText);

    // 4. HEAD caption above the first node.
    var head = makeText(centers[0], CENTER_Y - BOX_H / 2 - 16, 'HEAD', 'll-label');
    head.setAttribute('font-size', '12');
    svg.appendChild(head);
  }

  /* ---------------------------------------------------------------------------
     PERSISTENCE
  --------------------------------------------------------------------------- */
  function save() {
    DSA.store.set(STORE_KEY, list.map(function (node) { return node.value; }));
  }

  function seedSample() {
    list = [];
    nextId = 1;
    [10, 20, 30].forEach(function (value) {
      list.push({ id: nextId, value: value });
      nextId += 1;
    });
  }

  function restore() {
    var saved = DSA.store.get(STORE_KEY, null);
    list = [];
    nextId = 1;
    if (saved && typeof saved.length === 'number' && saved.length > 0) {
      for (var i = 0; i < saved.length; i++) {
        var raw = saved[i];
        if (raw && typeof raw === 'object') { raw = raw.value; }
        if (typeof raw === 'number') {
          list.push({ id: nextId, value: raw });
          nextId += 1;
        }
      }
    }
    if (list.length === 0) { seedSample(); }
  }

  /* ---------------------------------------------------------------------------
     INPUT HELPERS
  --------------------------------------------------------------------------- */
  function readValue() {
    var input = refs.llValue;
    if (!input) { return { value: null, error: 'Value field not available.' }; }
    var result = DSA.utils.parseInt(input.value, { label: 'Value', min: -9999, max: 9999 });
    if (result.error) {
      input.classList.add('is-invalid');
      DSA.toast(result.error, 'error');
    } else {
      input.classList.remove('is-invalid');
    }
    return result;
  }

  function isBlocked() {
    if (isBusy) {
      DSA.toast('Please wait for the current animation to finish.', 'info');
      return true;
    }
    return false;
  }

  /* ---------------------------------------------------------------------------
     OPERATIONS
  --------------------------------------------------------------------------- */
  async function insertBeginning() {
    if (isBlocked()) { return; }
    var result = readValue();
    if (result.error) { return; }

    isBusy = true;
    try {
      var node = { id: nextId, value: result.value };
      nextId += 1;
      list.unshift(node);

      var states = {};
      states[node.id] = ['is-new'];
      render(states);
      setStatus('Inserted ' + result.value + ' at the beginning in O(1) - the new node now points to the old head.');
      save();
      await sleep(300);
      render({});
    } finally {
      isBusy = false;
    }
  }

  async function insertEnd() {
    if (isBlocked()) { return; }
    var result = readValue();
    if (result.error) { return; }

    isBusy = true;
    try {
      var visited = list.length;

      // Walk node by node to visualise the O(n) traversal to the last node.
      for (var i = 0; i < list.length; i++) {
        var states = {};
        states[list[i].id] = ['is-active'];
        render(states);
        setStatus('Traversing node ' + (i + 1) + ' of ' + list.length + ' to reach the last node...');
        await sleep(180);
      }

      var node = { id: nextId, value: result.value };
      nextId += 1;
      list.push(node);

      var newStates = {};
      newStates[node.id] = ['is-new'];
      render(newStates);
      setStatus('Inserted ' + result.value + ' at the end after visiting ' + visited + ' node(s) - an O(n) traversal.');
      save();
      await sleep(300);
      render({});
    } finally {
      isBusy = false;
    }
  }

  async function deleteNode() {
    if (isBlocked()) { return; }
    if (list.length === 0) {
      DSA.toast('The list is empty - nothing to delete.', 'error');
      setStatus('Delete failed: the list is empty.');
      return;
    }

    var result = readValue();
    if (result.error) { return; }
    var target = result.value;

    isBusy = true;
    try {
      for (var i = 0; i < list.length; i++) {
        var states = {};
        states[list[i].id] = ['is-active'];
        render(states);
        setStatus('Comparing node ' + (i + 1) + ': value ' + list[i].value + ' vs target ' + target + '...');
        await sleep(240);

        if (list[i].value === target) {
          var foundStates = {};
          foundStates[list[i].id] = ['is-found'];
          render(foundStates);
          setStatus('Match found at position ' + (i + 1) + '. Relinking pointers...');
          await sleep(300);

          var removedValue = list[i].value;
          var wasHead = (i === 0);
          list.splice(i, 1);
          render({});
          save();

          if (wasHead) {
            setStatus('Deleted ' + removedValue + ' from the head in O(1) - the head now points to the next node.');
          } else {
            setStatus('Deleted ' + removedValue + ' by relinking the previous node\'s next pointer to the target\'s next.');
          }
          return;
        }
      }

      // Value was not present.
      render({});
      setStatus('Delete failed: value ' + target + ' was not found after ' + list.length + ' comparison(s).');
      DSA.toast('Value ' + target + ' not found in the list', 'warn');
    } finally {
      isBusy = false;
    }
  }

  async function searchNode() {
    if (isBlocked()) { return; }
    if (list.length === 0) {
      DSA.toast('The list is empty - nothing to search.', 'error');
      setStatus('Search failed: the list is empty.');
      return;
    }

    var result = readValue();
    if (result.error) { return; }
    var target = result.value;

    isBusy = true;
    try {
      var comparisons = 0;
      for (var i = 0; i < list.length; i++) {
        comparisons += 1;
        var states = {};
        states[list[i].id] = ['is-active'];
        render(states);
        setStatus('Comparison ' + comparisons + ': node ' + list[i].value + ' vs target ' + target + '...');
        await sleep(240);

        if (list[i].value === target) {
          var foundStates = {};
          foundStates[list[i].id] = ['is-found'];
          render(foundStates);
          var message = 'Found ' + target + ' at position ' + (i + 1) + ' (0-based index ' + i + ') after ' + comparisons + ' comparison(s).';
          setStatus(message);
          setQueryOut(message);
          await sleep(350);
          render({});
          return;
        }
      }

      // Not found: briefly highlight everything, then report the failure.
      var allStates = {};
      list.forEach(function (node) { allStates[node.id] = ['is-active']; });
      render(allStates);
      await sleep(280);
      render({});

      var notFound = 'Value ' + target + ' was not found after ' + comparisons + ' comparison(s).';
      setStatus(notFound);
      setQueryOut(notFound);
    } finally {
      isBusy = false;
    }
  }

  function clearList() {
    if (isBlocked()) { return; }
    list = [];
    render({});
    setStatus('List cleared. Size is 0.');
    setQueryOut('Search result: -');
    DSA.toast('Linked list cleared.', 'success');
    save();
  }

  /* ---------------------------------------------------------------------------
     STATIC LEARNING CONTENT
  --------------------------------------------------------------------------- */
  var DESCRIPTION =
    'Each element of a linked list lives in a node that stores a value and a pointer (next) to the ' +
    'following node; the head is the first node and the last node points to NULL. Inserting at the ' +
    'beginning is O(1) because the new node simply points to the current head, but reaching the end or ' +
    'any given node needs an O(n) traversal. Searching or deleting a value also walks node by node (O(n)) ' +
    'since there is no random access by index. Compared with arrays, linked lists insert and delete ' +
    'cheaply without shifting elements, but they cannot jump directly to the k-th element.';

  var PSEUDOCODE = [
    'insertAtBeginning(v): node.next = head; head = node            // O(1)',
    'insertAtEnd(v):',
    '    if head == null: head = node; return                       // O(1)',
    '    current = head',
    '    while current.next != null: current = current.next         // O(n)',
    '    current.next = node',
    'delete(v):',
    '    if head != null and head.value == v: head = head.next; return',
    '    prev = head',
    '    while prev != null and prev.next != null:',
    '        if prev.next.value == v: prev.next = prev.next.next; return',
    '        prev = prev.next',
    'search(v): current = head; index = 0',
    '    while current != null:',
    '        if current.value == v: return index                    // found',
    '        current = current.next; index++',
    '    return -1                                                  // not found',
    'display(): traverse from head to NULL, printing each value'
  ].join('\n');

  /* ---------------------------------------------------------------------------
     INITIALISATION
  --------------------------------------------------------------------------- */
  function init() {
    refs.llViz = document.getElementById('llViz');
    refs.llValue = document.getElementById('llValue');
    refs.llStatus = document.getElementById('llStatus');
    refs.llSize = document.getElementById('llSize');
    refs.llQueryOut = document.getElementById('llQueryOut');
    refs.llDescription = document.getElementById('llDescription');
    refs.llPseudocode = document.getElementById('llPseudocode');

    var headBtn = document.getElementById('llInsertHeadBtn');
    if (headBtn) { headBtn.addEventListener('click', insertBeginning); }
    var tailBtn = document.getElementById('llInsertTailBtn');
    if (tailBtn) { tailBtn.addEventListener('click', insertEnd); }
    var deleteBtn = document.getElementById('llDeleteBtn');
    if (deleteBtn) { deleteBtn.addEventListener('click', deleteNode); }
    var searchBtn = document.getElementById('llSearchBtn');
    if (searchBtn) { searchBtn.addEventListener('click', searchNode); }
    var clearBtn = document.getElementById('llClearBtn');
    if (clearBtn) { clearBtn.addEventListener('click', clearList); }

    if (refs.llValue) {
      refs.llValue.addEventListener('keydown', function (event) {
        if (event.key === 'Enter') {
          event.preventDefault();
          insertEnd();
        }
      });
    }

    if (refs.llDescription) { refs.llDescription.textContent = DESCRIPTION; }
    if (refs.llPseudocode) { refs.llPseudocode.textContent = PSEUDOCODE; }

    restore();
    render({});
    setStatus('Status: ready. ' + list.length + ' node(s) loaded.');
    setQueryOut('Search result: -');
  }

  DSA.register('linkedlist', { init: init });
})();
