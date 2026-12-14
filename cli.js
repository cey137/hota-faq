'use strict';
const { readFileSync } = require('node:fs');
const { createDesk } = require('./index.js');
const [file, question, state, ...rest] = process.argv.slice(2);
if (!file || !question || rest.length) {
  console.error('Usage: node cli.js <faq.md> "<question>" [indexed|queued|stale|failed]');
  process.exitCode = 2;
} else {
  try {
    const review = createDesk(readFileSync(file, 'utf8'));
    console.log(JSON.stringify(review(question, state), null, 2));
  } catch {
    console.error('Check the file, Markdown fences and index state.');
    process.exitCode = 2;
  }
}
