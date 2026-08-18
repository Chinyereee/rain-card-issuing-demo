# Create a user application and issue a card

This guide walks through the first step of card issuance: submitting a user
application and, in sandbox, receiving an issued card back in the same call.

**A note on this copy:** this guide is a writing sample, not official Rain
documentation. It's built to match the tone and structure of Rain's real
docs, using the field names and sandbox behavior described in Rain's public
Crossmint integration guide. Rain's own docs are access-gated, so treat this
as a demonstration of how I'd write this page, not a replacement for it.

## What this endpoint does

`POST /issuing/applications/user` takes a user's identity and wallet
information and returns either an approved application with a card attached,
or a pending application awaiting review. It's the entry point for the whole
issuance flow: nothing downstream (funding, spend controls, transactions)
exists until a user has an approved application.

## Request

```http
POST /v1/issuing/applications/user
Api-Key: <your-api-key>
Content-Type: application/json
```

```json
{
  "firstName": "Ada",
  "lastName": "Lovelace",
  "email": "ada@example.com",
  "walletAddress": "0x1a2b3c4d5e6f7890abcdef1234567890abcdef12"
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| `firstName` | string | yes | User's legal first name. |
| `lastName` | string | yes | User's legal last name. See the sandbox note below. |
| `email` | string | yes | Used for account correspondence. Must be a valid address. |
| `walletAddress` | string | yes | A 20-byte hex address (`0x...`) the card will draw from. |

Production integrations send additional KYC fields (date of birth, national
ID, address). They're omitted here to keep the demo focused on the shape of
the flow, not the full compliance payload.

## The sandbox KYC shortcut

This is the detail most worth calling out, because it's easy to miss and
easy to misread as a bug: **in sandbox mode, setting `lastName` to
`"approved"` skips KYC review entirely** and returns an issued card in the
same response. Any other value returns a `pending_review` status with no
card attached, simulating the real-world review window.

This matters for two reasons:

- It's the fastest way to see the full flow (application → approval → card)
  without waiting on a review queue that doesn't exist in sandbox anyway.
- It's also the first thing that will confuse a new integrator who doesn't
  know it's there, so it deserves a callout, not a footnote.

## Response

**Approved (KYC skipped):**

```json
{
  "applicationId": "app_9f2k1lq0",
  "status": "approved",
  "user": { "...": "..." },
  "card": {
    "id": "card_7h3n2wpe",
    "brand": "Visa",
    "last4": "4242",
    "fundingModel": "stablecoin_balance",
    "expiryMonth": 12,
    "expiryYear": 2029
  },
  "message": "KYC skipped in sandbox mode. Card issued."
}
```

**Pending review:**

```json
{
  "applicationId": "app_2m9x7bd4",
  "status": "pending_review",
  "user": { "...": "..." },
  "card": null,
  "message": "Application submitted. In sandbox, set lastName to \"approved\" to skip KYC and issue a card immediately."
}
```

## Errors

| Status | Error | Cause |
|---|---|---|
| 422 | `missing_fields` | One or more required fields weren't sent. |
| 422 | `invalid_email` | `email` didn't pass basic format validation. |
| 422 | `invalid_wallet_address` | `walletAddress` isn't a valid 20-byte hex address. |
| 400 | `invalid_json` | Request body couldn't be parsed as JSON. |

## Before you go to production

- Swap the sandbox shortcut for real KYC field collection and review
  handling — `pending_review` will be a real, possibly long-lived state,
  not a placeholder.
- Handle the `pending_review` case in your UI as a first-class outcome, not
  an edge case. A meaningful share of real applications will land there.
- Confirm which entity (you or Rain) owns settlement and ledger logic for
  your program type before wiring up funding — this changes what the
  approved response should trigger downstream.
