'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { spawnSync } = require('node:child_process');
const { parseFaq, createDesk } = require('../index.js');
const file = join(__dirname, '..', 'examples', 'desk.md');
const review = createDesk(readFileSync(file, 'utf8'));

for (const [question, title, line] of [
  ['How do I track my parcel?', 'Track my parcel', 3],
  ['How do I change my delivery address?', 'Change my delivery address', 7],
  ['reset password', 'Reset my password', 11],
  ['如何查询快递进度', '查询快递进度', 15],
  ['怎么修改收货地址？', '修改收货地址', 19],
  ['TELECHARGER facture', 'Télécharger une facture', 23]
]) {
  test(question, () => {
    const draft = review(question);
    assert.equal(draft.decision, 'review');
    assert.equal(draft.title, title);
    assert.equal(draft.line, line);
    assert.ok(draft.answer.length > 0);
  });
}
for (const state of ['queued', 'stale', 'failed']) {
  test('no draft when ' + state, () => {
    assert.deepEqual(review('track parcel', state), { decision: 'hold', reason: state });
  });
}
test('invalid state fails', () => assert.throws(() => review('track parcel', 'unknown'), /Invalid/));
test('equal title evidence is ambiguous', () => {
  const ask = createDesk('## Track parcel online\nFirst\n## Track parcel offline\nSecond');
  assert.deepEqual(ask('track parcel'), { decision: 'hold', reason: 'ambiguous' });
});
test('single-point lead is ambiguous too', () => {
  const ask = createDesk('## Track parcel online\nblue\n## Track parcel offline\norange');
  assert.equal(ask('track parcel blue').reason, 'ambiguous');
});
test('unresolved placeholders are withheld', () => {
  assert.equal(createDesk('## New account\nHi {{name}}')('new account').reason, 'template');
});
test('insufficient evidence never returns a draft', () => {
  for (const query of ['', 'please', 'address address address', 'exchange', 'open orders choose tracking scan']) {
    assert.deepEqual(review(query), { decision: 'hold', reason: 'weak' });
  }
});
test('empty headings and prose are skipped', () => {
  assert.equal(createDesk('# Intro\ntext\n## FAQ\nintro\n### empty')('empty').reason, 'empty');
});
test('CRLF, BOM, fenced headings and section boundaries', () => {
  const text = '\uFEFF## A title\r\n~~~md\r\n## literal\r\n~~~\r\n# Index\r\nignore';
  assert.deepEqual(parseFaq(text), [{ title: 'A title', line: 1, answer: '~~~md\n## literal\n~~~' }]);
  assert.throws(() => parseFaq('## Title\n~~~'), /Unclosed/);
});
test('CLI JSON and exit codes', () => {
  const run = (...args) => spawnSync(process.execPath, [join(__dirname, '..', 'cli.js'), ...args], { encoding: 'utf8' });
  const result = run(file, '修改收货地址');
  assert.equal(result.status, 0);
  assert.equal(JSON.parse(result.stdout).answer, '发货前，在订单详情里选择「修改地址」。');
  assert.equal(run().status, 2);
  assert.equal(run(file, 'track parcel', 'invalid').status, 2);
});
