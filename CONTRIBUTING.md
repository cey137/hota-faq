# Contributing

Reproduce the behavior with a small invented handbook and a synthetic question. Include the expected decision and source line. Keep customer conversations, screenshots, internal paths and production configuration out of examples.

Run `npm run lint` and `node --test` using Node 22. Changes to ranking should include both a match and a case where the tool should withhold a draft. Document scoring changes in both guides. A hold must never include an answer.

Open an issue with the example or submit a pull request with a regression test.
