/* eslint-disable no-console */
const fs = require('fs');
const path = require('path');
const { transform } = require('sucrase');

const projectRoot = path.resolve(__dirname, '..');
const srcRoot = path.join(projectRoot, 'src');

function walk(dir, cb) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full, cb);
    else cb(full);
  }
}

function convertFile(filePath) {
  if (!filePath.endsWith('.ts') && !filePath.endsWith('.tsx')) return;
  if (filePath.endsWith('.d.ts')) return;

  const isTsx = filePath.endsWith('.tsx');
  const code = fs.readFileSync(filePath, 'utf8');

  const out = transform(code, {
    transforms: isTsx ? ['typescript', 'jsx'] : ['typescript'],
    keepUnusedImports: true,
  }).code;

  const outPath = filePath.replace(/\.tsx?$/, isTsx ? '.jsx' : '.js');
  fs.writeFileSync(outPath, out, 'utf8');

  fs.unlinkSync(filePath);
  console.log(`Converted ${path.relative(projectRoot, filePath)} -> ${path.relative(projectRoot, outPath)}`);
}

if (!fs.existsSync(srcRoot)) {
  console.error('No src/ folder found at', srcRoot);
  process.exit(1);
}

walk(srcRoot, convertFile);
console.log('Done.');

