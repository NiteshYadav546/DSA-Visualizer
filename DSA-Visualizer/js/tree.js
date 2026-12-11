/* =============================================================================
   DSA Visualizer - tree.js
   Binary Search Tree visualizer: insert, search and inorder / preorder /
   postorder traversals. Nodes are laid out by their inorder rank and depth,
   then rendered as SVG circles connected by edges.

   Author : Nitesh Yadav (Roll No. 11232688)
   Project: B.Tech Industrial Training Project - Hitbullseye
   ========================================================================== */
(function () {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var STORE_KEY = 'dsa:tree';

  // SVG geometry constants (viewBox base is 0 0 900 420).
  var VIEW_W = 900;
  var BASE_H = 420;
  var PADDING = 50;
  var USABLE_W = 800;
  var LEVEL_GAP = 78;
  var TOP_Y = 50;

  var refs = {};
  var root = null;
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
    if (refs.treeStatus) { refs.treeStatus.textContent = text; }
  }

  /* ---------------------------------------------------------------------------
     TREE MODEL HELPERS
  --------------------------------------------------------------------------- */
  function countNodes(node) {
    if (!node) { return 0; }
    return 1 + countNodes(node.left) + countNodes(node.right);
  }

  /* Place every node in inorder order, recording { node, depth }
     so nodes read left-to-right in ascending value order. */
  function collectLayout(node, depth, out) {
    if (!node) { return out; }
    collectLayout(node.left, depth + 1, out);
    out.push({ node: node, depth: depth });
    collectLayout(node.right, depth + 1, out);
    return out;
  }

  /* Recursive insertion that ignores duplicates. Returns true when inserted. */
  function bstInsert(value) {
    var node = { value: value, left: null, right: null };
    if (!root) { root = node; return true; }

    var current = root;
    while (true) {
      if (value === current.value) { return false; }
      if (value < current.value) {
        if (!current.left) { current.left = node; return true; }
        current = current.left;
      } else {
        if (!current.right) { current.right = node; return true; }
        current = current.right;
      }
    }
  }

  function orderFor(kind) {
    var out = [];
    (function walk(node) {
      if (!node) { return; }
      if (kind === 'preorder') {
        out.push(node);
        walk(node.left);
        walk(node.right);
      } else if (kind === 'postorder') {
        walk(node.left);
        walk(node.right);
        out.push(node);
      } else {
        walk(node.left);
        out.push(node);
        walk(node.right);
      }
    })(root);
    return out;
  }

  /* ---------------------------------------------------------------------------
     RENDERING
     render(states) redraws the whole tree. states maps a node value to an array
     of state class names such as ['is-active'] or ['is-visited'].
  --------------------------------------------------------------------------- */
  function render(states) {
    var svg = refs.treeViz;
    if (!svg) { return; }
    states = states || {};

    while (svg.firstChild) { svg.removeChild(svg.firstChild); }

    var count = countNodes(root);
    if (refs.treeSize) { refs.treeSize.textContent = String(count); }

    if (!root) {
      svg.setAttribute('viewBox', '0 0 ' + VIEW_W + ' ' + BASE_H);
      if (refs.treeHeight) { refs.treeHeight.textContent = '0'; }
      var empty = makeText(VIEW_W / 2, BASE_H / 2, 'Tree is empty. Insert a node to begin.', 'empty-note');
      empty.setAttribute('fill', 'currentColor');
      svg.appendChild(empty);
      return;
    }

    var layout = collectLayout(root, 0, []);

    var maxDepth = 0;
    for (var d = 0; d < layout.length; d++) {
      if (layout[d].depth > maxDepth) { maxDepth = layout[d].depth; }
    }
    if (refs.treeHeight) { refs.treeHeight.textContent = String(maxDepth); }

    // Shrink nodes when the tree gets wide; grow the viewBox when it gets deep.
    var radius = count > 10 ? 16 : 22;
    var fontSize = radius >= 22 ? 15 : 12;
    var svgHeight = Math.max(BASE_H, 90 + maxDepth * LEVEL_GAP);
    svg.setAttribute('viewBox', '0 0 ' + VIEW_W + ' ' + svgHeight);

    // Assign positions from inorder rank (x) and depth (y).
    layout.forEach(function (entry, rank) {
      entry.x = PADDING + (rank + 1) * USABLE_W / (count + 1);
      entry.y = TOP_Y + entry.depth * LEVEL_GAP;
      entry.node._x = entry.x;
      entry.node._y = entry.y;
    });

    // 1. Edges first so they sit behind the node circles.
    layout.forEach(function (entry) {
      var node = entry.node;
      [node.left, node.right].forEach(function (child) {
        if (!child) { return; }
        var line = svgEl('line');
        line.setAttribute('class', 'tree-edge');
        line.setAttribute('x1', entry.x);
        line.setAttribute('y1', entry.y);
        line.setAttribute('x2', child._x);
        line.setAttribute('y2', child._y);
        svg.appendChild(line);
      });
    });

    // 2. Nodes on top.
    layout.forEach(function (entry) {
      var node = entry.node;
      var g = svgEl('g');
      g.setAttribute('class', 'tree-node');
      var stateClasses = states[node.value];
      if (stateClasses) {
        for (var s = 0; s < stateClasses.length; s++) {
          g.classList.add(stateClasses[s]);
        }
      }

      var circle = svgEl('circle');
      circle.setAttribute('class', 'tree-node-circle');
      circle.setAttribute('cx', entry.x);
      circle.setAttribute('cy', entry.y);
      circle.setAttribute('r', String(radius));
      g.appendChild(circle);

      var value = makeText(entry.x, entry.y, String(node.value), 'tree-node-text');
      value.setAttribute('font-size', String(fontSize));
      g.appendChild(value);

      svg.appendChild(g);
    });
  }

  /* ---------------------------------------------------------------------------
     PERSISTENCE (serialise the node structure)
  --------------------------------------------------------------------------- */
  function serialize(node) {
    if (!node) { return null; }
    return { v: node.value, l: serialize(node.left), r: serialize(node.right) };
  }

  function deserialize(data) {
    if (!data) { return null; }
    return { value: data.v, left: deserialize(data.l), right: deserialize(data.r) };
  }

  function save() {
    DSA.store.set(STORE_KEY, serialize(root));
  }

  function seedSample() {
    root = null;
    [50, 30, 70, 20, 40, 60, 80].forEach(function (value) { bstInsert(value); });
  }

  function restore() {
    var data = DSA.store.get(STORE_KEY, null);
    root = data ? deserialize(data) : null;
    if (!root) { seedSample(); }
  }

  /* ---------------------------------------------------------------------------
     INPUT HELPERS
  --------------------------------------------------------------------------- */
  function readValue() {
    var input = refs.treeValue;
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
  async function insertNode() {
    if (isBlocked()) { return; }
    var result = readValue();
    if (result.error) { return; }
    var value = result.value;

    isBusy = true;
    try {
      var current = root;
      var comparisons = 0;

      // Walk down from the root, narrating each comparison.
      while (current) {
        comparisons += 1;
        var states = {};
        states[current.value] = ['is-active'];
        render(states);

        if (value === current.value) {
          setStatus('Comparing ' + current.value + ' with ' + value + ' - match, duplicate value.');
        } else if (value < current.value) {
          setStatus(current.value + ' > ' + value + ' - go left.');
        } else {
          setStatus(current.value + ' < ' + value + ' - go right.');
        }
        await sleep(220);

        if (value === current.value) {
          render({});
          DSA.toast('Value ' + value + ' already exists in the tree', 'info');
          setStatus('Insert skipped: value ' + value + ' already exists in the tree.');
          return;
        }

        var next = value < current.value ? current.left : current.right;
        if (!next) {
          var node = { value: value, left: null, right: null };
          if (value < current.value) { current.left = node; } else { current.right = node; }

          var newStates = {};
          newStates[value] = ['is-new'];
          render(newStates);
          setStatus('Inserted ' + value + ' as a leaf after ' + comparisons + ' comparison(s).');
          save();
          await sleep(300);
          render({});
          return;
        }
        current = next;
      }

      // Empty tree: the new node becomes the root.
      root = { value: value, left: null, right: null };
      var rootStates = {};
      rootStates[value] = ['is-new'];
      render(rootStates);
      setStatus('Inserted ' + value + ' as the root of an empty tree.');
      save();
      await sleep(300);
      render({});
    } finally {
      isBusy = false;
    }
  }

  async function searchNode() {
    if (isBlocked()) { return; }
    var result = readValue();
    if (result.error) { return; }
    var value = result.value;

    isBusy = true;
    try {
      if (!root) {
        DSA.toast('The tree is empty - nothing to search.', 'error');
        setStatus('Search failed: the tree is empty.');
        return;
      }

      var current = root;
      var depth = 0;
      var comparisons = 0;

      while (current) {
        comparisons += 1;
        var states = {};
        states[current.value] = ['is-active'];
        render(states);

        if (value === current.value) {
          setStatus('Comparing ' + current.value + ' with ' + value + ' - match.');
        } else if (value < current.value) {
          setStatus(current.value + ' > ' + value + ' - go left.');
        } else {
          setStatus(current.value + ' < ' + value + ' - go right.');
        }
        await sleep(220);

        if (value === current.value) {
          var foundStates = {};
          foundStates[current.value] = ['is-found'];
          render(foundStates);
          setStatus('Found ' + value + ' at depth ' + depth + ' after ' + comparisons + ' comparison(s).');
          await sleep(400);
          render({});
          return;
        }

        current = value < current.value ? current.left : current.right;
        depth += 1;
      }

      render({});
      DSA.toast(value + ' is not in the tree', 'warn');
      setStatus(value + ' is not in the tree after ' + comparisons + ' comparison(s).');
    } finally {
      isBusy = false;
    }
  }

  async function playTraversal(kind) {
    if (isBlocked()) { return; }

    isBusy = true;
    try {
      if (!root) {
        DSA.toast('The tree is empty - nothing to traverse.', 'error');
        setStatus('Traversal skipped: the tree is empty.');
        return;
      }

      var nodes = orderFor(kind);
      var outEl = refs.treeTraversalOutput;
      if (outEl) { outEl.textContent = ''; }

      var visited = {};
      var collected = [];

      for (var i = 0; i < nodes.length; i++) {
        visited[nodes[i].value] = ['is-visited'];
        collected.push(nodes[i].value);
        render(visited);
        if (outEl) { outEl.textContent = collected.join(', '); }
        setStatus('Traversing: visiting ' + nodes[i].value + ' (' + (i + 1) + ' of ' + nodes.length + ').');
        await sleep(320);
      }

      var label = kind === 'inorder'
        ? 'Inorder (Left \u2192 Root \u2192 Right)'
        : (kind === 'preorder'
          ? 'Preorder (Root \u2192 Left \u2192 Right)'
          : 'Postorder (Left \u2192 Right \u2192 Root)');
      setStatus(label + ': ' + collected.join(', '));
    } finally {
      isBusy = false;
    }
  }

  function clearTree() {
    if (isBlocked()) { return; }
    root = null;
    render({});
    if (refs.treeTraversalOutput) { refs.treeTraversalOutput.textContent = '\u2013'; }
    setStatus('Tree cleared. Size is 0 and height is 0.');
    DSA.toast('Binary search tree cleared.', 'success');
    save();
  }

  /* ---------------------------------------------------------------------------
     STATIC LEARNING CONTENT
  --------------------------------------------------------------------------- */
  var DESCRIPTION =
    'A Binary Search Tree keeps every value in the left subtree smaller than the node and every value ' +
    'in the right subtree larger, so search, insert and delete take O(log n) time on average. That ' +
    'advantage holds only while the tree is balanced - inserting already sorted data creates a skewed ' +
    'chain that degrades the operations to O(n). Inorder traversal (Left \u2192 Root \u2192 Right) visits the ' +
    'values in ascending order, preorder (Root \u2192 Left \u2192 Right) is useful for copying a tree, and ' +
    'postorder (Left \u2192 Right \u2192 Root) is used to free nodes or evaluate expression trees. Duplicate ' +
    'values are not stored in this implementation.';

  var PSEUDOCODE = [
    'insert(root, value):',
    '    if root == null: return new Node(value)',
    '    if value < root.value: root.left = insert(root.left, value)      // go left',
    '    else if value > root.value: root.right = insert(root.right, value)  // go right',
    '    else: return root                                                // duplicate -> ignore',
    '    return root',
    '',
    'search(root, value):',
    '    while root != null:',
    '        if value == root.value: return true                          // found',
    '        root = value < root.value ? root.left : root.right',
    '    return false                                                     // not found',
    '',
    'inorder(node):    if node == null: return',
    '    inorder(node.left); visit(node); inorder(node.right)             // Left, Root, Right',
    '',
    'preorder(node):   if node == null: return',
    '    visit(node); preorder(node.left); preorder(node.right)           // Root, Left, Right',
    '',
    'postorder(node):  if node == null: return',
    '    postorder(node.left); postorder(node.right); visit(node)         // Left, Right, Root'
  ].join('\n');

  /* ---------------------------------------------------------------------------
     INITIALISATION
  --------------------------------------------------------------------------- */
  function init() {
    refs.treeViz = document.getElementById('treeViz');
    refs.treeValue = document.getElementById('treeValue');
    refs.treeStatus = document.getElementById('treeStatus');
    refs.treeSize = document.getElementById('treeSize');
    refs.treeHeight = document.getElementById('treeHeight');
    refs.treeTraversalOutput = document.getElementById('treeTraversalOutput');
    refs.treeDescription = document.getElementById('treeDescription');
    refs.treePseudocode = document.getElementById('treePseudocode');

    var insertBtn = document.getElementById('treeInsertBtn');
    if (insertBtn) { insertBtn.addEventListener('click', insertNode); }
    var searchBtn = document.getElementById('treeSearchBtn');
    if (searchBtn) { searchBtn.addEventListener('click', searchNode); }
    var inorderBtn = document.getElementById('treeInorderBtn');
    if (inorderBtn) { inorderBtn.addEventListener('click', function () { playTraversal('inorder'); }); }
    var preorderBtn = document.getElementById('treePreorderBtn');
    if (preorderBtn) { preorderBtn.addEventListener('click', function () { playTraversal('preorder'); }); }
    var postorderBtn = document.getElementById('treePostorderBtn');
    if (postorderBtn) { postorderBtn.addEventListener('click', function () { playTraversal('postorder'); }); }
    var clearBtn = document.getElementById('treeClearBtn');
    if (clearBtn) { clearBtn.addEventListener('click', clearTree); }

    if (refs.treeValue) {
      refs.treeValue.addEventListener('keydown', function (event) {
        if (event.key === 'Enter') {
          event.preventDefault();
          insertNode();
        }
      });
    }

    if (refs.treeDescription) { refs.treeDescription.textContent = DESCRIPTION; }
    if (refs.treePseudocode) { refs.treePseudocode.textContent = PSEUDOCODE; }

    restore();
    render({});
    setStatus('Status: ready. ' + countNodes(root) + ' node(s) loaded.');
  }

  DSA.register('tree', { init: init });
})();
