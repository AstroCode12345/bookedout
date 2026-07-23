"use client";

import {
  ArrowLeft,
  CalendarDays,
  Check,
  ChevronRight,
  Clock3,
  Mail,
  MessageSquareText,
  Play,
  RefreshCw,
  Sparkles,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { FormEvent, useState } from "react";
import type { WorkflowResult } from "@/lib/detailing-workflow/types";
import styles from "./WorkflowDemo.module.css";

const sampleBody = `Hi,

I’m looking for a full interior and exterior detail for my 2021 BMW X3. The interior has some dog hair and the outside needs a proper clean. Do you have anything available next week?

You can reach me at (413) 555-0142.

Thanks,
Jordan`;

export function WorkflowDemo() {
  const [fromName, setFromName] = useState("Jordan Lee");
  const [fromEmail, setFromEmail] = useState("jordan@example.com");
  const [subject, setSubject] = useState("Full detail availability");
  const [body, setBody] = useState(sampleBody);
  const [calendarFailure, setCalendarFailure] = useState(false);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<WorkflowResult | null>(null);

  const runWorkflow = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setRunning(true);
    setError("");

    try {
      const response = await fetch("/api/workflow/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messageId: `demo-${Date.now()}`,
          fromName,
          fromEmail,
          subject,
          body,
          receivedAt: new Date().toISOString(),
          simulateCalendarFailure: calendarFailure,
        }),
      });
      const data = (await response.json()) as WorkflowResult | { error: string };
      if (!response.ok || "error" in data) {
        throw new Error("error" in data ? data.error : "Workflow failed");
      }
      setResult(data);
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "The workflow could not run",
      );
    } finally {
      setRunning(false);
    }
  };

  return (
    <main className={styles.page}>
      <header className={styles.topbar}>
        <Link href="/" className={styles.brand} aria-label="BookedOut home">
          <span className={styles.brandMark} aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <strong>BookedOut</strong>
        </Link>
        <span className={styles.mode}>
          <i /> Test adapters · no accounts connected
        </span>
        <Link href="/" className={styles.backLink}>
          <ArrowLeft size={15} /> Discovery prototype
        </Link>
      </header>

      <section className={styles.intro}>
        <div>
          <span className={styles.eyebrow}>DETAILING RESPONSE WORKFLOW</span>
          <h1>From inquiry to a useful reply in seconds.</h1>
          <p>
            Submit a realistic Gmail inquiry. BookedOut extracts the job,
            checks three openings, emails the customer, texts the owner, and
            records what happened.
          </p>
        </div>
        <ol className={styles.flow}>
          <li><Mail size={17} /><span><strong>Ingest</strong><small>Gmail inquiry</small></span></li>
          <li><Sparkles size={17} /><span><strong>Understand</strong><small>Vehicle + service</small></span></li>
          <li><CalendarDays size={17} /><span><strong>Check</strong><small>Three openings</small></span></li>
          <li><MessageSquareText size={17} /><span><strong>Respond</strong><small>Email + owner SMS</small></span></li>
        </ol>
      </section>

      <div className={styles.workspace}>
        <section className={styles.inputPane}>
          <div className={styles.sectionHeading}>
            <div>
              <span>01</span>
              <h2>Incoming inquiry</h2>
            </div>
            <small>SIMULATED GMAIL MESSAGE</small>
          </div>

          <form onSubmit={runWorkflow} className={styles.form}>
            <div className={styles.twoColumns}>
              <label>
                Customer name
                <input
                  value={fromName}
                  onChange={(event) => setFromName(event.target.value)}
                  required
                />
              </label>
              <label>
                Customer email
                <input
                  type="email"
                  value={fromEmail}
                  onChange={(event) => setFromEmail(event.target.value)}
                  required
                />
              </label>
            </div>
            <label>
              Subject
              <input
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                required
              />
            </label>
            <label>
              Email body
              <textarea
                value={body}
                onChange={(event) => setBody(event.target.value)}
                required
              />
            </label>
            <label className={styles.failureToggle}>
              <input
                type="checkbox"
                checked={calendarFailure}
                onChange={(event) => setCalendarFailure(event.target.checked)}
              />
              <span>
                Simulate a Google Calendar failure
                <small>Proves that the fallback email still sends.</small>
              </span>
            </label>
            <button
              className={styles.runButton}
              type="submit"
              disabled={running}
              data-testid="run-detailing-workflow"
            >
              {running ? <RefreshCw className={styles.spin} size={17} /> : <Play size={17} />}
              {running ? "Running workflow…" : "Run automatic workflow"}
              {!running ? <ChevronRight size={17} /> : null}
            </button>
            {error ? <p className={styles.error} role="alert">{error}</p> : null}
          </form>
        </section>

        <section className={styles.outputPane} aria-live="polite">
          <div className={styles.sectionHeading}>
            <div>
              <span>02</span>
              <h2>Workflow result</h2>
            </div>
            {result ? (
              <small className={styles.successLabel}>
                <Check size={13} /> COMPLETE IN {result.processingMs} MS
              </small>
            ) : (
              <small>WAITING FOR A TEST INQUIRY</small>
            )}
          </div>

          {result ? <WorkflowResultView result={result} /> : <EmptyResult />}
        </section>
      </div>
    </main>
  );
}

