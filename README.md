# Card issuing — sandbox demo

A small Next.js app built around one flow: sign up a user, issue a card,
see the exact request and response that made it happen. Built as a writing
and engineering sample.

## What this is (and isn't)

This is **not** connected to Rain's live API. Rain's sandbox requires
credentials provisioned through a partner onboarding process, so this app
runs against a **mocked endpoint I built myself**, shaped to match the
field names, the KYC sandbox shortcut, and the response structure described
in Rain's public Crossmint integration guide
(`docs.crossmint.com/wallets/guides/wallet-extensions/credit-cards`).

Everything technical is real: the form validates the same way a real
integration would, the mock endpoint returns realistic errors, and the
docs page (`docs/integration-guide.md`) is written the way I'd document
this endpoint for another developer. The only thing that's fake is the
server on the other end of the request.

## Why it's built this way

The pitch this demo supports: I can build the frontend for an integration
*and* write the docs that explain it, without a handoff between a writer
and an engineer losing accuracy along the way. This app is that pairing,
scoped small enough to actually finish and be honest about its limits.

## Run it locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. Submit the form with the last name
`"approved"` to see a card get issued, or any other last name to see the
`pending_review` path.

## Structure

```
app/
  page.tsx                                 — the form + live request/response console
  api/issuing/applications/user/route.ts   — the mocked endpoint
docs/
  integration-guide.md                     — the developer-facing write-up
```
