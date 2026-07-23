"use client";

import {
  ArrowLeft,
  CalendarDays,
  Check,
  ChevronRight,
  CircleAlert,
  Clock3,
  Link2,
  Mail,
  MessageSquareText,
  Play,
  RefreshCw,
  Sparkles,
  Unplug,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import type { WorkflowResult } from "@/lib/detailing-workflow/types";
import styles from "./WorkflowDemo.module.css";

const sampleBody = `Hi,

I’m looking for a full interior and exterior detail for my 2021 BMW X3. The interior has some dog hair and the outside needs a proper clean. Do you have anything available next week?

You can reach me at (413) 555-0142.

Thanks,
Jordan`;

type ConnectionSummary = {
  connected: boolean;
  email: string | null;
  connectedAt: string | null;
  hasOfflineAccess: boolean;
};

type GoogleConnectionStatus = {
  configured: boolean;
  redirectUri: string;
  gmail: ConnectionSummary;
  calendar: ConnectionSummary;
};

async function fetchGoogleConnectionStatus(): Promise<GoogleConnectionStatus> {
  const response = await fetch("/api/integrations/google/status", {
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Could not load Google connection status");
  return (await response.json()) as GoogleConnectionStatus;
}

export function WorkflowDemo({
  initialConnectionNotice = "",
}: {
  initialConnectionNotice?: string;
}) {
  const [fromName, setFromName] = useState("Jordan Lee");
  const [fromEmail, setFromEmail] = useState("jordan@example.com");
  const [subject, setSubject] = useState("Full detail availability");
  const [body, setBody] = useState(sampleBody);
  const [calendarFailure, setCalendarFailure] = useState(false);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<WorkflowResult | null>(null);
  const [connections, setConnections] =
    useState<GoogleConnectionStatus | null>(null);
  const [connectionNotice, setConnectionNotice] = useState(
    initialConnectionNotice,
  );

  const loadConnections = async () => {
    setConnections(await fetchGoogleConnectionStatus());
  };

  useEffect(() => {
    let ignore = false;
    void fetchGoogleConnectionStatus()
      .then((status) => {
        if (!ignore) setConnections(status);
      })
      .catch((caught) => {
        if (!ignore) {
          setConnectionNotice(
            caught instanceof Error
              ? caught.message
              : "Could not load Google connection status",
          );
        }
      });
    return () => {
      ignore = true;
    };
  }, []);

  const disconnect = async (service: "gmail" | "calendar") => {
    setConnectionNotice("");
    const response = await fetch("/api/integrations/google/disconnect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ service }),
    });
    if (!response.ok) {
      setConnectionNotice("Could not disconnect the Google account.");
      return;
    }
    await loadConnections();
    setConnectionNotice(
      `${service === "gmail" ? "Gmail" : "Google Calendar"} disconnected from this browser.`,
    );
  };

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
          <i />{" "}
          {connections?.gmail.connected || connections?.calendar.connected
            ? "Google connection ready · workflow still in test mode"
            : "Test adapters · no accounts connected"}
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

      <GoogleConnections
        status={connections}
        notice={connectionNotice}
        onDisconnect={disconnect}
      />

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

function GoogleConnections({
  status,
  notice,
  onDisconnect,
}: {
  status: GoogleConnectionStatus | null;
  notice: string;
  onDisconnect: (service: "gmail" | "calendar") => Promise<void>;
}) {
  return (
    <section className={styles.connections}>
      <div className={styles.connectionHeading}>
        <div>
          <span>GOOGLE CONNECTIONS</span>
          <h2>Let each business connect its own accounts.</h2>
        </div>
        <p>
          BookedOut requests only the permissions needed for inquiry email and
          availability. Customers sign in directly with Google.
        </p>
      </div>

      {notice ? (
        <p
          className={
            notice.toLowerCase().includes("failed")
              ? styles.connectionError
              : styles.connectionNotice
          }
          role="status"
        >
          {notice.toLowerCase().includes("failed") ? (
            <CircleAlert size={16} />
          ) : (
            <Check size={16} />
          )}
          {notice}
        </p>
      ) : null}

      <div className={styles.connectionGrid}>
        <ConnectionCard
          service="gmail"
          title="Gmail"
          description="Read incoming detailing inquiries and send replies from the business inbox."
          icon={<Mail size={20} />}
          connection={status?.gmail ?? null}
          configured={status?.configured ?? null}
          onDisconnect={onDisconnect}
        />
        <ConnectionCard
          service="calendar"
          title="Google Calendar"
          description="Read free and busy time so BookedOut can offer three real openings."
          icon={<CalendarDays size={20} />}
          connection={status?.calendar ?? null}
          configured={status?.configured ?? null}
          onDisconnect={onDisconnect}
        />
      </div>

      {status && !status.configured ? (
        <div className={styles.setupRequired}>
          <CircleAlert size={17} />
          <span>
            <strong>Google OAuth setup required</strong>
            <small>
              Create a Google Cloud web OAuth client and register this exact
              callback: <code>{status.redirectUri}</code>
            </small>
          </span>
        </div>
      ) : null}
    </section>
  );
}

function ConnectionCard({
  service,
  title,
  description,
  icon,
  connection,
  configured,
  onDisconnect,
}: {
  service: "gmail" | "calendar";
  title: string;
  description: string;
  icon: React.ReactNode;
  connection: ConnectionSummary | null;
  configured: boolean | null;
  onDisconnect: (service: "gmail" | "calendar") => Promise<void>;
}) {
  const connected = connection?.connected === true;
  return (
    <article className={styles.connectionCard}>
      <div className={styles.connectionIcon}>{icon}</div>
      <div className={styles.connectionCopy}>
        <div>
          <h3>{title}</h3>
          <span className={connected ? styles.connected : styles.notConnected}>
            <i /> {connected ? "Connected" : "Not connected"}
          </span>
        </div>
        <p>{description}</p>
        {connected ? (
          <small>
            {connection.email}
            {connection.hasOfflineAccess ? " · Background access enabled" : ""}
          </small>
        ) : null}
      </div>
      {connected ? (
        <button
          className={styles.disconnectButton}
          type="button"
          onClick={() => void onDisconnect(service)}
        >
          <Unplug size={15} /> Disconnect
        </button>
      ) : configured ? (
        <a
          className={styles.connectButton}
          href={`/api/integrations/google/start?service=${service}&returnTo=/workflow`}
          data-testid={`connect-${service}`}
        >
          <Link2 size={15} /> Connect {title}
        </a>
      ) : (
        <button
          className={styles.connectButton}
          type="button"
          disabled
          data-testid={`connect-${service}`}
        >
          <Link2 size={15} /> Setup required
        </button>
      )}
    </article>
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
