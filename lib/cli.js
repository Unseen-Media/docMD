#!/usr/bin/env node

const path = require('path');
const { createServer } = require('./server');

const args = process.argv.slice(2);
const dirArg = args.find((a) => !a.startsWith('-'));
const portArg = args.includes('-p') ? args[args.indexOf('-p') + 1] : args.includes('--port') ? args[args.indexOf('--port') + 1] : null;

const rootDir = dirArg ? path.resolve(process.cwd(), dirArg) : process.cwd();
const port = portArg ? parseInt(portArg, 10) : 3847;

createServer(rootDir, port).then((server) => {
  const url = `http://localhost:${port}`;
  console.log('');
  console.log('  📄 docMD - Markdown Documentation Viewer');
  console.log('  ' + '─'.repeat(40));
  console.log(`  Root: ${rootDir}`);
  console.log(`  URL:  ${url}`);
  console.log('');
  console.log('  Open the URL in your browser to browse markdown files.');
  console.log('  Press Ctrl+C to stop.');
  console.log('');
});
