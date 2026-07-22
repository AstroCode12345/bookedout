"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Bell,
  Building2,
  Camera,
  CalendarCheck2,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  Clock3,
  DollarSign,
  ExternalLink,
  FileText,
  Globe2,
  Home,
  Link2,
  Mail,
  MapPin,
  Megaphone,
  Menu,
  MessageSquare,
  MoreVertical,
  PanelLeftClose,
  Phone,
  Plus,
  Radar,
  Search,
  Send,
  Settings,
  SlidersHorizontal,
  Sparkles,
  Star,
  TrendingUp,
  Users,
  Wrench,
  X,
  type LucideIcon,
} from "lucide-react";

type Page =
  | "today"
  | "leads"
  | "inbox"
  | "calls"
  | "schedule"
  | "campaigns"
  | "social"
  | "presence"
  | "settings"
  | "booking";

type NavItem = {
  id: Exclude<Page, "booking">;
  label: string;
  icon: LucideIcon;
};

const NAV_ITEMS: NavItem[] = [
  { id: "today", label: "Today", icon: Home },
  { id: "leads", label: "Leads", icon: Users },
  { id: "inbox", label: "Inbox", icon: Mail },
  { id: "calls", label: "Calls", icon: Phone },
  { id: "schedule", label: "Schedule", icon: CalendarDays },
  { id: "campaigns", label: "Campaigns", icon: Megaphone },
  { id: "social", label: "Social", icon: MessageSquare },
  { id: "presence", label: "Presence", icon: Search },
  { id: "settings", label: "Settings", icon: Settings },
];

const PAGE_TITLES: Record<Exclude<Page, "booking">, string> = {
  today: "Today",
  leads: "Leads",
  inbox: "Inbox",
  calls: "Calls",
  schedule: "Schedule",
  campaigns: "Campaigns",
  social: "Social",
  presence: "Online presence",
  settings: "Settings",
};

const leads = [
  {
    initials: "MC",
    name: "Maya Collins",
    request: "No heat",
    source: "Web form",
    status: "New",
    value: "$850",
    activity: "2m",
    tone: "red",
  },
  {
    initials: "JL",
    name: "Jordan Lee",
    request: "Furnace repair",
    source: "Missed call",
    status: "Needs reply",
    value: "$620",
    activity: "18m",
    tone: "amber",
  },
  {
    initials: "WD",
    name: "Westfield Dental",
    request: "Maintenance plan",
    source: "Email",
    status: "Follow-up",
    value: "$2.4k",
    activity: "1h",
    tone: "gray",
  },
  {
    initials: "TP",
    name: "Theo Park",
    request: "Heat pump quote",
    source: "Facebook",
    status: "Qualified",
    value: "$6.8k",
    activity: "3h",
    tone: "green",
  },
];

function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  );
}

function Avatar({ initials, dot }: { initials: string; dot?: string }) {
  return (
    <span className="avatar">
      {initials}
      {dot ? <span className={`avatar-dot ${dot}`} /> : null}
    </span>
  );
}

function Status({ children, tone = "gray" }: { children: React.ReactNode; tone?: string }) {
  return <span className={`status status-${tone}`}>{children}</span>;
}

function Metric({
  icon: Icon,
  label,
  value,
  detail,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="metric">
      <span className="metric-icon">
        <Icon size={20} strokeWidth={1.7} />
      </span>
      <div>
        <span className="metric-label">{label}</span>
        <strong>{value}</strong>
        <small>
          <TrendingUp size={12} /> {detail}
        </small>
      </div>
    </div>
  );
}

function AppSidebar({
  page,
  onNavigate,
  open,
  onClose,
}: {
  page: Page;
  onNavigate: (page: Page) => void;
  open: boolean;
  onClose: () => void;
}) {
  return (
    <>
      <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <BrandMark />
          <strong>ServiceFlow</strong>
          <button className="icon-button mobile-only" onClick={onClose} aria-label="Close navigation">
            <X size={20} />
          </button>
        </div>
        <button className="workspace-switch" type="button">
          <Building2 size={18} />
          <span>Frostline Heating &amp; Air</span>
          <ChevronDown size={15} />
        </button>
        <nav aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={page === item.id ? "nav-item active" : "nav-item"}
                onClick={() => {
                  onNavigate(item.id);
                  onClose();
                }}
                type="button"
                data-testid={`nav-${item.id}`}
              >
                <Icon size={21} strokeWidth={1.75} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
        <button className="collapse-control" type="button">
          <span className="circle-icon">
            <PanelLeftClose size={16} />
          </span>
          <span>Collapse</span>
        </button>
      </aside>
      {open ? <button className="sidebar-backdrop" aria-label="Close navigation" onClick={onClose} /> : null}
    </>
  );
}

function AppHeader({ page, onMenu, onCustomerView }: { page: Page; onMenu: () => void; onCustomerView: () => void }) {
  return (
    <header className="topbar">
      <button className="icon-button mobile-menu" onClick={onMenu} aria-label="Open navigation">
        <Menu size={21} />
      </button>
      <div className="topbar-title">
        <strong>{page === "booking" ? "Customer request" : PAGE_TITLES[page]}</strong>
        {page === "today" ? <span>Tuesday, July 22</span> : null}
      </div>
      <div className="topbar-actions">
        <button className="button subtle customer-view" type="button" onClick={onCustomerView}>
          <ExternalLink size={15} /> Customer view
        </button>
        <button className="icon-button notification" aria-label="Notifications" type="button">
          <Bell size={19} />
          <span>3</span>
        </button>
        <span className="topbar-divider" />
        <button className="profile-button" type="button" aria-label="Open profile menu">
          <Avatar initials="AM" />
          <ChevronDown size={15} />
        </button>
      </div>
    </header>
  );
}

