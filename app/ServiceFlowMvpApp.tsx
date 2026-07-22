"use client";

import {
  ArrowLeft,
  Building2,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Clock3,
  Copy,
  DollarSign,
  ExternalLink,
  FileText,
  Globe2,
  Inbox,
  MapPin,
  Menu,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Settings2,
  Sparkles,
  X,
} from "lucide-react";
import { FormEvent, useMemo, useState } from "react";

type AppView = "opportunities" | "request" | "setup";
type LeadKind = "discovered" | "inbound";
type LeadStatus = "New" | "Contacted" | "Replied";

type Opportunity = {
  id: number;
  kind: LeadKind;
  initials: string;
  name: string;
  need: string;
  source: string;
  location: string;
  match: number;
  found: string;
  status: LeadStatus;
  post: string;
  summary: string;
  urgency: string;
  value: string;
  reply: string;
  email?: string;
};

const onboardingSteps = ["Business", "Services", "Territory", "Lead signals", "Review"];

const discoveredSeed: Opportunity[] = [
  {
    id: 1,
    kind: "discovered",
    initials: "JL",
    name: "Jordan Lee",
    need: "Furnace repair",
    source: "Westfield Community Board",
    location: "Westfield",
    match: 94,
    found: "6m",
    status: "New",
    post:
      "Our furnace is making a rattling noise when it kicks on. It’s an older unit and I think something is loose. Need someone to take a look after 2 PM today if possible.",
    summary:
      "The post describes an active furnace problem, a clear service window, and a location inside Frostline’s territory.",
    urgency: "Needs help today, after 2 PM",
    value: "$250–$600",
    reply:
      "Hi Jordan — sorry you’re dealing with that. Frostline has a local furnace technician available after 2 PM today. I can help arrange a visit if you’d like.",
  },
  {
    id: 2,
    kind: "discovered",
    initials: "SM",
    name: "Sarah Martinez",
    need: "AC not cooling",
    source: "TownSquare bulletin",
    location: "Westfield",
    match: 89,
    found: "27m",
    status: "New",
    post:
      "Looking for a reliable HVAC company. Our AC runs but the upstairs is still warm. Hoping someone can come this week.",
    summary:
      "The homeowner is actively asking for an HVAC provider and has supplied timing and a qualifying cooling issue.",
    urgency: "This week",
    value: "$300–$900",
    reply:
      "Hi Sarah — Frostline serves Westfield and can diagnose uneven cooling. We have appointments this week if you’d like me to share the next available times.",
  },
  {
    id: 3,
    kind: "discovered",
    initials: "DW",
    name: "David Wilson",
    need: "Heat-pump quote",
    source: "Public homeowner forum",
    location: "Cranford",
    match: 82,
    found: "1h",
    status: "New",
    post:
      "Has anyone replaced an old oil system with a heat pump? I’m collecting estimates for a house near Cranford.",
    summary:
      "The customer is researching a high-value service that Frostline offers, inside the configured 15-mile radius.",
    urgency: "Planning project",
    value: "$6,000–$14,000",
    reply:
      "Hi David — Frostline installs heat pumps and serves the Cranford area. We can evaluate the current system and prepare an options-based estimate.",
  },
  {
    id: 4,
    kind: "discovered",
    initials: "KT",
    name: "Karen Tompkins",
    need: "Furnace noise",
    source: "Local neighborhood blog",
    location: "Scotch Plains",
    match: 76,
    found: "2h",
    status: "New",
    post:
      "Our furnace started squealing last night. Looking for recommendations before it gets worse.",
    summary:
      "The signal matches furnace repair, but the post contains less detail about availability and service timing.",
    urgency: "Soon",
    value: "$200–$650",
    reply:
      "Hi Karen — a new squealing sound is worth checking before it worsens. Frostline serves Scotch Plains and can help diagnose it.",
  },
  {
    id: 5,
    kind: "discovered",
    initials: "RP",
    name: "Ryan Patel",
    need: "Thermostat issue",
    source: "Westfield public forum",
    location: "Westfield",
    match: 71,
    found: "3h",
    status: "New",
    post:
      "Thermostat keeps restarting and the heat briefly cuts out. Any local technician recommendations?",
    summary:
      "This is a relevant local HVAC request, though it may be a lower-value thermostat-only repair.",
    urgency: "Not specified",
    value: "$125–$400",
    reply:
      "Hi Ryan — Frostline is local to Westfield and can inspect both the thermostat and the heating system. Happy to help with availability.",
  },
];

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`brand ${compact ? "brand-compact" : ""}`}>
      <span className="brand-mark" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <strong>BookedOut</strong>
    </div>
  );
}

