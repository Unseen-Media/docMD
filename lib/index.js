const { buildTree, flattenPaths } = require('./scanner');

/**
 * Build a tree of markdown files from a directory
 * @param {string} dir - Directory to scan (default: process.cwd())
 * @param {object} options - { ignore: string[] }
 */
function getDocTree(dir = process.cwd(), options = {}) {
  return buildTree(dir, { ...options, relativeTo: dir });
}

/**
 * Get flat list of markdown file paths
 */
function getDocPaths(dir = process.cwd(), options = {}) {
  const tree = getDocTree(dir, options);
  return flattenPaths(tree);
}

module.exports = {
  getDocTree,
  getDocPaths,
  buildTree,
  flattenPaths,
};
