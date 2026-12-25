
  # Redesign Bhagavad Gita Reader

  This is a code bundle for Redesign Bhagavad Gita Reader. The original project is available at https://www.figma.com/design/AiJm0PJSTQhn3P66hIjB9B/Redesign-Bhagavad-Gita-Reader.

  ## Running the code

  Run `npm i` to install the dependencies.

  Run `npm run dev` to start the development server.
  

  ## Practice features

  - `/krishna-sandesh`: a deck of 52 cards, each with a message from Krishna. Cards live in `src/data/cards.json`.
  - `/ask-krishna` and the button on every page: a demo that matches a question to verses in the browser. No AI model is connected. To connect one, replace the marked block in `src/services/askKrishnaService.ts` with a call to a server route and keep `checkCare()` in front of it.
  - `/my-journey`, today's practice, reading progress and chapter questions: progress is kept in the browser by `src/services/progressService.ts`.
  - The Hindi and English text of cards, answers, questions and `public/data/verses.*.json` is a draft and needs a scholar's review.
  - Check the content with `node tests/gita-content.mjs` (Node 22 or newer).
