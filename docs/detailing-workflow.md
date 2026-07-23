# BookedOut detailing response workflow

This is the first runnable backend slice for the detailing vertical. It processes
one inquiry through extraction, service-duration selection, calendar
availability, an automatic customer email, an owner SMS, and a pending lead
record.

## Current mode

The application uses local test adapters:

- `MockCalendarProvider` returns three realistic openings.
- `MockEmailProvider` records an accepted Gmail-style receipt.
- `MockSmsProvider` records an accepted Twilio-style receipt.
- `MemoryWorkflowStore` provides idempotency and a local result list.

The workflow itself depends only on provider interfaces. Replacing the test
adapters does not change the parsing, response, fallback, or orchestration logic.

## Customer Google connections

The workflow page includes separate **Connect Gmail** and **Connect Google
Calendar** controls. They use Google's OAuth 2.0 web-server flow:

- Gmail requests read-only inbox access plus permission to send replies.
- Calendar requests free/busy access only.
- Authorization requests use a signed, expiring state value and a matching
  HTTP-only nonce cookie.
- Connected-account tokens are encrypted before being stored in an HTTP-only
  local MVP cookie.
- Tokens are never returned by the connection-status endpoint or exposed to
  browser JavaScript.
- Disconnecting removes BookedOut's encrypted local connection.

Configure the values shown in `.env.example`, enable Gmail API and Google
Calendar API in Google Cloud, create a Web application OAuth client, and add the
exact redirect URI shown on the workflow page.

Encrypted cookie storage is suitable for the local, single-browser MVP. Before
background polling or a multi-customer launch, move refresh tokens into an
encrypted database record associated with an authenticated BookedOut business.

## HTTP surface

`POST /api/workflow/simulate`

```json
{
  "messageId": "gmail-message-001",
  "fromName": "Jordan Lee",
  "fromEmail": "jordan@example.com",
  "subject": "Full detail availability",
  "body": "I need a full detail for my 2021 BMW X3 next week.",
  "receivedAt": "2026-07-23T14:00:00-04:00",
  "simulateCalendarFailure": false
}
```

`GET /api/workflow/simulate` returns the locally processed lead results.

## Guarantees in the core

- A Gmail `messageId` is claimed before any send and deduplicated afterward.
- Customer email uses a provider-level idempotency key.
- Missing vehicle or service details produce one concise follow-up question.
- Calendar failure does not block the customer response.
- Paint correction and ceramic coating use manual schedule review because their
  duration depends on an estimate.
- Owner SMS failure does not undo a successful customer email.
- Every decision is included in the processing timeline.

## Production adapter sequence

1. Replace the memory store and encrypted connection cookies with Postgres and
   a transactional outbox.
2. Replace the calendar test adapter with Google Calendar free/busy using the
   connected business token.
3. Replace the email test adapter with Gmail send using the connected mailbox.
4. Replace the SMS adapter with Twilio.
5. Add a Gmail history poller or push subscription that posts the normalized
   email payload into the workflow.

Secrets and OAuth tokens belong in hosted environment configuration and must
never be committed.
