/* eslint-disable no-console */
const fs = require('fs');
const path = require('path');
const babel = require('@babel/core');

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

function convert(filePath) {
  if (filePath.endsWith('.d.ts')) {
    fs.unlinkSync(filePath);
    return;
  }
  const isTs = filePath.endsWith('.ts');
  const isTsx = filePath.endsWith('.tsx');
  if (!isTs && !isTsx) return;

  const code = fs.readFileSync(filePath, 'utf8');

  // Strip TypeScript syntax but KEEP JSX (do not compile to React.createElement).
  const result = babel.transformSync(code, {
    filename: filePath,
    babelrc: false,
    configFile: false,
    presets: [
      [require.resolve('@babel/preset-typescript'), { isTSX: isTsx, allExtensions: true }],
    ],
    // Keep JSX as-is.
    plugins: [],
    generatorOpts: {
      retainLines: true,
      comments: true,
      compact: false,
    },
  });

  if (!result || typeof result.code !== 'string') {
    throw new Error(`Failed to transform ${filePath}`);
  }

  const outPath = filePath.replace(/\.tsx?$/, isTsx ? '.jsx' : '.js');
  fs.writeFileSync(outPath, result.code, 'utf8');
  fs.unlinkSync(filePath);
}

if (!fs.existsSync(srcRoot)) {
  console.error('No src/ folder found at', srcRoot);
  process.exit(1);
}

walk(srcRoot, convert);
console.log('Done.');

