'use strict';

const skip = new Set('how do i the a an to can you my your is of for and what where are please with from this that je mon ma mes les des une est pour avec vous merci comment'.split(' '));

function normalize(text) {
  return text.normalize('NFKD').toLowerCase().replace(/\p{M}/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

function terms(text) {
  const words = normalize(text).match(/\p{Script=Han}+|[\p{Script=Latin}\d]+/gu) || [];
  const result = new Set();
  for (const word of words) {
    if (/\p{Script=Han}/u.test(word)) {
      const chars = Array.from(word);
      for (let i = 1; i < chars.length; i++) result.add(chars[i - 1] + chars[i]);
    } else if (word.length >= 2 && !skip.has(word)) result.add(word);
  }
  return result;
}

function parseFaq(markdown) {
  const entries = [];
  let section;
  let fence;
  function finish() {
    if (!section) return;
    const answer = section.lines.join('\n').trim();
    if (answer) entries.push({ title: section.title, line: section.line, answer });
  }
  for (const [offset, line] of markdown.replace(/^\uFEFF/, '').split(/\r?\n/).entries()) {
    const marker = /^\s*(\x60{3,}|~{3,})(.*)$/.exec(line);
    if (marker && !fence) fence = marker[1];
    else if (marker && marker[1].startsWith(fence) && !marker[2].trim()) fence = undefined;
    else if (!fence) {
      const heading = /^(#{1,3})[ \t]+(.+)$/.exec(line);
      if (heading) {
        finish();
        const title = heading[2].trim();
        section = heading[1].length > 1 && title && !/^faq$/i.test(title)
          ? { title, line: offset + 1, lines: [] } : undefined;
        continue;
      }
    }
    if (section) section.lines.push(line);
  }
  if (fence) throw new Error('Unclosed code fence');
  finish();
  return entries;
}

function createDesk(markdown) {
  const entries = parseFaq(markdown).map(entry => ({
    entry, title: terms(entry.title), body: terms(entry.answer), label: normalize(entry.title)
  }));
  const hold = reason => ({ decision: 'hold', reason });
  return function review(question, state = 'indexed') {
    if (!['indexed', 'queued', 'stale', 'failed'].includes(state)) throw new Error('Invalid index state');
    if (state !== 'indexed') return hold(state);
    if (!entries.length) return hold('empty');
    const query = terms(question);
    if (!query.size) return hold('weak');
    const exact = normalize(question);
    const ranked = entries.map(({ entry, title, body, label }) => {
      let score = 0;
      let titleHits = 0;
      for (const word of query) {
        if (title.has(word)) { titleHits++; score += 3; }
        else if (body.has(word)) score++;
      }
      if (exact === label) score += 5;
      return { entry, score, titleHits };
    }).sort((a, b) => b.score - a.score);
    const best = ranked[0];
    if (best.score < 4 || !best.titleHits) return hold('weak');
    if (ranked[1] && best.score - ranked[1].score < 2) return hold('ambiguous');
    if (/\{\{|\}\}/.test(best.entry.answer)) return hold('template');
    return { decision: 'review', score: best.score, ...best.entry };
  };
}

module.exports = { createDesk, parseFaq };
