const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const USER_ID = "swastikparida_31072005";
const EMAIL_ID = "sp2524@srmist.edu.in";
const COLLEGE_ROLL = "RA2311027010043";

const VALID_EDGE = /^[A-Z]->[A-Z]$/;

function parseInput(data) {
  const invalid_entries = [];
  const duplicate_edges = [];
  const seenEdges = new Set();
  const validEdges = [];

  for (let raw of data) {
    const entry = typeof raw === 'string' ? raw.trim() : String(raw).trim();

    if (!VALID_EDGE.test(entry) || entry[0] === entry[3]) {
      invalid_entries.push(raw);
      continue;
    }

    if (seenEdges.has(entry)) {
      if (!duplicate_edges.includes(entry)) {
        duplicate_edges.push(entry);
      }
    } else {
      seenEdges.add(entry);
      validEdges.push(entry);
    }
  }

  return { validEdges, invalid_entries, duplicate_edges };
}

function buildGroups(validEdges) {
  const parentOf = {};
  const childrenOf = {};
  const allNodes = new Set();

  for (const edge of validEdges) {
    const [parent, child] = edge.split('->');
    allNodes.add(parent);
    allNodes.add(child);

    if (!childrenOf[parent]) childrenOf[parent] = [];

    if (parentOf[child] === undefined) {
      parentOf[child] = parent;
      childrenOf[parent].push(child);
    }
  }

  const parent = {};
  const find = (x) => {
    if (parent[x] === undefined) parent[x] = x;
    if (parent[x] !== x) parent[x] = find(parent[x]);
    return parent[x];
  };
  const union = (a, b) => {
    parent[find(a)] = find(b);
  };

  for (const edge of validEdges) {
    const [p, c] = edge.split('->');
    union(p, c);
  }

  const groups = {};
  for (const node of allNodes) {
    const root = find(node);
    if (!groups[root]) groups[root] = new Set();
    groups[root].add(node);
  }

  return { groups: Object.values(groups).map(s => [...s]), childrenOf, parentOf, allNodes };
}

function detectCycle(nodes, childrenOf) {
  const visited = new Set();
  const stack = new Set();

  const dfs = (node) => {
    visited.add(node);
    stack.add(node);
    for (const child of (childrenOf[node] || [])) {
      if (!nodes.includes(child)) continue;
      if (!visited.has(child)) {
        if (dfs(child)) return true;
      } else if (stack.has(child)) {
        return true;
      }
    }
    stack.delete(node);
    return false;
  };

  for (const node of nodes) {
    if (!visited.has(node)) {
      if (dfs(node)) return true;
    }
  }
  return false;
}

function buildTree(rootNode, childrenOf) {
  const build = (node) => {
    const children = childrenOf[node] || [];
    const obj = {};
    for (const child of children) {
      obj[child] = build(child);
    }
    return obj;
  };
  return { [rootNode]: build(rootNode) };
}

function calcDepth(node, childrenOf) {
  const children = childrenOf[node] || [];
  if (children.length === 0) return 1;
  return 1 + Math.max(...children.map(c => calcDepth(c, childrenOf)));
}

function processHierarchies(validEdges) {
  const { groups, childrenOf, parentOf } = buildGroups(validEdges);

  const hierarchies = [];

  for (const group of groups) {
    const groupSet = new Set(group);
    const roots = group.filter(n => !parentOf[n] || !groupSet.has(parentOf[n]));

    const hasCycle = detectCycle(group, childrenOf);

    if (roots.length === 0) {
      const cycleRoot = group.sort()[0];
      hierarchies.push({ root: cycleRoot, tree: {}, has_cycle: true });
    } else {
      for (const root of roots.sort()) {
        if (hasCycle) {
          hierarchies.push({ root, tree: {}, has_cycle: true });
        } else {
          const tree = buildTree(root, childrenOf);
          const depth = calcDepth(root, childrenOf);
          hierarchies.push({ root, tree, depth });
        }
      }
    }
  }

  hierarchies.sort((a, b) => {
    if (a.has_cycle && !b.has_cycle) return 1;
    if (!a.has_cycle && b.has_cycle) return -1;
    return a.root.localeCompare(b.root);
  });

  return hierarchies;
}

function buildSummary(hierarchies) {
  const trees = hierarchies.filter(h => !h.has_cycle);
  const cycles = hierarchies.filter(h => h.has_cycle);

  let largest_tree_root = "";
  let maxDepth = -1;

  for (const t of trees) {
    if (t.depth > maxDepth || (t.depth === maxDepth && t.root < largest_tree_root)) {
      maxDepth = t.depth;
      largest_tree_root = t.root;
    }
  }

  return {
    total_trees: trees.length,
    total_cycles: cycles.length,
    largest_tree_root
  };
}

app.post('/bfhl', (req, res) => {
  try {
    const { data } = req.body;

    if (!Array.isArray(data)) {
      return res.status(400).json({ error: '"data" must be an array' });
    }

    const { validEdges, invalid_entries, duplicate_edges } = parseInput(data);
    const hierarchies = processHierarchies(validEdges);
    const summary = buildSummary(hierarchies);

    return res.json({
      user_id: USER_ID,
      email_id: EMAIL_ID,
      college_roll_number: COLLEGE_ROLL,
      hierarchies,
      invalid_entries,
      duplicate_edges,
      summary
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/', (_, res) => res.send('SRM BFHL API is running. POST /bfhl'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
