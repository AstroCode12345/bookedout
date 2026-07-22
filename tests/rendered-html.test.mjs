import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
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

test("server-renders the ServiceFlow command center", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>ServiceFlow — Local service command center<\/title>/i);
  assert.match(html, /Frostline Heating &amp; Air/);
  assert.match(html, /Good morning, Alex/);
  assert.match(html, /Urgent no-heat request/);
  assert.match(html, /Today&#x27;s schedule/);
  assert.match(html, /data-testid="nav-leads"/);
  assert.match(html, /data-testid="nav-schedule"/);
});

test("keeps the core prototype flows wired for click-through demos", async () => {
  const source = await readFile(
    new URL("../app/ServiceFlowApp.tsx", import.meta.url),
    "utf8",
  );

  for (const testId of [
    "approve-response",
    "send-hold-slot",
    "confirm-opening",
    "opening-filled",
    "approve-campaign",
    "submit-booking",
    "booking-success",
  ]) {
    assert.match(source, new RegExp(`data-testid=[{\"]+${testId}`));
  }

  assert.doesNotMatch(source, /OPENAI_API_KEY|sk-[A-Za-z0-9]/);
});
