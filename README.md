# HotA FAQ

Find a possible reply in a local Markdown handbook and see the source line before using it. HotA FAQ returns a draft for a person to check or withholds the answer. It makes no network calls and never sends messages. All six example entries are fictional.

[中文说明](README.zh-CN.md) · [Sample handbook](examples/desk.md) · [Test cases](test/desk.test.js)

## Try it with Node.js 22

No install step or account is needed. Run from the extracted folder.

~~~sh
node cli.js examples/desk.md "track parcel"
node cli.js examples/desk.md "track parcel" stale
node --test
~~~

The first query returns a draft with the heading “Track my parcel” at line 3. The second returns only a hold decision and the reason “stale”. Both decisions exit successfully. Invalid arguments, an unreadable file or an unclosed fence produce exit code 2.

## Use the library

~~~js
const { createDesk } = require('./index.js');
const review = createDesk('## Opening hours\nMonday to Friday, 9 to 5.');
console.log(review('opening hours'));
~~~

Each level 2 or 3 heading starts a question. Its body runs to the next level 1–3 heading. A level 1 heading or a heading named FAQ separates sections. Empty answers are skipped. Fenced examples remain literal. Use a small, trusted, public-safe handbook. Answers are returned verbatim. Treat output as text, and keep sensitive queries out of shell history.

## When a draft appears

The caller supplies one state for the whole document. It defaults to indexed. Queued, stale and failed documents are held. This tool cannot check freshness by itself.

Latin text uses accent-insensitive words. Chinese text uses adjacent character pairs. Each distinct query term earns 3 points for a title match or 1 for an answer-only match. A normalized exact title earns 5 extra points. A draft needs a title hit, at least 4 points and a lead of at least 2 over the runner-up. Empty, weak, ambiguous or unresolved double-brace template results yield no answer. The score is a heuristic. It does not measure probability, detect negation or translate between languages. Always check the source before replying.

## License and contributions

Released under the [MIT License](LICENSE). See [Contributing](CONTRIBUTING.md) for instructions on reporting an incorrect match with synthetic data.
