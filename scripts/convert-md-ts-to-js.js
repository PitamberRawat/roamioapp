/* eslint-disable no-console */
const fs = require('fs');
const path = require('path');

const projectRoot = path.resolve(__dirname, '..');
const targets = [
  'HOW_IT_WORKS.MD',
  'ROAMIO_PROGRESS.md',
  'roamio_FINAL_COMPLETE.md',
  'ROAMIO_FINAL_COMPLETE_v3.md',
].map(p => path.join(projectRoot, p));

function convertMd(s) {
  return (
    s
      // Code fences
      .replace(/```typescript/g, '```js')
      .replace(/```ts\b/g, '```js')
      .replace(/```tsx\b/g, '```jsx')
      // File path mentions
      .replace(/\.tsx\b/g, '.jsx')
      .replace(/\.ts\b/g, '.js')
      // Language mentions (best-effort)
      .replace(/\bTypeScript\b/g, 'JavaScript')
      .replace(/\btypescript\b/g, 'javascript')
  );
}

for (const file of targets) {
  if (!fs.existsSync(file)) continue;
  const before = fs.readFileSync(file, 'utf8');
  const after = convertMd(before);
  if (after !== before) {
    fs.writeFileSync(file, after, 'utf8');
    console.log(`Updated ${path.basename(file)}`);
  } else {
    console.log(`No changes ${path.basename(file)}`);
  }
}

