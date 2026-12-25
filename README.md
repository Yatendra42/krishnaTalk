
  # Redesign Bhagavad Gita Reader

  This is a code bundle for Redesign Bhagavad Gita Reader. The original project is available at https://www.figma.com/design/AiJm0PJSTQhn3P66hIjB9B/Redesign-Bhagavad-Gita-Reader.

  ## Running the code

  Run `npm i` to install the dependencies.

  Run `npm run dev` to start the development server.
  

  ## Practice features

  - `/krishna-sandesh`: a deck of 52 cards, each with a message from Krishna. The deck is `src/data/cards.json`; its words are in `src/data/content/<language>/cards.json`.
  - `/ask-krishna` and the button on every page: a demo that matches a question to verses in the browser. No AI model is connected. To connect one, replace the marked block in `src/services/askKrishnaService.ts` with a call to a server route and keep `checkCare()` in front of it.
  - `/my-journey`, today's practice, reading progress and chapter questions: progress is kept in the browser by `src/services/progressService.ts`.
  - Check the content with `node tests/gita-content.mjs` (Node 22 or newer).

  ## Languages

  The site reads in English, Hindi, Spanish, Russian and Bengali. For each language there is:

  - `public/data/gita/<language>.json`: chapter names, summaries, and for each verse the Sanskrit, transliteration, translation and explanation. `src/services/dataService.ts` picks the file. The earlier `en_gita.json` and `hi_gita.json` are still in `public/data` but no longer read.
  - `public/data/verses.<language>.json`: the translations alone, for the cards and Ask Krishna.
  - `src/data/content/<language>`: words of the cards, the chapter questions and the answers of Ask Krishna.
  - `src/locales/<language>/translation.json`: every other text on the site, and the help lines shown when someone may be in danger.

  All of this text is a draft. A Gita scholar should review the verses, and a fluent reader the Bengali, Spanish and Russian.