function EmptyResult() {
  return (
    <div className={styles.emptyResult}>
      <span><Play size={21} /></span>
      <h3>Ready to process</h3>
      <p>
        Run the sample inquiry to see every backend decision and the exact
        messages BookedOut would send.
      </p>
    </div>
  );
}

function WorkflowResultView({ result }: { result: WorkflowResult }) {
  const { lead } = result;

  return (
    <div className={styles.results} data-testid="workflow-result">
      <section className={styles.extracted}>
        <div className={styles.resultTitle}>
          <h3>Extracted job</h3>
          <span>{statusLabel(lead.status)}</span>
        </div>
        <dl>
          <div><dt><UserRound size={14} /> Customer</dt><dd>{lead.inquiry.customerName}</dd></div>
          <div><dt>Vehicle</dt><dd>{lead.inquiry.vehicle ?? "Needs follow-up"}</dd></div>
          <div><dt>Service</dt><dd>{lead.inquiry.serviceLabel ?? "Needs follow-up"}</dd></div>
          <div><dt><Clock3 size={14} /> Preferred</dt><dd>{lead.inquiry.preferredTiming ?? "Not specified"}</dd></div>
        </dl>
      </section>

      {lead.slots.length ? (
        <section className={styles.slots}>
          <h3>Google Calendar openings</h3>
          <div>
            {lead.slots.map((slot, index) => (
              <span key={slot.start}><i>{index + 1}</i>{slot.display}</span>
            ))}
          </div>
        </section>
      ) : null}

      <section className={styles.messagePreview}>
        <div className={styles.resultTitle}>
          <h3>Customer email</h3>
          <span><Check size={13} /> Sent automatically</span>
        </div>
        <header><strong>To</strong><span>{lead.response.to}</span></header>
        <header><strong>Subject</strong><span>{lead.response.subject}</span></header>
        <pre>{lead.response.body}</pre>
      </section>

      <section className={styles.ownerSms}>
        <div>
          <MessageSquareText size={17} />
          <span><strong>Owner SMS</strong><small>Accepted by Twilio test adapter</small></span>
        </div>
        <p>{lead.ownerSms}</p>
      </section>

      <section className={styles.timeline}>
        <h3>Processing timeline</h3>
        <ol>
          {result.timeline.map((event) => (
            <li key={event.key} className={styles[event.state]}>
              <i><Check size={12} /></i>
              <span><strong>{event.label}</strong><small>{event.detail}</small></span>
              <time>{event.elapsedMs} ms</time>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

function statusLabel(status: WorkflowResult["lead"]["status"]): string {
  if (status === "needs_details") return "Needs details";
  if (status === "waiting_for_customer") return "Waiting for customer";
  return status;
}
