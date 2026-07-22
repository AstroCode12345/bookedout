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

test("server-renders the BookedOut onboarding experience", async () => {
  const response = await render();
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