function Toast({ message }: { message: string }) {
  return message ? (
    <div className="toast" role="status" data-testid="toast">
      <CircleCheck size={18} /> {message}
    </div>
  ) : null;
}

function Onboarding({ onComplete }: { onComplete: () => void }) {
  const [step, setStep] = useState(1);
  const [businessName, setBusinessName] = useState("Frostline Heating & Air");
  const [website, setWebsite] = useState("frostlinehvac.com");
  const [city, setCity] = useState("Westfield, MA");
  const [radius, setRadius] = useState("15 miles");
  const [services, setServices] = useState(["Furnace repair", "No heat", "AC repair", "Maintenance"]);
  const [signals, setSignals] = useState([
    "furnace not working",
    "need furnace repair",
    "no heat in house",
    "furnace stopped",
    "heater not blowing",
  ]);
  const [signalInput, setSignalInput] = useState("cold house help");
  const [exclusions, setExclusions] = useState("hiring, jobs, DIY, career");

  const toggleService = (service: string) => {
    setServices((current) =>
      current.includes(service) ? current.filter((item) => item !== service) : [...current, service],
    );
  };

  const addSignal = () => {
    const next = signalInput.trim();
    if (!next || signals.includes(next)) return;
    setSignals((current) => [...current, next]);
    setSignalInput("");
  };

  return (
    <div className="onboarding-shell">
      <aside className="onboarding-rail">
        <Brand />
        <ol className="progress-list" aria-label="Onboarding progress">
          {onboardingSteps.map((label, index) => {
            const number = index + 1;
            const active = step === number;
            const complete = step > number;
            return (
              <li className={active ? "active" : complete ? "complete" : ""} key={label}>
                <button type="button" onClick={() => complete && setStep(number)} aria-current={active ? "step" : undefined}>
                  <span>{complete ? <Check size={15} /> : number}</span>
                  {label}
                </button>
              </li>
            );
          })}
        </ol>
        <p className="rail-note">Prototype setup · nothing connects or searches yet.</p>
      </aside>

      <main className="onboarding-main">
        <section className="onboarding-content">
          {step === 1 ? (
            <div className="step-content page-enter" data-testid="onboarding-business">
              <h1>Tell us about your business.</h1>
              <p>BookedOut uses this information to judge whether a public request is a good fit.</p>
              <div className="form-stack">
                <label>
                  Business name
                  <input value={businessName} onChange={(event) => setBusinessName(event.target.value)} />
                </label>
                <label>
                  Business type
                  <select defaultValue="HVAC contractor">
                    <option>HVAC contractor</option>
                    <option>Tattoo shop</option>
                    <option>Plumber</option>
                    <option>Electrician</option>
                  </select>
                </label>
                <label>
                  Website
                  <input value={website} onChange={(event) => setWebsite(event.target.value)} />
                </label>
              </div>
              <div className="onboarding-aside-note">
                <Building2 size={20} />
                <span><strong>One business for this MVP</strong><small>Team accounts and multiple locations come later.</small></span>
              </div>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="step-content page-enter" data-testid="onboarding-services">
              <h1>Which jobs are worth finding?</h1>
              <p>Select the services BookedOut should recognize and prioritize.</p>
              <div className="option-list service-option-list">
                {["Furnace repair", "No heat", "AC repair", "Maintenance", "Heat-pump install", "Commercial HVAC"].map((service) => {
                  const selected = services.includes(service);
                  return (
                    <button className={selected ? "selected" : ""} type="button" key={service} onClick={() => toggleService(service)}>
                      <span className="check-box">{selected ? <Check size={15} /> : null}</span>
                      <span><strong>{service}</strong><small>{service === "Heat-pump install" ? "Higher-value project" : "Local service request"}</small></span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {step === 3 ? (
            <div className="step-content page-enter" data-testid="onboarding-territory">
              <h1>Where should we search?</h1>
              <p>We’ll combine the territory with your services and customer problem phrases.</p>
              <div className="form-stack">
                <label>
                  Home market
                  <span className="input-with-icon"><MapPin size={17} /><input value={city} onChange={(event) => setCity(event.target.value)} /></span>
                </label>
                <label>
                  Search radius
                  <select value={radius} onChange={(event) => setRadius(event.target.value)}>
                    <option>10 miles</option>
                    <option>15 miles</option>
                    <option>25 miles</option>
                  </select>
                </label>
              </div>
              <div className="territory-preview">
                <span className="territory-center"><i />Westfield</span>
                <span className="radius-ring" />
                <span className="town town-one">Cranford</span>
                <span className="town town-two">Scotch Plains</span>
                <span className="town town-three">Garwood</span>
              </div>
            </div>
          ) : null}

          {step === 4 ? (
            <div className="step-content signals-step page-enter" data-testid="onboarding-signals">
              <h1>What should BookedOut look for?</h1>
              <p>Add problem phrases customers use when they need help. We’ll search the public web for these signals in your service area.</p>
              <h2>Selected services</h2>
              <div className="selected-services">
                {services.slice(0, 4).map((service) => <span key={service}>{service}<Check size={14} /></span>)}
              </div>
              <div className="rule" />
              <h2>Add signal phrases</h2>
              <p className="field-help">Enter the ways customers describe their problem.</p>
              <div className="add-row">
                <input value={signalInput} onChange={(event) => setSignalInput(event.target.value)} onKeyDown={(event) => event.key === "Enter" && addSignal()} aria-label="New signal phrase" />
                <button className="button primary" type="button" onClick={addSignal}><Plus size={16} /> Add phrase</button>
              </div>
              <span className="field-label">Your signal phrases</span>
              <div className="signal-list">
                {signals.map((signal) => (
                  <div key={signal}><span className="drag-dots">⠿</span><strong>{signal}</strong><button type="button" aria-label={`Remove ${signal}`} onClick={() => setSignals((current) => current.filter((item) => item !== signal))}><X size={15} /></button></div>
                ))}
              </div>
              <label className="exclude-field">
                Exclude phrases <small>(optional)</small>
                <input value={exclusions} onChange={(event) => setExclusions(event.target.value)} />
              </label>
            </div>
          ) : null}

          {step === 5 ? (
            <div className="step-content review-step page-enter" data-testid="onboarding-review">
              <h1>Your first search is ready.</h1>
              <p>Review the setup below. The prototype will simulate a public-web scan using these rules.</p>
              <div className="review-list">
                <button type="button" onClick={() => setStep(1)}><Building2 size={18} /><span><small>Business</small><strong>{businessName}</strong></span><ChevronRight size={17} /></button>
                <button type="button" onClick={() => setStep(2)}><Settings2 size={18} /><span><small>Services</small><strong>{services.slice(0, 3).join(", ")}</strong></span><ChevronRight size={17} /></button>
                <button type="button" onClick={() => setStep(3)}><MapPin size={18} /><span><small>Territory</small><strong>{city} · {radius}</strong></span><ChevronRight size={17} /></button>
                <button type="button" onClick={() => setStep(4)}><Search size={18} /><span><small>Lead signals</small><strong>{signals.length} phrases · {exclusions.split(",").length} exclusions</strong></span><ChevronRight size={17} /></button>
              </div>
              <div className="review-callout"><Globe2 size={22} /><span><strong>Ready to discover opportunities</strong><small>No external sites or accounts are connected in this prototype.</small></span></div>
            </div>
          ) : null}

          <footer className="onboarding-actions">
            <button className="button secondary" type="button" disabled={step === 1} onClick={() => setStep((current) => Math.max(1, current - 1))}><ChevronLeft size={16} /> Back</button>
            {step < 5 ? (
              <button className="button primary" type="button" data-testid="onboarding-continue" onClick={() => setStep((current) => Math.min(5, current + 1))}>Continue <ChevronRight size={16} /></button>
            ) : (
              <button className="button primary" type="button" data-testid="finish-onboarding" onClick={onComplete}><Globe2 size={16} /> Finish &amp; run first scan</button>
            )}
          </footer>
        </section>

        <aside className="query-preview">
          {step === 4 ? (
            <>
              <div className="query-title"><h2>Live query preview</h2><span><i /> Live</span></div>
              <p>Examples of searches we’ll run on the public web in your territory.</p>
              <div className="query-list">
                {signals.slice(0, 6).map((signal) => <div key={signal}><Search size={15} /><span>{signal}</span><MapPin size={14} /><small>Westfield</small></div>)}
              </div>
              <p>We combine your phrases with your services and territory to find real customer needs.</p>
            </>
          ) : (
            <div className="preview-default">
              <span className="preview-icon"><Search size={24} /></span>
              <h2>Build your search profile</h2>
              <p>Each step teaches BookedOut which public requests are worth bringing to your attention.</p>
              <ul>
                <li><Check size={14} /> Match the right service</li>
                <li><Check size={14} /> Stay inside your territory</li>
                <li><Check size={14} /> Filter out low-value noise</li>
              </ul>
            </div>
          )}
        </aside>
      </main>
    </div>
  );
}

function ScanLoader() {
  return (
    <div className="scan-loader" data-testid="scan-loader">
      <Brand />
      <div className="radar-animation"><Search size={30} /><i /><i /></div>
      <h1>Scanning the public web…</h1>
      <p>Looking for recent HVAC requests inside Frostline’s territory.</p>
      <div className="scan-progress"><span /></div>
      <small>Simulated for this prototype</small>
    </div>
  );
}

function Sidebar({ view, setView, menuOpen, closeMenu, resetDemo }: { view: AppView; setView: (view: AppView) => void; menuOpen: boolean; closeMenu: () => void; resetDemo: () => void }) {
  const navigate = (next: AppView) => { setView(next); closeMenu(); };
  return (
    <>
      <aside className={`mvp-sidebar ${menuOpen ? "open" : ""}`}>
        <Brand />
        <button className="workspace" type="button"><Building2 size={17} /><span>Frostline Heating &amp; Air</span><ChevronRight size={15} /></button>
        <nav aria-label="Main navigation">
          <button className={view === "opportunities" ? "active" : ""} type="button" data-testid="nav-opportunities" onClick={() => navigate("opportunities")}><Search size={20} /> Opportunities</button>
          <button className={view === "request" ? "active" : ""} type="button" data-testid="nav-request" onClick={() => navigate("request")}><FileText size={20} /> Request form</button>
          <button className={view === "setup" ? "active" : ""} type="button" data-testid="nav-setup" onClick={() => navigate("setup")}><Settings2 size={20} /> Search setup</button>
        </nav>
        <div className="sidebar-footer"><span><i /> Prototype mode</span><small>No APIs connected</small><button className="demo-reset" type="button" data-testid="reset-demo" onClick={resetDemo}><RotateCcw size={14} /> Reset demo</button></div>
      </aside>
      {menuOpen ? <button className="menu-backdrop" type="button" aria-label="Close navigation" onClick={closeMenu} /> : null}
    </>
  );
}

function OpportunityDetail({ lead, onReplyChange, onContact, notify }: { lead: Opportunity; onReplyChange: (reply: string) => void; onContact: () => void; notify: (message: string) => void }) {
  const copyReply = async () => {
    try {
      await navigator.clipboard.writeText(lead.reply);
      notify("Reply copied to clipboard");
    } catch {
      notify("Reply selected for copying in prototype mode");
    }
  };

  return (
    <aside className="detail-rail" data-testid="opportunity-detail">
      <div className="detail-title"><div><h2>{lead.name}</h2><p>Source: <button type="button" onClick={() => notify("Original public source opened in prototype mode")}>{lead.source}</button></p></div><button className="icon-button" type="button" aria-label="Open source" onClick={() => notify("Original public source opened in prototype mode")}><ExternalLink size={18} /></button></div>
      <section className="detail-section public-post"><div className="detail-section-title"><h3>{lead.kind === "inbound" ? "Customer request" : "Public post"}</h3><span>{lead.found} ago</span></div><blockquote>“{lead.post}”</blockquote></section>
      <section className="detail-section match-summary"><div className="detail-section-title"><h3>AI match summary</h3><span className="match-pill">{lead.match}% match</span></div><p>{lead.summary}</p><dl><div><dt><Clock3 size={15} /> Urgency</dt><dd>{lead.urgency}</dd></div><div><dt><MapPin size={15} /> Location</dt><dd>{lead.location}, MA</dd></div><div><dt><DollarSign size={15} /> Estimated value</dt><dd>{lead.value}</dd></div></dl></section>
      <section className="detail-section outreach-section"><div className="detail-section-title"><h3>Suggested outreach</h3><span><Sparkles size={14} /> Simulated AI draft</span></div><textarea value={lead.reply} onChange={(event) => onReplyChange(event.target.value)} aria-label="Suggested outreach" /><div className="detail-actions"><button className="button secondary" type="button" onClick={copyReply}><Copy size={15} /> Copy reply</button><button className="button secondary" type="button" onClick={() => notify("Original public source opened in prototype mode")}><ExternalLink size={15} /> Open original</button></div><button className="button primary full" type="button" data-testid="mark-contacted" onClick={onContact}><Check size={16} /> {lead.status === "Contacted" ? "Contacted" : "Mark contacted"}</button></section>
    </aside>
  );
}

function Opportunities({ discovered, inbound, selectedId, setSelectedId, activeKind, setActiveKind, scan, updateLead, notify }: { discovered: Opportunity[]; inbound: Opportunity[]; selectedId: number; setSelectedId: (id: number) => void; activeKind: LeadKind; setActiveKind: (kind: LeadKind) => void; scan: () => void; updateLead: (id: number, changes: Partial<Opportunity>) => void; notify: (message: string) => void }) {
  const visible = activeKind === "discovered" ? discovered : inbound;
  const selected = visible.find((lead) => lead.id === selectedId) ?? visible[0];

  const switchKind = (kind: LeadKind) => {
    setActiveKind(kind);
    const next = kind === "discovered" ? discovered[0] : inbound[0];
    if (next) setSelectedId(next.id);
  };

  return (
    <div className="opportunity-page page-enter">
      <header className="page-header"><div><h1>Opportunities</h1><p>BookedOut found {discovered.length} potential customers in your territory.</p></div><button className="button primary" type="button" data-testid="scan-public-web" onClick={scan}><Globe2 size={16} /> Scan public web</button></header>
      <div className="opportunity-workspace">
        <main className="feed-pane">
          <div className="feed-tabs"><div><button className={activeKind === "discovered" ? "active" : ""} type="button" onClick={() => switchKind("discovered")}>Discovered <span>{discovered.length}</span></button><button className={activeKind === "inbound" ? "active" : ""} type="button" onClick={() => switchKind("inbound")}>Inbound <span>{inbound.length}</span></button></div><span className="simulated-label"><i /> Simulated scan</span></div>
          {visible.length ? (
            <div className="lead-table" data-testid={`${activeKind}-feed`}>
              <div className="lead-table-head"><span>Person</span><span>Need</span><span>Source</span><span>Location</span><span>Match</span><span>Found</span><span>Status</span></div>
              {visible.map((lead) => (
                <button className={`lead-row ${selected?.id === lead.id ? "selected" : ""}`} type="button" key={lead.id} onClick={() => setSelectedId(lead.id)}>
                  <span className="lead-person"><i>{lead.initials}</i><strong>{lead.name}</strong></span><span>{lead.need}</span><span>{lead.source}</span><span><MapPin size={14} />{lead.location}</span><strong className="match-value">{lead.match}%</strong><span>{lead.found}</span><span className={`status ${lead.status.toLowerCase()}`}>{lead.status}</span>
                </button>
              ))}
              <footer>Showing {visible.length} {activeKind === "discovered" ? "public opportunities" : "inbound requests"}</footer>
            </div>
          ) : (
            <div className="empty-feed"><Inbox size={28} /><h2>No inbound requests yet</h2><p>Open the request form, submit a sample customer request, and it will appear here.</p></div>
          )}
        </main>
        {selected ? <OpportunityDetail lead={selected} onReplyChange={(reply) => updateLead(selected.id, { reply })} onContact={() => { updateLead(selected.id, { status: "Contacted" }); notify(`${selected.name} marked as contacted`); }} notify={notify} /> : null}
      </div>
    </div>
  );
}

function RequestForm({ onSubmit, onBack }: { onSubmit: (lead: Opportunity) => void; onBack: () => void }) {
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState("Maya Collins");
  const [email, setEmail] = useState("maya@example.com");
  const [service, setService] = useState("No heat");
  const [details, setDetails] = useState("The furnace stopped this morning and the house is getting cold.");

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const initials = name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
    onSubmit({ id: Date.now(), kind: "inbound", initials, name, need: service, source: "Website form", location: "Westfield", match: 97, found: "now", status: "New", post: details, summary: "The customer submitted a direct request, provided contact information, and selected an urgent service Frostline offers.", urgency: service === "No heat" ? "Today" : "This week", value: "$350–$900", reply: `Hi ${name.split(" ")[0]} — thanks for contacting Frostline. We can help with your ${service.toLowerCase()} request. I can share our next available appointment if you confirm the service address.`, email });
    setSubmitted(true);
  };

  return (
    <div className="request-page page-enter">
      <header className="customer-header"><Brand /><button className="button subtle" type="button" onClick={onBack}><ArrowLeft size={15} /> Back to owner dashboard</button></header>
      <main className="request-main">
        {submitted ? (
          <section className="request-success" data-testid="request-success"><span><Check size={26} /></span><h1>Your request is in.</h1><p>Frostline will review it and follow up shortly. This submission only exists inside the prototype.</p><div><small>Service</small><strong>{service}</strong><small>Contact</small><strong>{email}</strong></div><button className="button primary" type="button" onClick={onBack}>View it in BookedOut</button><button className="text-button" type="button" onClick={() => setSubmitted(false)}>Submit another request</button></section>
        ) : (
          <section className="request-layout"><div className="request-copy"><h1>Tell us what’s happening.</h1><p>Send Frostline a few details and the team will respond with the right next step.</p><ul><li><Check size={15} /> Local Westfield technicians</li><li><Check size={15} /> Same-day requests reviewed first</li><li><Check size={15} /> No payment required</li></ul></div><form onSubmit={submit}><label>Full name<input value={name} onChange={(event) => setName(event.target.value)} required /></label><label>Email address<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label><label>Service needed<select value={service} onChange={(event) => setService(event.target.value)}><option>No heat</option><option>Furnace repair</option><option>AC repair</option><option>Maintenance</option></select></label><label>What’s happening?<textarea value={details} onChange={(event) => setDetails(event.target.value)} required /></label><label className="consent-check"><input type="checkbox" defaultChecked required /><span>I agree that Frostline may email me about this service request.</span></label><button className="button primary full" type="submit" data-testid="submit-request">Request help</button><small className="prototype-disclaimer">Prototype only — no message will be sent.</small></form></section>
        )}
      </main>
    </div>
  );
}

function SetupSummary({ restart, scan }: { restart: () => void; scan: () => void }) {
  return (
    <div className="setup-page page-enter"><header className="page-header"><div><h1>Search setup</h1><p>The rules behind Frostline’s simulated public-web scan.</p></div><button className="button primary" type="button" onClick={scan}><RefreshCw size={16} /> Run scan again</button></header><main className="setup-content"><section><h2>Business</h2><dl><div><dt>Name</dt><dd>Frostline Heating &amp; Air</dd></div><div><dt>Category</dt><dd>HVAC contractor</dd></div></dl></section><section><h2>Territory</h2><dl><div><dt>Home market</dt><dd>Westfield, MA</dd></div><div><dt>Radius</dt><dd>15 miles</dd></div></dl></section><section><h2>Services and signals</h2><div className="setup-tags"><span>Furnace repair</span><span>No heat</span><span>AC repair</span><span>Maintenance</span></div><p>Looking for phrases such as “furnace stopped,” “no heat in house,” and “need furnace repair.”</p></section><section className="prototype-limits"><h2>Prototype limits</h2><p>This MVP demonstrates the product workflow with seeded public opportunities. It does not search, scrape, contact, or connect to any outside platform.</p></section><button className="button secondary" type="button" data-testid="restart-onboarding" onClick={restart}><RotateCcw size={15} /> Reset demo to onboarding</button></main></div>
  );
}

export function ServiceFlowMvpApp() {
  const [onboarded, setOnboarded] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [view, setView] = useState<AppView>("opportunities");
  const [activeKind, setActiveKind] = useState<LeadKind>("discovered");
  const [selectedId, setSelectedId] = useState(1);
  const [discovered, setDiscovered] = useState(discoveredSeed);
  const [inbound, setInbound] = useState<Opportunity[]>([]);
  const [toast, setToast] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2600);
  };

  const finishOnboarding = () => {
    setScanning(true);
    window.setTimeout(() => { setOnboarded(true); setScanning(false); setView("opportunities"); }, 1250);
  };

  const runScan = () => {
    setScanning(true);
    window.setTimeout(() => { setScanning(false); setView("opportunities"); setActiveKind("discovered"); setSelectedId(discovered[0].id); notify("Scan complete — 5 strong matches found"); }, 1100);
  };

  const updateLead = (id: number, changes: Partial<Opportunity>) => {
    setDiscovered((current) => current.map((lead) => lead.id === id ? { ...lead, ...changes } : lead));
    setInbound((current) => current.map((lead) => lead.id === id ? { ...lead, ...changes } : lead));
  };

  const addInbound = (lead: Opportunity) => {
    setInbound((current) => [lead, ...current.filter((item) => item.email !== lead.email)]);
    setSelectedId(lead.id);
  };

  const currentTitle = useMemo(() => view === "opportunities" ? "Opportunities" : view === "request" ? "Request form" : "Search setup", [view]);

  const resetDemo = () => {
    setOnboarded(false);
    setScanning(false);
    setView("opportunities");
    setActiveKind("discovered");
    setSelectedId(1);
    setDiscovered(discoveredSeed);
    setInbound([]);
    setToast("");
    setMenuOpen(false);
  };

  if (!onboarded) return scanning ? <ScanLoader /> : <Onboarding onComplete={finishOnboarding} />;
  if (scanning) return <ScanLoader />;
  if (view === "request") return <RequestForm onSubmit={addInbound} onBack={() => { setView("opportunities"); if (inbound.length || selectedId !== 1) setActiveKind("inbound"); }} />;

  return (
    <div className="mvp-shell">
      <Sidebar view={view} setView={setView} menuOpen={menuOpen} closeMenu={() => setMenuOpen(false)} resetDemo={resetDemo} />
      <div className="mvp-main"><div className="mobile-topbar"><button className="icon-button" type="button" aria-label="Open navigation" onClick={() => setMenuOpen(true)}><Menu size={20} /></button><strong>{currentTitle}</strong><Brand compact /></div>{view === "opportunities" ? <Opportunities discovered={discovered} inbound={inbound} selectedId={selectedId} setSelectedId={setSelectedId} activeKind={activeKind} setActiveKind={setActiveKind} scan={runScan} updateLead={updateLead} notify={notify} /> : <SetupSummary scan={runScan} restart={resetDemo} />}</div>
      <Toast message={toast} />
    </div>
  );
}
