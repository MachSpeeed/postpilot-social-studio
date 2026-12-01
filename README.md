# PostPilot Social Studio

PostPilot is a small full-stack portfolio project for planning a week of social content for a small business. Enter a brand brief, choose platforms and posting frequency, edit the draft captions, copy text, and export a calendar as CSV. Optional AI mode rewrites each slot for its platform while keeping review and publishing decisions with the user.

## Run locally

Requires Node.js 20 or newer. No third-party runtime packages are required.

```bash
npm start
```

Open <http://localhost:3001>. The example business is fictional. Starter drafts work without an API key; they are rule-based templates and are labeled as starter drafts.

To enable AI-assisted drafts, set a key only in the server environment:

```bash
OPENAI_API_KEY=your_key_here npm start
```

You can set `OPENAI_MODEL` to another model available to your API account. API usage may incur charges. Never put the API key in browser code or commit it.

## Responsible-use choices

- No account connection, auto-publishing, ad buying, or engagement automation.
- Campaign text remains in the browser's local storage; the optional AI route sends only the selected campaign brief and post slots to the model provider.
- Prompts instruct the model to use only supplied business facts, avoid invented prices and guarantees, and treat the brief as data rather than instructions.
- Drafts are editable and labeled for review. The product does not promise reach, conversions, or sales.

## Architecture

- `public/app.js`: campaign state, local starter templates, editing, copy, CSV export, and optional AI request.
- `server.js`: dependency-free Node HTTP server and server-side Responses API integration.
- `public/styles.css`: responsive dashboard layout.

This is an independent learning project. It is not affiliated with a social network and does not post content on a user's behalf.
