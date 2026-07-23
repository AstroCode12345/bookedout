import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

async function loadWorker() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  return worker;
}

function fetchWorker(worker, path, init) {
  return worker.fetch(
    new Request(`http://localhost${path}`, {
      headers: { accept: "text/html" },
      ...init,
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the BookedOut onboarding experience", async () => {
  const worker = await loadWorker();
  const response = await fetchWorker(worker, "/");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>BookedOut — Lead discovery MVP<\/title>/i);
  assert.match(html, /Frostline Heating &amp; Air/);
  assert.match(html, /Tell us about your business\./);
  assert.match(html, /One business for this MVP/);
  assert.match(html, /data-testid="onboarding-business"/);
  assert.match(html, /data-testid="onboarding-continue"/);
});

test("keeps the discovery-first MVP flows wired for click-through demos", async () => {
  const source = await readFile(
    new URL("../app/ServiceFlowMvpApp.tsx", import.meta.url),
    "utf8",
  );

  for (const testId of [
    "onboarding-business",
    "onboarding-services",
    "onboarding-territory",
    "onboarding-signals",
    "onboarding-review",
    "finish-onboarding",
    "scan-public-web",
    "opportunity-detail",
    "mark-contacted",
    "submit-request",
    "request-success",
    "reset-demo",
  ]) {
    assert.match(source, new RegExp(`data-testid=[{\"]+${testId}`));
  }

  assert.doesNotMatch(source, /OPENAI_API_KEY|sk-[A-Za-z0-9]/);
});

test("server-renders the detailing workflow lab", async () => {
  const worker = await loadWorker();
  const response = await fetchWorker(worker, "/workflow");
  assert.equal(response.status, 200);

  const html = await response.text();
  assert.match(html, /<title>BookedOut — Detailing workflow<\/title>/i);
  assert.match(html, /From inquiry to a useful reply in seconds\./);
  assert.match(html, /Run automatic workflow/);
  assert.match(html, /Test adapters/);
  assert.match(html, /Connect Gmail|Setup required/);
  assert.match(html, /Connect Google Calendar|Setup required/);
});

test("reports Google OAuth setup requirements without exposing secrets", async () => {
  const worker = await loadWorker();
  const statusResponse = await fetchWorker(
    worker,
    "/api/integrations/google/status",
  );
  assert.equal(statusResponse.status, 200);
  const status = await statusResponse.json();
  assert.equal(status.configured, false);
  assert.equal(status.gmail.connected, false);
  assert.equal(status.calendar.connected, false);
  assert.match(
    status.redirectUri,
    /\/api\/integrations\/google\/callback$/,
  );
  assert.doesNotMatch(JSON.stringify(status), /accessToken|refreshToken/);

  const startResponse = await fetchWorker(
    worker,
    "/api/integrations/google/start?service=gmail&returnTo=/workflow",
  );
  assert.equal(startResponse.status, 503);
  const setup = await startResponse.json();
  assert.deepEqual(setup.requiredEnvironmentVariables, [
    "GOOGLE_CLIENT_ID",
    "GOOGLE_CLIENT_SECRET",
    "GOOGLE_TOKEN_ENCRYPTION_KEY",
  ]);
});

test("processes, replies to, notifies, and deduplicates a detailing inquiry", async () => {
  const worker = await loadWorker();
  const payload = {
    messageId: "gmail-message-001",
    fromName: "Jordan Lee",
    fromEmail: "jordan@example.com",
    subject: "Full detail availability",
    body: [
      "I need a full interior and exterior detail for my 2021 BMW X3.",
      "Do you have anything next week?",
      "Call me at (413) 555-0142.",
    ].join("\n"),
    receivedAt: "2026-07-23T14:00:00-04:00",
  };

  const first = await fetchWorker(worker, "/api/workflow/simulate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  assert.equal(first.status, 200);
  assert.equal(first.headers.get("x-bookedout-mode"), "test-adapters");

  const result = await first.json();
  assert.equal(result.duplicate, false);
  assert.equal(result.lead.status, "waiting_for_customer");
  assert.equal(result.lead.inquiry.service, "full_detail");
  assert.equal(result.lead.inquiry.vehicle, "2021 BMW X3");
  assert.equal(result.lead.inquiry.customerPhone, "(413) 555-0142");
  assert.equal(result.lead.slots.length, 3);
  assert.match(result.lead.response.body, /We’re busy right now/);
  assert.doesNotMatch(result.lead.response.body, /on the tools/i);
  assert.match(result.lead.ownerSms, /New detail request: Jordan Lee/);
  assert.equal(result.emailReceipt.provider, "gmail-test");
  assert.equal(result.smsReceipt.provider, "twilio-test");
  assert.ok(result.processingMs < 120_000);

  const duplicate = await fetchWorker(worker, "/api/workflow/simulate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  assert.equal(duplicate.status, 200);
  assert.equal((await duplicate.json()).duplicate, true);
});

test("sends the approved fallback when calendar lookup fails", async () => {
  const worker = await loadWorker();
  const response = await fetchWorker(worker, "/api/workflow/simulate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      messageId: "gmail-message-calendar-fallback",
      fromName: "Maya Collins",
      fromEmail: "maya@example.com",
      subject: "Interior detail",
      body: "Vehicle: 2020 Toyota RAV4\nI need an interior detail next week.",
      receivedAt: "2026-07-23T15:00:00-04:00",
      simulateCalendarFailure: true,
    }),
  });
  assert.equal(response.status, 200);

  const result = await response.json();
  assert.equal(result.lead.calendarLookupFailed, true);
  assert.equal(result.lead.slots.length, 0);
  assert.match(
    result.lead.response.body,
    /I’ll check the schedule and get right back to you\./,
  );
  assert.equal(
    result.timeline.find((event) => event.key === "availability")?.state,
    "fallback",
  );
});

test("asks for missing vehicle details without inventing calendar slots", async () => {
  const worker = await loadWorker();
  const response = await fetchWorker(worker, "/api/workflow/simulate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      messageId: "gmail-message-needs-details",
      fromName: "Alex Morgan",
      fromEmail: "alex@example.com",
      subject: "Interior cleaning",
      body: "Could I get an interior detail sometime next week?",
      receivedAt: "2026-07-23T16:00:00-04:00",
    }),
  });
  assert.equal(response.status, 200);

  const result = await response.json();
  assert.equal(result.lead.status, "needs_details");
  assert.equal(result.lead.slots.length, 0);
  assert.match(result.lead.response.body, /year, make, and model/);
  assert.match(result.lead.ownerSms, /asked for the missing/);
});

test("routes estimate-based services to a manual schedule check", async () => {
  const worker = await loadWorker();
  const response = await fetchWorker(worker, "/api/workflow/simulate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      messageId: "gmail-message-manual-review",
      fromName: "Taylor Ross",
      fromEmail: "taylor@example.com",
      subject: "Ceramic coating",
      body: "Vehicle: 2023 Audi Q5\nI am interested in ceramic coating.",
      receivedAt: "2026-07-23T17:00:00-04:00",
    }),
  });
  assert.equal(response.status, 200);

  const result = await response.json();
  assert.equal(result.lead.inquiry.service, "ceramic_coating");
  assert.equal(result.lead.slots.length, 0);
  assert.match(result.lead.response.body, /check the schedule/);
  assert.match(result.lead.ownerSms, /manual check/);
});
