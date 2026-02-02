const fs = require('fs');
const path = require('path');

const DEFAULT_IGNORE = [
  'node_modules',
  '.git',
  'dist',
  'build',
  '.next',
  '__pycache__',
  '.cache',
  'coverage',
  '.vscode',
  '.idea',
];

/**
 * Recursively scan directory for markdown files and build a tree structure
 * @param {string} dir - Root directory to scan
 * @param {object} options - { ignore: string[], relativeTo: string }
 * @returns {object[]} Tree of nodes with { name, path, children?, isFile }
 */
function buildTree(dir, options = {}) {
  const ignore = options.ignore || DEFAULT_IGNORE;
  const relativeTo = options.relativeTo || dir;
  const baseDir = path.resolve(dir);

  if (!fs.existsSync(baseDir) || !fs.statSync(baseDir).isDirectory()) {
    return [];
  }

  function scan(currentDir) {
    const entries = fs.readdirSync(currentDir, { withFileTypes: true });
    const nodes = [];

    const dirs = entries.filter((e) => e.isDirectory()).sort();
    const files = entries.filter((e) => e.isFile()).sort();

    for (const entry of dirs) {
      if (ignore.includes(entry.name)) continue;
      const fullPath = path.join(currentDir, entry.name);
      const childNodes = scan(fullPath);
      if (childNodes.length > 0) {
        nodes.push({
          name: entry.name,
          path: path.relative(relativeTo, fullPath).replace(/\\/g, '/'),
          children: childNodes,
          isFile: false,
        });
      }
    }

    for (const entry of files) {
      if (!entry.name.toLowerCase().endsWith('.md')) continue;
      const fullPath = path.join(currentDir, entry.name);
      nodes.push({
        name: entry.name,
        path: path.relative(relativeTo, fullPath).replace(/\\/g, '/'),
        isFile: true,
      });
    }

    return nodes.sort((a, b) => {
      if (a.isFile && !b.isFile) return 1;
      if (!a.isFile && b.isFile) return -1;
      return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
    });
  }

  return scan(baseDir);
}

/**
 * Flatten tree to list of all markdown file paths
 */
function flattenPaths(tree, base = '') {
  const paths = [];
  for (const node of tree) {
    const p = base ? `${base}/${node.name}` : node.name;
    if (node.isFile) {
      paths.push(p);
    } else if (node.children) {
      paths.push(...flattenPaths(node.children, p));
    }
  }
  return paths;
}

module.exports = { buildTree, flattenPaths, DEFAULT_IGNORE };