export function ServiceFlowApp() {
  const [page, setPage] = useState<Page>("today");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [responseSent, setResponseSent] = useState(false);
  const [slotStage, setSlotStage] = useState<"match" | "sent" | "filled">("match");
  const [campaignApproved, setCampaignApproved] = useState(false);
  const [socialScheduled, setSocialScheduled] = useState(false);
  const [presenceApproved, setPresenceApproved] = useState(false);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const notify = (message: string) => setToast(message);

  if (page === "booking") {
    return <BookingExperience onBack={() => setPage("today")} notify={notify} toast={toast} />;
  }

  return (
    <div className="app-shell">
      <AppSidebar
        page={page}
        onNavigate={setPage}
        open={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
      />
      <div className="app-frame">
        <AppHeader page={page} onMenu={() => setMobileNavOpen(true)} onCustomerView={() => setPage("booking")} />
        <main className="main-canvas">
          {page === "today" ? <TodayScreen setPage={setPage} slotStage={slotStage} /> : null}
          {page === "leads" ? (
            <LeadsScreen
              responseSent={responseSent}
              setResponseSent={setResponseSent}
              notify={notify}
              setPage={setPage}
            />
          ) : null}
          {page === "inbox" ? <InboxScreen notify={notify} /> : null}
          {page === "calls" ? <CallsScreen notify={notify} setPage={setPage} /> : null}
          {page === "schedule" ? (
            <ScheduleScreen slotStage={slotStage} setSlotStage={setSlotStage} notify={notify} />
          ) : null}
          {page === "campaigns" ? (
            <CampaignsScreen
              approved={campaignApproved}
              setApproved={setCampaignApproved}
              notify={notify}
              setPage={setPage}
            />
          ) : null}
          {page === "social" ? (
            <SocialScreen scheduled={socialScheduled} setScheduled={setSocialScheduled} notify={notify} />
          ) : null}
          {page === "presence" ? (
            <PresenceScreen approved={presenceApproved} setApproved={setPresenceApproved} notify={notify} />
          ) : null}
          {page === "settings" ? <SettingsScreen notify={notify} /> : null}
        </main>
      </div>
      {toast ? (
        <div className="toast" role="status" data-testid="toast">
          <CircleCheck size={18} /> {toast}
        </div>
      ) : null}
    </div>
  );
}

function TodayScreen({ setPage, slotStage }: { setPage: (page: Page) => void; slotStage: string }) {
  const attentionRows = [
    {
      icon: CircleAlert,
      title: "Urgent no-heat request",
      details: "Maya Collins  ·  Web form",
      type: "New lead",
      tone: "red",
      action: "Review response",
      page: "leads" as Page,
    },
    {
      icon: CalendarDays,
      title: slotStage === "filled" ? "2:30 PM opening filled" : "2:30 PM cancellation",
      details: slotStage === "filled" ? "Jordan Lee  ·  Furnace repair" : "Installation visit",
      type: slotStage === "filled" ? "Confirmed" : "Schedule",
      tone: slotStage === "filled" ? "green" : "amber",
      action: slotStage === "filled" ? "View schedule" : "Fill opening",
      page: "schedule" as Page,
    },
    {
      icon: Phone,
      title: "Missed call",
      details: "Jordan Lee  ·  1m 42s transcript",
      type: "Call",
      tone: "blue",
      action: "Review call",
      page: "calls" as Page,
    },
    {
      icon: Mail,
      title: "Estimate follow-up due",
      details: "Westfield Dental",
      type: "Follow-up",
      tone: "gray",
      action: "Send follow-up",
      page: "inbox" as Page,
    },
  ];

  return (
    <div className="today-layout page-enter">
      <section className="today-primary">
        <div className="page-intro">
          <h1>Good morning, Alex</h1>
          <p>Here&apos;s what needs your attention.</p>
        </div>
        <div className="metrics-row">
          <Metric icon={Users} label="New leads" value="12" detail="20% vs yesterday" />
          <Metric icon={Clock3} label="Avg. response" value="2m" detail="18% faster" />
          <Metric icon={CalendarCheck2} label="Jobs booked" value="6" detail="2 today" />
          <Metric icon={DollarSign} label="Open opportunities" value="$8.4k" detail="12% this week" />
        </div>
        <section className="section-frame attention-section">
          <div className="section-heading">
            <h2>Needs attention</h2>
            <span className="count-dot">4</span>
          </div>
          <div className="attention-header table-header">
            <span>Item</span>
            <span>Details</span>
            <span>Type</span>
            <span>Action</span>
          </div>
          {attentionRows.map((row, index) => {
            const Icon = row.icon;
            return (
              <button
                className={`attention-row ${index === 0 ? "urgent" : ""}`}
                key={row.title}
                type="button"
                onClick={() => setPage(row.page)}
              >
                <span className={`attention-icon ${row.tone}`}>
                  <Icon size={20} />
                </span>
                <strong>{row.title}</strong>
                <span className="attention-details">{row.details}</span>
                <Status tone={row.tone}>{row.type}</Status>
                <span className="row-action">{row.action}</span>
                <ChevronRight size={18} className="row-chevron" />
              </button>
            );
          })}
        </section>
        <section className="section-frame conversations-preview">
          <div className="section-heading with-link">
            <h2>Recent conversations</h2>
            <button className="text-button" type="button" onClick={() => setPage("inbox")}>
              View all
            </button>
          </div>
          <button className="conversation-row" type="button" onClick={() => setPage("inbox")}>
            <Avatar initials="MC" dot="red" />
            <span>
              <strong>Maya Collins</strong>
              <small>It&apos;s 68° in the house and the heat won&apos;t turn on.</small>
            </span>
            <span className="source-label">
              <Globe2 size={15} /> Web form
            </span>
            <span className="muted">2m ago</span>
            <ChevronRight size={17} />
          </button>
        </section>
      </section>
      <aside className="schedule-rail">
        <h2>Today&apos;s schedule</h2>
        <div className="day-timeline">
          {[
            ["9 AM", "9:00 AM – 10:00 AM", "Maintenance – System Check", "123 Maple St"],
            ["10 AM", "10:15 AM – 11:15 AM", "Repair – No Cool", "456 Oak Ave"],
            ["12 PM", "12:00 PM – 1:00 PM", "Installation – Heat Pump", "789 Pine Rd"],
            ["1 PM", "1:15 PM – 2:15 PM", "Maintenance – AC Tune-Up", "321 Cedar Dr"],
            ["2 PM", "2:30 PM – 3:30 PM", slotStage === "filled" ? "Furnace repair – Jordan Lee" : "Installation Visit", slotStage === "filled" ? "Confirmed" : "CANCELLED"],
            ["4 PM", "4:00 PM – 5:00 PM", "Repair – Furnace", "654 Spruce Ln"],
          ].map((event, index) => (
            <div className={`timeline-event ${index === 4 ? (slotStage === "filled" ? "filled" : "cancelled") : ""}`} key={event[1]}>
              <span className="timeline-time">{event[0]}</span>
              <span className="timeline-dot" />
              <div>
                <small>{event[1]}</small>
                <strong>{event[2]}</strong>
                <span>{event[3]}</span>
              </div>
            </div>
          ))}
        </div>
        <div className="opening-callout">
          <span className="circle-icon">
            <Users size={18} />
          </span>
          <div>
            <strong>{slotStage === "filled" ? "Opening successfully filled" : "One opening can still be filled"}</strong>
            <span>{slotStage === "filled" ? "Jordan confirmed for 2:30 PM." : "Let AI find the right customer."}</span>
          </div>
          <button className="button primary full" type="button" onClick={() => setPage("schedule")}>
            {slotStage === "filled" ? "View appointment" : "Find a customer"}
          </button>
        </div>
      </aside>
    </div>
  );
}

function LeadsScreen({
  responseSent,
  setResponseSent,
  notify,
  setPage,
}: {
  responseSent: boolean;
  setResponseSent: (value: boolean) => void;
  notify: (message: string) => void;
  setPage: (page: Page) => void;
}) {
  const [selected, setSelected] = useState(0);
  const [channel, setChannel] = useState<"SMS" | "Email">("SMS");
  const [message, setMessage] = useState(
    "Hi Maya — we can help with the furnace today. I have a technician available between 1:30 and 3:00 PM. Would that work for you?",
  );

  return (
    <div className="leads-screen page-enter">
      <section className="leads-list-pane">
        <div className="page-heading-row">
          <div className="page-intro compact">
            <h1>Leads</h1>
            <p>Find, qualify, and respond to every opportunity.</p>
          </div>
        </div>
        <div className="lead-toolbar">
          <label className="search-control">
            <Search size={17} />
            <input aria-label="Search leads" placeholder="Search leads..." />
          </label>
          <button className="select-control" type="button">
            All sources <ChevronDown size={14} />
          </button>
          <button className="select-control" type="button">
            All statuses <ChevronDown size={14} />
          </button>
          <button className="select-control" type="button">
            Urgency <ChevronDown size={14} />
          </button>
          <button className="button secondary radar-button" type="button" onClick={() => notify("Public opportunity scan simulated — 8 matches found")}> 
            <Radar size={16} /> Find leads
          </button>
          <button className="button primary" type="button" onClick={() => notify("New lead form opened in prototype mode")}>
            <Plus size={16} /> Add lead
          </button>
        </div>
        <div className="lead-table">
          <div className="lead-table-head table-header">
            <span>Name</span>
            <span>Request</span>
            <span>Source</span>
            <span>Status</span>
            <span>Value</span>
            <span>Last activity</span>
          </div>
          {leads.map((lead, index) => (
            <button
              className={`lead-row ${selected === index ? "selected" : ""}`}
              key={lead.name}
              onClick={() => setSelected(index)}
              type="button"
            >
              <span className="lead-person">
                <Avatar initials={lead.initials} dot={lead.tone} />
                <strong>{lead.name}</strong>
              </span>
              <span>{lead.request}</span>
              <span>{lead.source}</span>
              <Status tone={lead.tone}>{lead.status}</Status>
              <span className="money">{lead.value}</span>
              <span>{lead.activity}</span>
              <ChevronRight size={16} />
            </button>
          ))}
          <div className="table-footer">
            <span>1–4 of 4</span>
            <span>
              <button className="icon-button small" type="button" aria-label="Previous page"><ChevronLeft size={15} /></button>
              <button className="icon-button small" type="button" aria-label="Next page"><ChevronRight size={15} /></button>
            </span>
          </div>
        </div>
      </section>
      <aside className="lead-detail-pane">
        <div className="detail-header">
          <div>
            <h2>{leads[selected].name}</h2>
            <p>{selected === 0 ? "Urgent no-heat request" : leads[selected].request}</p>
          </div>
          <button className="icon-button" aria-label="More lead options" type="button"><MoreVertical size={19} /></button>
        </div>
        <div className="contact-strip">
          <span><Phone size={15} /> (555) 867-5309</span>
          <span><Mail size={15} /> maya.collins@email.com</span>
          <span><CircleCheck size={16} /> 92% fit</span>
          <span><Globe2 size={15} /> Web form</span>
        </div>
        <section className="detail-card lead-summary">
          <h3>Lead summary</h3>
          <p>Home is 68°F and the furnace will not start. Customer is available today and lives inside the service area.</p>
          <div className="detail-facts">
            <span><small>Urgency</small><strong className="danger-text">High</strong></span>
            <span><small>Location</small><strong>14 Oak Street</strong></span>
            <span><small>Availability</small><strong>Today after 1 PM</strong></span>
            <span><small>Need</small><strong>Furnace repair</strong></span>
            <span><small>Estimated value</small><strong>$850</strong></span>
          </div>
        </section>
        <section className="detail-card activity-card">
          <h3>Activity timeline</h3>
          {[
            ["Web request received", "Lead submitted via website form", "9:42 AM"],
            ["Lead qualified", "Lead score: 92% · Matches service area", "9:42 AM"],
            [responseSent ? "SMS response sent" : "Response drafted", responseSent ? "Delivered to Maya Collins" : "Suggested SMS response created", "9:43 AM"],
          ].map((item) => (
            <div className="activity-item" key={item[0]}>
              <span className="activity-dot" />
              <div><strong>{item[0]}</strong><small>{item[1]}</small></div>
              <time>{item[2]}</time>
            </div>
          ))}
        </section>
        <section className={`detail-card response-card ${responseSent ? "sent-state" : ""}`}>
          <div className="response-heading">
            <h3>{responseSent ? "Response sent" : "Suggested response"}</h3>
            {responseSent ? <Status tone="green">Delivered</Status> : null}
          </div>
          <div className="tabs compact-tabs">
            {(["SMS", "Email"] as const).map((item) => (
              <button className={channel === item ? "active" : ""} type="button" key={item} onClick={() => setChannel(item)}>{item}</button>
            ))}
          </div>
          <textarea aria-label="Suggested response" value={message} onChange={(event) => setMessage(event.target.value)} readOnly={responseSent} />
          {responseSent ? (
            <div className="response-success-actions">
              <p>Maya replied: “Yes, 1:30 works great.”</p>
              <button className="button primary" type="button" onClick={() => { setPage("schedule"); notify("Opening the schedule to book Maya"); }}>
                <CalendarCheck2 size={16} /> Schedule appointment
              </button>
            </div>
          ) : (
            <div className="two-actions">
              <button className="button secondary" type="button" onClick={() => notify("Draft is ready to edit")}>Edit draft</button>
              <button
                className="button primary"
                type="button"
                data-testid="approve-response"
                onClick={() => {
                  setResponseSent(true);
                  notify(`${channel} approved and sent to Maya`);
                }}
              >
                <Send size={15} /> Approve &amp; send
              </button>
            </div>
          )}
          <div className="follow-up-line"><Clock3 size={15} /> If no reply, follow up in <strong>2 hours</strong></div>
        </section>
      </aside>
    </div>
  );
}

function InboxScreen({ notify }: { notify: (message: string) => void }) {
  const [selected, setSelected] = useState(0);
  const [draft, setDraft] = useState("");
  const conversations = [
    ["MC", "Maya Collins", "SMS", "Yes, 1:30 works great.", "Now"],
    ["JL", "Jordan Lee", "SMS", "Could you come earlier today?", "18m"],
    ["WD", "Westfield Dental", "Email", "Please send the annual plan.", "1h"],
    ["TP", "Theo Park", "Facebook", "Does the quote include removal?", "3h"],
  ];
  return (
    <div className="inbox-screen page-enter">
      <section className="conversation-list-pane">
        <div className="page-intro compact"><h1>Inbox</h1><p>Email, text, and social messages in one place.</p></div>
        <div className="inbox-filters">
          <label className="search-control"><Search size={16} /><input placeholder="Search conversations" aria-label="Search conversations" /></label>
          <button className="icon-button" type="button" aria-label="Filter conversations"><SlidersHorizontal size={18} /></button>
        </div>
        {conversations.map((item, index) => (
          <button className={`inbox-list-row ${selected === index ? "selected" : ""}`} type="button" key={item[1]} onClick={() => setSelected(index)}>
            <Avatar initials={item[0]} dot={index < 2 ? "red" : undefined} />
            <span><strong>{item[1]}</strong><small>{item[3]}</small></span>
            <span className="conversation-meta"><small>{item[2]}</small><time>{item[4]}</time></span>
          </button>
        ))}
      </section>
      <section className="message-thread">
        <div className="message-thread-header">
          <Avatar initials={conversations[selected][0]} />
          <span><h2>{conversations[selected][1]}</h2><small>{conversations[selected][2]} · Lead details available</small></span>
          <button className="button secondary" type="button" onClick={() => notify("Customer profile opened")}>View customer</button>
        </div>
        <div className="thread-body">
          <div className="thread-date">Today</div>
          <div className="message incoming">Hi, our furnace stopped working this morning. It&apos;s getting cold in the house.<time>9:42 AM</time></div>
          <div className="message outgoing">Hi Maya — we can help with the furnace today. I have a technician available between 1:30 and 3:00 PM. Would that work for you?<time>9:43 AM · Delivered</time></div>
          <div className="message incoming">Yes, 1:30 works great.<time>9:45 AM</time></div>
          <div className="answer-suggestion">
            <Sparkles size={17} />
            <span><strong>Suggested next step</strong><small>Confirm the service address and book the 1:30 PM slot.</small></span>
            <button className="button secondary small-button" type="button" onClick={() => setDraft("Great — I’ll reserve 1:30 PM. Can you confirm the service address is 14 Oak Street?")}>Use draft</button>
          </div>
        </div>
        <div className="message-composer">
          <textarea value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Write a message..." aria-label="Message reply" />
          <div><span className="muted">SMS · Nothing sends without approval</span><button className="button primary" type="button" onClick={() => { if (draft) { notify("Message sent in prototype mode"); setDraft(""); } }}><Send size={15} /> Send</button></div>
        </div>
      </section>
    </div>
  );
}

function CallsScreen({ notify, setPage }: { notify: (message: string) => void; setPage: (page: Page) => void }) {
  const [callbackStarted, setCallbackStarted] = useState(false);
  return (
    <div className="calls-screen page-enter">
      <section className="calls-list-pane">
        <div className="page-intro compact"><h1>Calls</h1><p>Review calls, answers, and next steps.</p></div>
        <div className="call-summary-row"><span><strong>3</strong><small>Missed today</small></span><span><strong>6m</strong><small>Avg. call</small></span></div>
        {[
          ["JL", "Jordan Lee", "Missed call", "18m", "red"],
          ["NP", "Nina Patel", "Answered", "46m", "green"],
          ["RW", "Robert Wu", "Voicemail", "2h", "amber"],
        ].map((call, index) => (
          <button className={`call-row ${index === 0 ? "selected" : ""}`} key={call[1]} type="button">
            <span className={`call-icon ${call[4]}`}><Phone size={18} /></span>
            <span><strong>{call[1]}</strong><small>{call[2]}</small></span>
            <time>{call[3]}</time>
          </button>
        ))}
      </section>
      <section className="call-detail">
        <div className="detail-header call-detail-header">
          <div><h1>Jordan Lee</h1><p>Missed call · 1m 42s · (555) 203-1184</p></div>
          <button className={`button ${callbackStarted ? "secondary" : "primary"}`} type="button" onClick={() => { setCallbackStarted(true); notify("Simulated callback connected"); }}><Phone size={16} /> {callbackStarted ? "Call connected" : "Start callback"}</button>
        </div>
        <div className="call-grid">
          <section className="detail-card transcript-card">
            <div className="section-heading with-link"><h2>Call transcript</h2><Status tone="gray">Auto-transcribed</Status></div>
            <div className="transcript-line"><Avatar initials="JL" /><span><strong>Jordan</strong><p>Hi, my furnace is making a loud rattling noise and I&apos;m worried it might stop working. Is someone available today?</p><time>0:08</time></span></div>
            <div className="transcript-line"><span className="agent-avatar">AI</span><span><strong>ServiceFlow assistant</strong><p>We do have repair appointments today. Is the furnace still producing heat, and is there any burning smell?</p><time>0:24</time></span></div>
            <div className="transcript-line"><Avatar initials="JL" /><span><strong>Jordan</strong><p>It&apos;s still heating and there&apos;s no smell. I&apos;d take anything after 2 PM.</p><time>0:39</time></span></div>
            <div className="transcript-line"><span className="agent-avatar">AI</span><span><strong>ServiceFlow assistant</strong><p>I&apos;ll have the team confirm the earliest available time by text.</p><time>0:58</time></span></div>
          </section>
          <aside className="call-insights">
            <section className="detail-card"><h3>Call summary</h3><p>Furnace is rattling but still heating. No burning smell. Customer wants a same-day repair after 2 PM.</p><div className="detail-facts stacked"><span><small>Intent</small><strong>Book repair</strong></span><span><small>Urgency</small><strong>Same day</strong></span><span><small>Estimated value</small><strong>$620</strong></span></div></section>
            <section className="detail-card"><h3>Questions answered</h3><ul className="checked-list"><li><Check size={15} /> Same-day availability</li><li><Check size={15} /> Safety screening</li><li><Check size={15} /> Service area confirmed</li></ul></section>
            <button className="button primary full" type="button" onClick={() => { setPage("schedule"); notify("Opening today’s schedule for Jordan"); }}><CalendarDays size={16} /> Find an appointment</button>
            <button className="button secondary full" type="button" onClick={() => { setPage("inbox"); notify("SMS follow-up draft created"); }}><MessageSquare size={16} /> Draft a text</button>
          </aside>
        </div>
      </section>
    </div>
  );
}

const scheduleColumns = [
  {
    name: "Sam Rivera",
    events: [
      ["9:00 – 10:00", "System check", "123 Maple St", "9", "1"],
      ["11:00 – 12:00", "AC repair", "456 Oak Ave", "11", "1"],
      ["1:00 – 2:00", "Furnace repair", "789 Pine Rd", "13", "1"],
      ["4:00 – 5:00", "Maintenance visit", "321 Cedar Dr", "16", "1"],
    ],
  },
  {
    name: "Priya Shah",
    events: [
      ["8:30 – 9:30", "Maintenance visit", "321 Cedar Dr", "8.5", "1"],
      ["10:00 – 11:30", "Heat pump install", "654 Spruce Ln", "10", "1.5"],
      ["12:00 – 1:00", "System check", "147 Birch St", "12", "1"],
      ["2:30 – 3:30", "Installation visit", "Cancelled", "14.5", "1"],
      ["4:00 – 5:00", "AC repair", "258 Elm St", "16", "1"],
    ],
  },
  {
    name: "Marcus Chen",
    events: [
      ["9:00 – 10:30", "Heat pump install", "987 Walnut Ave", "9", "1.5"],
      ["12:00 – 1:00", "Furnace repair", "753 Ash Ln", "12", "1"],
      ["3:00 – 4:00", "Maintenance visit", "159 Pinecrest Dr", "15", "1"],
      ["5:00 – 6:00", "System check", "753 Ash Ln", "17", "1"],
    ],
  },
];

function ScheduleScreen({
  slotStage,
  setSlotStage,
  notify,
}: {
  slotStage: "match" | "sent" | "filled";
  setSlotStage: (stage: "match" | "sent" | "filled") => void;
  notify: (message: string) => void;
}) {
  const [candidate, setCandidate] = useState(0);
  const candidates = [
    ["JL", "Jordan Lee", "Furnace repair", "1.8 mi", "Available today", "Best match"],
    ["NP", "Nina Patel", "No cooling", "3.1 mi", "Requested earlier", ""],
    ["WD", "Westfield Dental", "Maintenance", "4.5 mi", "Flexible", ""],
  ];
  return (
    <div className="schedule-screen page-enter">
      <div className="schedule-toolbar">
        <div><button className="icon-button" type="button"><ChevronLeft size={17} /></button><strong>Tuesday, July 22</strong><button className="icon-button" type="button"><ChevronRight size={17} /></button></div>
        <div className="segmented"><button className="active" type="button">Day</button><button type="button">Week</button></div>
        <button className="select-control" type="button">All technicians <ChevronDown size={14} /></button>
        <button className="button primary" type="button" onClick={() => notify("New appointment panel opened")}>New appointment</button>
      </div>
      <div className="schedule-workspace">
        <section className="calendar-grid" aria-label="Day schedule">
          <div className="time-column">
            <div className="tech-head empty" />
            {Array.from({ length: 11 }, (_, index) => <span key={index}>{index + 8 > 12 ? index - 4 : index + 8} {index + 8 >= 12 ? "PM" : "AM"}</span>)}
          </div>
          {scheduleColumns.map((column, columnIndex) => (
            <div className="tech-column" key={column.name}>
              <div className="tech-head"><Users size={16} /> {column.name}</div>
              <div className="column-gridlines" />
              {column.events.map((event) => {
                const cancelled = event[2] === "Cancelled";
                const filled = cancelled && slotStage === "filled";
                return (
                  <div
                    className={`calendar-event ${cancelled ? (filled ? "filled" : "cancelled") : ""}`}
                    key={event[0]}
                    style={{ top: `${48 + (Number(event[3]) - 8) * 62}px`, height: `${Number(event[4]) * 56}px` }}
                  >
                    <small>{event[0]}</small>
                    <strong>{filled ? "Jordan Lee · Furnace repair" : event[1]}</strong>
                    <span>{filled ? "Confirmed" : event[2]}</span>
                  </div>
                );
              })}
            </div>
          ))}
        </section>
        <aside className="fill-opening-panel">
          <div className="page-intro compact"><h1>{slotStage === "filled" ? "Opening filled" : "Fill the 2:30 PM opening"}</h1><p>{slotStage === "filled" ? "Jordan Lee confirmed the appointment." : "3 customers match this time and service area."}</p></div>
          {slotStage === "filled" ? (
            <div className="filled-confirmation" data-testid="opening-filled">
              <span className="success-icon"><Check size={28} /></span>
              <h2>Jordan is confirmed</h2>
              <p>Furnace repair · Today at 2:30 PM<br />Priya Shah · 14 Grove Avenue</p>
              <button className="button secondary full" type="button" onClick={() => setSlotStage("match")}>Reset demo</button>
            </div>
          ) : (
            <>
              <div className="candidate-list">
                {candidates.map((item, index) => (
                  <button className={`candidate-row ${candidate === index ? "selected" : ""}`} type="button" key={item[1]} onClick={() => setCandidate(index)}>
                    <span className="radio-dot">{candidate === index ? <span /> : null}</span>
                    <Avatar initials={item[0]} />
                    <span><strong>{item[1]}</strong><small>{item[2]}</small></span>
                    <span><strong>{item[3]}</strong><small>{item[4]}</small></span>
                    {item[5] ? <Status tone="green">{item[5]}</Status> : null}
                  </button>
                ))}
              </div>
              <section className="outreach-preview">
                <h3>{slotStage === "sent" ? "Outreach sent" : "Outreach preview"}</h3>
                <div className="channel-checks"><span><Check size={13} /> SMS</span><span><Check size={13} /> Email</span></div>
                <p>Hi {candidates[candidate][1].split(" ")[0]} — an earlier appointment opened today at 2:30 PM. Would you like us to reserve it for your {candidates[candidate][2].toLowerCase()}?</p>
                {slotStage === "sent" ? (
                  <div className="sent-confirmation"><CircleCheck size={18} /><span><strong>Delivered</strong><small>Simulate the customer accepting this time.</small></span></div>
                ) : null}
                <div className="two-actions">
                  <button className="button secondary" type="button">Edit message</button>
                  {slotStage === "match" ? (
                    <button className="button primary" type="button" data-testid="send-hold-slot" onClick={() => { setSlotStage("sent"); notify("Outreach sent and slot held for 10 minutes"); }}>Send &amp; hold slot</button>
                  ) : (
                    <button className="button primary" type="button" data-testid="confirm-opening" onClick={() => { setSlotStage("filled"); notify("Jordan confirmed — the 2:30 PM opening is filled"); }}>Simulate confirmation</button>
                  )}
                </div>
              </section>
              <div className="step-line">
                {[["1", "Match customer"], ["2", "Send outreach"], ["3", "Confirm opening"]].map((step, index) => (
                  <span className={index <= (slotStage === "match" ? 0 : 1) ? "active" : ""} key={step[0]}><i>{step[0]}</i><small>{step[1]}</small></span>
                ))}
              </div>
              <p className="approval-note"><Settings size={14} /> Nothing sends without approval.</p>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}

function CampaignsScreen({ approved, setApproved, notify, setPage }: { approved: boolean; setApproved: (value: boolean) => void; notify: (message: string) => void; setPage: (page: Page) => void }) {
  const [preview, setPreview] = useState("Facebook");
  const [copy, setCopy] = useState("No heat? Frostline can help today. Book a local HVAC technician in minutes.");
  return (
    <div className="campaign-screen page-enter">
      <div className="page-heading-row campaign-heading">
        <div className="page-intro compact"><h1>Campaigns</h1><p>Create, approve, and track local advertising.</p></div>
        <button className="button primary" type="button" onClick={() => notify("New campaign workspace opened")}>Create campaign</button>
      </div>
      <div className="tabs page-tabs"><button className="active" type="button">Ads</button><button type="button" onClick={() => setPage("social")}>Social posts</button></div>
      <div className="campaign-workspace">
        <aside className="campaign-list section-frame">
          <div className="section-heading with-link"><h2>Campaigns</h2><button className="icon-button small" type="button"><Plus size={17} /></button></div>
          {[["Emergency Heat Repair", approved ? "Approved" : "Draft", approved ? "green" : "gray"], ["Fall Tune-Up", "Active", "green"], ["Heat Pump Upgrade", "Paused", "amber"]].map((item, index) => (
            <button className={`campaign-list-row ${index === 0 ? "selected" : ""}`} type="button" key={item[0]}><span><strong>{item[0]}</strong><small className={`${item[2]}-text`}>{item[1]}</small></span><ChevronRight size={17} /></button>
          ))}
        </aside>
        <section className="campaign-editor section-frame">
          <div className="editor-title"><h2>Emergency Heat Repair</h2><span><i className={approved ? "green-dot" : "gray-dot"} /> {approved ? "Approved — ready to publish" : "Draft — not published"}</span></div>
          <div className="form-rows">
            <label><span><Radar size={17} /> Objective</span><select defaultValue="calls"><option value="calls">Generate service calls</option></select></label>
            <label><span><Users size={17} /> Audience</span><select defaultValue="homeowners"><option value="homeowners">Homeowners within 15 miles</option></select></label>
            <label><span><DollarSign size={17} /> Budget</span><input defaultValue="$35 / day" /></label>
            <label><span><CalendarDays size={17} /> Schedule</span><input defaultValue="Jul 22, 2025 — Aug 5, 2025" /></label>
            <label><span><Link2 size={17} /> Channels</span><div className="channel-buttons"><button type="button"><Globe2 size={16} /> Facebook</button><button type="button"><Camera size={16} /> Instagram</button></div></label>
            <label><span><FileText size={17} /> Copy</span><textarea value={copy} onChange={(event) => setCopy(event.target.value)} /></label>
            <label><span> Aa &nbsp; Headline</span><input defaultValue="Same-day heating repair" /></label>
            <label><span><ExternalLink size={17} /> Call to action</span><select defaultValue="book"><option value="book">Book now</option></select></label>
          </div>
          <button className="button primary compact-button" type="button" onClick={() => { setCopy("Heating trouble today? Frostline has local technicians ready. Reserve a repair visit in minutes."); notify("A new copy alternative was generated"); }}><Sparkles size={15} /> Generate alternatives</button>
          <div className="connected-line"><Link2 size={14} /> Connected accounts <strong><Globe2 size={14} /> Facebook</strong><Status tone="green">Connected</Status><strong><Camera size={14} /> Instagram</strong><Status tone="green">Connected</Status></div>
        </section>
        <aside className="ad-preview-rail">
          <section className="section-frame ad-preview-card">
            <h2>Ad preview</h2>
            <div className="segmented full"><button className={preview === "Facebook" ? "active" : ""} type="button" onClick={() => setPreview("Facebook")}>Facebook</button><button className={preview === "Instagram" ? "active" : ""} type="button" onClick={() => setPreview("Instagram")}>Instagram</button></div>
            <div className="social-ad">
              <div className="ad-account"><BrandMark /><span><strong>Frostline Heating &amp; Air</strong><small>Sponsored · Public</small></span><MoreVertical size={17} /></div>
              <p>{copy}</p>
              <div className="ad-illustration"><span className="house-roof" /><span className="house-body"><i /><i /></span><span className="thermometer"><i /></span><span className="heat-lines">∿∿∿</span></div>
              <div className="ad-footer"><span><strong>Same-day heating repair</strong><small>Local HVAC experts you can trust.</small></span><button type="button">Book now</button></div>
            </div>
          </section>
          <section className="section-frame checklist-card"><h3>Approval checklist</h3><ul className="checked-list"><li><Check size={14} /> Copy reviewed</li><li><Check size={14} /> Service area confirmed</li><li className={approved ? "" : "unchecked"}>{approved ? <Check size={14} /> : <i />} Budget confirmed</li><li className={approved ? "" : "unchecked"}>{approved ? <Check size={14} /> : <i />} Destination page ready</li></ul></section>
        </aside>
      </div>
      <div className="campaign-footer"><button className="button secondary" type="button" onClick={() => notify("Campaign draft saved")}>Save draft</button><button className="button primary" type="button" data-testid="approve-campaign" onClick={() => { setApproved(true); notify("Campaign approved in prototype mode"); }}><Check size={16} /> {approved ? "Campaign approved" : "Approve campaign"}</button></div>
    </div>
  );
}

function SocialScreen({ scheduled, setScheduled, notify }: { scheduled: boolean; setScheduled: (value: boolean) => void; notify: (message: string) => void }) {
  const [selectedDay, setSelectedDay] = useState(2);
  return (
    <div className="social-screen page-enter">
      <div className="page-heading-row"><div className="page-intro compact"><h1>Social</h1><p>Plan, approve, and manage every account.</p></div><button className="button primary" type="button" onClick={() => notify("New post composer opened")}><Plus size={16} /> Create post</button></div>
      <div className="social-summary"><span><Camera size={18} /><strong>Instagram</strong><Status tone="green">Connected</Status></span><span><Globe2 size={18} /><strong>Facebook</strong><Status tone="green">Connected</Status></span><button className="text-button" type="button">Manage accounts</button></div>
      <div className="social-workspace">
        <section className="content-calendar section-frame">
          <div className="section-heading with-link"><h2>Content calendar</h2><span><button className="icon-button small" type="button"><ChevronLeft size={15} /></button><strong>July 21–27</strong><button className="icon-button small" type="button"><ChevronRight size={15} /></button></span></div>
          <div className="week-grid">
            {["Mon 21", "Tue 22", "Wed 23", "Thu 24", "Fri 25", "Sat 26", "Sun 27"].map((day, index) => (
              <button className={`day-column ${selectedDay === index ? "selected" : ""}`} type="button" key={day} onClick={() => setSelectedDay(index)}><strong>{day}</strong>{index === 0 ? <span className="post-block published">Maintenance tips<small>Published · 9 AM</small></span> : null}{index === 2 ? <span className={`post-block ${scheduled ? "scheduled" : "draft"}`}>Beat the heat<small>{scheduled ? "Scheduled · 11 AM" : "Draft"}</small></span> : null}{index === 4 ? <span className="post-block draft">Weekend reminder<small>Draft</small></span> : null}</button>
            ))}
          </div>
        </section>
        <aside className="social-composer section-frame">
          <div className="editor-title"><h2>Beat the heat</h2><Status tone={scheduled ? "green" : "gray"}>{scheduled ? "Scheduled" : "Draft"}</Status></div>
          <label className="field-label">Channels<div className="channel-buttons"><button type="button"><Camera size={16} /> Instagram</button><button type="button"><Globe2 size={16} /> Facebook</button></div></label>
          <label className="field-label">Post copy<textarea defaultValue="A small tune-up now can prevent a big breakdown later. Frostline’s local HVAC team has appointments available this week." /></label>
          <div className="social-post-preview"><span className="preview-pattern"><i /><i /><i /></span><div><BrandMark /><strong>Keep comfort running.</strong><small>Seasonal HVAC maintenance</small></div></div>
          <label className="field-label">Publish time<input defaultValue="Wednesday, July 23 · 11:00 AM" /></label>
          <div className="two-actions"><button className="button secondary" type="button" onClick={() => notify("Social draft saved")}>Save draft</button><button className="button primary" type="button" onClick={() => { setScheduled(true); notify("Post approved and scheduled"); }}><CalendarCheck2 size={15} /> {scheduled ? "Scheduled" : "Approve & schedule"}</button></div>
          <p className="approval-note"><Settings size={14} /> Public posts require approval.</p>
        </aside>
      </div>
    </div>
  );
}

function PresenceScreen({ approved, setApproved, notify }: { approved: boolean; setApproved: (value: boolean) => void; notify: (message: string) => void }) {
  const tasks = [
    ["Add “emergency heating repair” to the service page", "High", "10 min", approved ? "Approved" : "Ready to review"],
    ["Update Saturday hours on two listings", "High", "5 min", "Needs approval"],
    ["Reply to three new customer reviews", "Medium", "8 min", "Drafts ready"],
    ["Add Westfield service-area page", "Medium", "20 min", "Not started"],
    ["Improve homepage title and description", "Medium", "10 min", "Ready to review"],
  ];
  return (
    <div className="presence-screen page-enter">
      <div className="page-heading-row"><div className="page-intro compact"><h1>Online presence</h1><p>Keep Frostline accurate, trusted, and easy to find.</p></div><button className="button primary" type="button" onClick={() => notify("5 recommendations are ready to review")}>Review recommendations</button></div>
      <div className="metrics-row presence-metrics"><Metric icon={Search} label="Search visibility" value="74 / 100" detail="6 points this month" /><Metric icon={MapPin} label="Listings accurate" value="8 / 10" detail="2 need updates" /><Metric icon={Star} label="Reviews" value="4.7" detail="128 total" /><Metric icon={CircleCheck} label="Site health" value="86 / 100" detail="Healthy" /></div>
      <div className="presence-workspace">
        <section className="presence-primary">
          <div className="section-frame recommendations-table">
            <div className="section-heading with-link"><h2>Recommended improvements</h2><button className="select-control" type="button">All tasks <ChevronDown size={14} /></button></div>
            <div className="recommendation-head table-header"><span>Task</span><span>Impact</span><span>Effort</span><span>Status</span></div>
            {tasks.map((task, index) => <button className={`recommendation-row ${index === 0 ? "selected" : ""}`} type="button" key={task[0]}><span><strong>{task[0]}</strong></span><Status tone={task[1] === "High" ? "red" : "amber"}>{task[1]}</Status><span>{task[2]}</span><span>{task[3]}</span><ChevronRight size={16} /></button>)}
          </div>
          <div className="section-frame listings-table"><div className="section-heading"><h2>Listings</h2></div>{[["Google Business Profile", "Accurate", "green"], ["Bing Places", "Accurate", "green"], ["Apple Business Connect", "Needs update", "amber"], ["Yelp", "Needs update", "amber"]].map((item) => <button className="listing-row" type="button" key={item[0]}><Globe2 size={17} /><strong>{item[0]}</strong><Status tone={item[2]}>{item[1]}</Status><ChevronRight size={16} /></button>)}</div>
        </section>
        <aside className="presence-detail">
          <section className="section-frame seo-editor"><div className="editor-title"><h2>Service page recommendation</h2><Status tone={approved ? "green" : "gray"}>{approved ? "Approved" : "Ready to review"}</Status></div><label className="field-label">Before<textarea readOnly defaultValue="Heating repair services for local homes." /></label><label className="field-label">Suggested<textarea readOnly defaultValue="Emergency heating repair in Westfield with same-day appointments from local HVAC technicians." /></label><p className="reason-line"><Sparkles size={16} /> Matches a common local search and clearly states location and availability.</p><div className="two-actions"><button className="button secondary" type="button">Edit suggestion</button><button className="button primary" type="button" onClick={() => { setApproved(true); notify("SEO recommendation approved in prototype mode"); }}><Check size={15} /> {approved ? "Approved" : "Approve change"}</button></div></section>
          <section className="search-preview section-frame"><small>LOCAL SEARCH PREVIEW</small><div className="search-query"><Search size={15} /> heating repair near me</div><div className="search-result"><strong>Frostline Heating &amp; Air</strong><span>4.7 ★ · HVAC contractor · Westfield</span><p>Emergency heating repair with same-day appointments from local technicians.</p></div></section>
          <p className="prototype-note">Recommendations are simulated for this prototype.</p>
        </aside>
      </div>
    </div>
  );
}

function SettingsScreen({ notify }: { notify: (message: string) => void }) {
  const [tab, setTab] = useState("Knowledge");
  return (
    <div className="settings-screen page-enter">
      <div className="page-intro compact"><h1>Settings</h1><p>Teach ServiceFlow how Frostline operates.</p></div>
      <div className="settings-layout">
        <aside className="settings-tabs">{["Business profile", "Services", "Knowledge", "Automations", "Team", "Integrations"].map((item) => <button className={tab === item ? "active" : ""} type="button" key={item} onClick={() => setTab(item)}>{item}<ChevronRight size={15} /></button>)}</aside>
        <section className="settings-content section-frame">
          <div className="editor-title"><div><h2>{tab}</h2><p>{tab === "Knowledge" ? "Answers used across calls, email, text, and social messages." : "Prototype configuration for this area."}</p></div><button className="button primary" type="button" onClick={() => notify(`${tab} settings saved`)}>Save changes</button></div>
          {tab === "Knowledge" ? (
            <>
              <div className="knowledge-status"><span className="success-icon small"><Check size={17} /></span><span><strong>24 questions covered</strong><small>Last reviewed today · All answers require approval before public use</small></span></div>
              <div className="faq-list">
                {[
                  ["Do you offer same-day service?", "Yes. Same-day availability depends on technician capacity and service area."],
                  ["What areas do you serve?", "Westfield and surrounding communities within approximately 15 miles."],
                  ["Do you charge a diagnostic fee?", "A $79 diagnostic fee applies and is credited toward approved repairs."],
                  ["What should I do if I smell gas?", "Leave the property immediately and call the gas utility or emergency services. Frostline does not handle active gas leaks."],
                ].map((faq) => <button className="faq-row" type="button" key={faq[0]}><span><strong>{faq[0]}</strong><small>{faq[1]}</small></span><ChevronRight size={17} /></button>)}
              </div>
              <button className="button secondary" type="button" onClick={() => notify("New FAQ editor opened")}><Plus size={15} /> Add a question</button>
            </>
          ) : (
            <div className="settings-placeholder"><Settings size={28} /><h3>{tab} controls</h3><p>This click-through keeps configuration local and simulated. No accounts or APIs are connected.</p><button className="button secondary" type="button" onClick={() => notify(`${tab} demo panel opened`)}>Open demo controls</button></div>
          )}
        </section>
      </div>
    </div>
  );
}

function BookingExperience({ onBack, notify, toast }: { onBack: () => void; notify: (message: string) => void; toast: string }) {
  const [step, setStep] = useState(1);
  const [service, setService] = useState("No heat");
  const [urgency, setUrgency] = useState("Today");
  const [time, setTime] = useState("1:30–3:00 PM");
  const total = 4;
  return (
    <div className="booking-page">
      <header className="booking-header"><div className="sidebar-brand"><BrandMark /><strong>Frostline Heating &amp; Air</strong></div><button className="button subtle" type="button" onClick={onBack}><ArrowLeft size={15} /> Back to dashboard</button></header>
      <main className="booking-main">
        {step < total ? <div className="booking-progress"><span style={{ width: `${(step / total) * 100}%` }} /><small>Step {step} of {total}</small></div> : null}
        {step === 1 ? <section className="booking-panel"><div className="booking-copy"><small>REQUEST SERVICE</small><h1>How can we help?</h1><p>Tell us what&apos;s happening and we&apos;ll find the right technician.</p></div><div className="service-options">{[["No heat", "Furnace or heat is not working", Wrench], ["No cooling", "AC is not cooling the home", Home], ["Strange noise", "Equipment is making unusual sounds", CircleAlert], ["Maintenance", "Routine tune-up or system check", CalendarCheck2]].map(([name, description, Icon]) => { const ServiceIcon = Icon as LucideIcon; return <button className={service === name ? "selected" : ""} type="button" key={name as string} onClick={() => setService(name as string)}><ServiceIcon size={21} /><span><strong>{name as string}</strong><small>{description as string}</small></span>{service === name ? <Check size={17} /> : null}</button>; })}</div><button className="button primary booking-next" type="button" onClick={() => setStep(2)}>Continue <ChevronRight size={16} /></button></section> : null}
        {step === 2 ? <section className="booking-panel"><div className="booking-copy"><small>URGENCY</small><h1>When do you need help?</h1><p>Choose what best describes your situation.</p></div><div className="urgency-options">{[["Emergency", "Safety concern or extreme temperatures"], ["Today", "As soon as a technician is available"], ["This week", "Flexible over the next few days"]].map((item) => <button className={urgency === item[0] ? "selected" : ""} type="button" key={item[0]} onClick={() => setUrgency(item[0])}><span><strong>{item[0]}</strong><small>{item[1]}</small></span>{urgency === item[0] ? <Check size={17} /> : null}</button>)}</div><div className="booking-nav"><button className="button secondary" type="button" onClick={() => setStep(1)}>Back</button><button className="button primary" type="button" onClick={() => setStep(3)}>Continue <ChevronRight size={16} /></button></div></section> : null}
        {step === 3 ? <section className="booking-panel wide-booking"><div className="booking-copy"><small>DETAILS &amp; AVAILABILITY</small><h1>Where and when?</h1><p>These details stay inside this prototype.</p></div><div className="booking-form"><label>Full name<input defaultValue="Maya Collins" /></label><label>Mobile number<input defaultValue="(555) 867-5309" /></label><label className="wide">Service address<input defaultValue="14 Oak Street, Westfield" /></label><label className="wide">Tell us more<textarea defaultValue="The furnace stopped this morning. The thermostat reads 68°F." /></label></div><h3>Available today</h3><div className="time-options">{["1:30–3:00 PM", "3:00–4:30 PM", "4:30–6:00 PM"].map((slot) => <button className={time === slot ? "selected" : ""} type="button" key={slot} onClick={() => setTime(slot)}>{slot}{time === slot ? <Check size={15} /> : null}</button>)}</div><div className="booking-nav"><button className="button secondary" type="button" onClick={() => setStep(2)}>Back</button><button className="button primary" type="button" data-testid="submit-booking" onClick={() => { setStep(4); notify("Service request submitted in prototype mode"); }}>Request appointment</button></div></section> : null}
        {step === 4 ? <section className="booking-panel booking-success" data-testid="booking-success"><span className="success-icon"><Check size={30} /></span><small>REQUEST RECEIVED</small><h1>You&apos;re on the schedule.</h1><p>Frostline received your {service.toLowerCase()} request for {urgency.toLowerCase()}. We&apos;ll text you shortly to confirm the {time} arrival window.</p><div className="booking-summary"><span><small>Service</small><strong>{service}</strong></span><span><small>Preferred time</small><strong>{time}</strong></span><span><small>Address</small><strong>14 Oak Street</strong></span></div><button className="button primary" type="button" onClick={onBack}>Return to ServiceFlow</button><button className="text-button" type="button" onClick={() => setStep(1)}>Start over</button></section> : null}
      </main>
      <footer className="booking-footer"><span>Frostline Heating &amp; Air · Westfield</span><span>Prototype — no request will be sent</span></footer>
      {toast ? <div className="toast" role="status"><CircleCheck size={18} /> {toast}</div> : null}
    </div>
  );
}
