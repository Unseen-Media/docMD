const http = require('http');
const fs = require('fs');
const path = require('path');
const { buildTree } = require('./scanner');
const url = require('url');

const PUBLIC_DIR = path.join(__dirname, '..', 'public');

function createServer(rootDir, port = 3847) {
  const server = http.createServer((req, res) => {
    const parsed = url.parse(req.url, true);
    const pathname = parsed.pathname;

    if (pathname === '/api/tree') {
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Access-Control-Allow-Origin', '*');
      try {
        const tree = buildTree(rootDir, { relativeTo: rootDir });
        res.end(JSON.stringify(tree));
      } catch (err) {
        res.statusCode = 500;
        res.end(JSON.stringify({ error: err.message }));
      }
      return;
    }

    if (pathname === '/api/file') {
      const filePath = parsed.query.path;
      if (!filePath) {
        res.statusCode = 400;
        res.end(JSON.stringify({ error: 'Missing path parameter' }));
        return;
      }
      const resolved = path.resolve(rootDir, filePath);
      if (!resolved.startsWith(path.resolve(rootDir))) {
        res.statusCode = 403;
        res.end(JSON.stringify({ error: 'Access denied' }));
        return;
      }
      try {
        const content = fs.readFileSync(resolved, 'utf8');
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        res.end(content);
      } catch (err) {
        res.statusCode = 404;
        res.end(JSON.stringify({ error: err.message }));
      }
      return;
    }

    if (pathname === '/' || pathname === '/index.html') {
      const htmlPath = path.join(PUBLIC_DIR, 'index.html');
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.end(fs.readFileSync(htmlPath, 'utf8'));
      return;
    }

    res.statusCode = 404;
    res.end('Not found');
  });

  return new Promise((resolve) => {
    server.listen(port, () => resolve(server));
  });
}

module.exports = { createServer };
