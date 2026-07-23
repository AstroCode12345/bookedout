import { detailingDemoConfig } from "@/lib/detailing-workflow/config";
import {
  MemoryWorkflowStore,
  MockCalendarProvider,
  MockEmailProvider,
  MockSmsProvider,
} from "@/lib/detailing-workflow/mock-providers";
import type { InboundEmail } from "@/lib/detailing-workflow/types";
import { DetailingLeadWorkflow } from "@/lib/detailing-workflow/workflow";

const store = new MemoryWorkflowStore();
const workflow = new DetailingLeadWorkflow({
  config: detailingDemoConfig,
  calendar: new MockCalendarProvider(),
  email: new MockEmailProvider(),
  sms: new MockSmsProvider(),
  store,
});

type SimulationRequest = InboundEmail & {
  simulateCalendarFailure?: boolean;
};

export async function POST(request: Request): Promise<Response> {
  try {
    const payload = (await request.json()) as Partial<SimulationRequest>;
    const email: InboundEmail = {
      messageId: String(payload.messageId ?? ""),
      fromName:
        typeof payload.fromName === "string" ? payload.fromName : undefined,
      fromEmail: String(payload.fromEmail ?? ""),
      subject: String(payload.subject ?? ""),
      body: String(payload.body ?? ""),
      receivedAt: String(payload.receivedAt ?? ""),
    };

    const result = await workflow.process(email, {
      simulateCalendarFailure: payload.simulateCalendarFailure === true,
    });

    return Response.json(result, {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
        "X-BookedOut-Mode": "test-adapters",
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Workflow processing failed";
    const status = message.includes("already being processed") ? 409 : 400;
    return Response.json(
      { error: message },
      { status, headers: { "Cache-Control": "no-store" } },
    );
  }
}

export async function GET(): Promise<Response> {
  return Response.json(
    { leads: await store.list(), mode: "test-adapters" },
    { headers: { "Cache-Control": "no-store" } },
  );
}
