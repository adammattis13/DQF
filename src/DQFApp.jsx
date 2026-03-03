import { useState, useEffect, useRef } from "react";

const TIERS = [
  {
    id: 0, name: "Tier 0: Staffing", color: "#64748b", bg: "#f1f5f9",
    desc: "Direct resource fulfillment against an open requisition.",
    buyer: "Hiring Manager / Talent Acquisition", motion: "Transactional / Reactive",
    cycle: "Days to 2 weeks", value: "Speed, availability, rate",
    entry: "Req number, JD, bill rate",
    criteria: ["Open req or forecasted need", "Defined role / skill set", "Rate budget established", "Hiring authority identified"],
    routing: { owner: "Staffing Delivery Team", ba: "None required", sa: "None required" },
  },
  {
    id: 1, name: "Tier 1: Support Execution", color: "#2563eb", bg: "#eff6ff",
    desc: "Managed resource delivery against a defined scope with light governance.",
    buyer: "Director / Program Manager", motion: "Consultative / Light SOW",
    cycle: "2–6 weeks", value: "Reliability, team cohesion, delivery track record",
    entry: "SOW interest, team lift request",
    criteria: ["Defined scope or workstream", "PM or delivery lead identified", "Multi-resource or team model", "SOW or outcome-based billing acceptable"],
    routing: { owner: "Delivery + Account Exec", ba: "Optional: light scope review", sa: "None required" },
  },
  {
    id: 2, name: "Tier 2: Managed Services", color: "#d97706", bg: "#fffbeb",
    desc: "Ongoing delivery of a defined service with TSG accountability for outcomes and SLAs.",
    buyer: "VP / CTO / COO", motion: "Strategic / Outcome-based",
    cycle: "6–16 weeks", value: "Cost certainty, operational reliability, SLA performance",
    entry: "Pain around current operations, outsourcing conversation",
    criteria: ["Defined service or function to be transferred", "Executive sponsor identifiable", "Baseline metrics or SLA tolerance exists", "Multi-year commitment likely", "TCO conversation is possible"],
    routing: { owner: "Account Exec + BA", ba: "BA Discovery (Outcomes + Baseline)", sa: "Post-discovery, SA architects solution" },
  },
  {
    id: 3, name: "Tier 3: Consulting", color: "#dc2626", bg: "#fef2f2",
    desc: "Advisory and modernization engagements where TSG defines the problem and guides execution.",
    buyer: "C-Suite / SVP / Business Owner", motion: "Advisory / Problem-led",
    cycle: "8–24 weeks", value: "Strategic insight, trusted advisor, modernization outcomes",
    entry: "Business problem, strategic initiative, modernization language",
    criteria: ["Business problem is named but solution is unclear", "C-suite or senior business sponsor engaged", "Budget is conceptual or tied to initiative", "Willingness to undergo discovery", "Strategic initiative language present"],
    routing: { owner: "Account Exec + BA", ba: "Full BA Engagement (Problem Definition, Outcomes Framing, Stakeholder Mapping)", sa: "Deferred until BA completes Phase 1" },
  },
];

const DIMENSIONS = [
  { id: "q1", label: "Problem Clarity", question: "How well-defined is the client's problem or need?",
    options: [
      { score: 1, label: "Role/req defined", tier: "Tier 0" },
      { score: 2, label: "Workstream scoped", tier: "Tier 1" },
      { score: 3, label: "Operational pain named", tier: "Tier 2" },
      { score: 4, label: "Strategic problem framed but solution unknown", tier: "Tier 3" },
    ]},
  { id: "q2", label: "Buyer Identity", question: "Who is buying and at what level of the org?",
    options: [
      { score: 1, label: "Hiring manager", tier: "Tier 0" },
      { score: 2, label: "IT Director / PM", tier: "Tier 1" },
      { score: 3, label: "VP / CTO", tier: "Tier 2" },
      { score: 4, label: "C-suite / SVP with business ownership", tier: "Tier 3" },
    ]},
  { id: "q3", label: "Budget Signal", question: "What budget signal exists and how is it structured?",
    options: [
      { score: 1, label: "Bill rate known", tier: "Tier 0" },
      { score: 2, label: "SOW budget range", tier: "Tier 1" },
      { score: 3, label: "OpEx envelope or baseline", tier: "Tier 2" },
      { score: 4, label: "Initiative/program budget or conceptual", tier: "Tier 3" },
    ]},
  { id: "q4", label: "Decision Process", question: "Is the decision process understood and navigable?",
    options: [
      { score: 1, label: "Straightforward approval", tier: "Tier 0/1" },
      { score: 2, label: "Straightforward approval (multi-step)", tier: "Tier 0/1" },
      { score: 3, label: "Procurement / RFP process", tier: "Tier 2" },
      { score: 4, label: "Steering committee or board involvement", tier: "Tier 3" },
    ]},
  { id: "q5", label: "Timeline & Urgency", question: "What drives the timeline and how real is it?",
    options: [
      { score: 1, label: "No urgency / Internal preference", tier: "Low" },
      { score: 2, label: "Internal preference with some pressure", tier: "Moderate" },
      { score: 3, label: "External driver with flexibility", tier: "High" },
      { score: 4, label: "Hard external deadline (regulatory, launch, board)", tier: "Critical" },
    ]},
  { id: "q6", label: "Competitive Landscape", question: "Who else is competing for this, and why?",
    options: [
      { score: 1, label: "Commodity competition on rate/speed", tier: "Tier 0" },
      { score: 2, label: "Several vendors, price-driven", tier: "Tier 1" },
      { score: 3, label: "Narrow field, relationships matter", tier: "Tier 2" },
      { score: 4, label: "Narrow field, methodology and insight matter", tier: "Tier 3" },
    ]},
  { id: "q7", label: "Outcome Definition", question: "Has the client articulated what success looks like?",
    options: [
      { score: 1, label: "Filled seat", tier: "Tier 0" },
      { score: 2, label: "Delivered sprint / phase", tier: "Tier 1" },
      { score: 3, label: "SLA met, cost reduced", tier: "Tier 2" },
      { score: 4, label: "Business KPI moved, capability built", tier: "Tier 3" },
    ]},
  { id: "q8", label: "Champion Presence", question: "Is there a named internal advocate sponsoring TSG?",
    options: [
      { score: 1, label: "Working-level contact only", tier: "Low influence" },
      { score: 2, label: "Manager-level advocate", tier: "Moderate" },
      { score: 3, label: "Director/VP champion", tier: "Strong" },
      { score: 4, label: "C-suite sponsor actively engaged", tier: "Executive" },
    ]},
];

const DHS_DIMENSIONS = [
  { id: "dhs1", label: "Buyer Engagement", weight: 0.25,
    options: [
      { score: 1, label: "No confirmed contact" },
      { score: 2, label: "Working-level only" },
      { score: 3, label: "Director/VP engaged" },
      { score: 4, label: "C-suite sponsor active" },
    ]},
  { id: "dhs2", label: "Problem & Outcome Clarity", weight: 0.25,
    options: [
      { score: 1, label: "Vague need" },
      { score: 2, label: "Problem named" },
      { score: 3, label: "Outcomes drafted" },
      { score: 4, label: "Outcomes approved by sponsor" },
    ]},
  { id: "dhs3", label: "Budget Confidence", weight: 0.20,
    options: [
      { score: 1, label: "No signal" },
      { score: 2, label: "Verbal range only" },
      { score: 3, label: "Written indication or PO intent" },
      { score: 4, label: "Budget confirmed and allocated" },
    ]},
  { id: "dhs4", label: "Timeline Reality", weight: 0.15,
    options: [
      { score: 1, label: "No urgency" },
      { score: 2, label: "Internal preference" },
      { score: 3, label: "External driver with flexibility" },
      { score: 4, label: "Hard external deadline with consequences" },
    ]},
  { id: "dhs5", label: "Competitive Position", weight: 0.15,
    options: [
      { score: 1, label: "No differentiation" },
      { score: 2, label: "One of several considered" },
      { score: 3, label: "Preferred vendor" },
      { score: 4, label: "Sole-sourced or incumbent with expansion" },
    ]},
];

const BA_TRIGGERS = [
  { id: "T1", label: "C-Suite or SVP Buyer", desc: "Primary buyer at C-level or Senior VP." },
  { id: "T2", label: "Undefined Solution Space", desc: "Problem articulated but solution unclear. Transformation/modernization language present." },
  { id: "T3", label: "Cross-Functional Impact", desc: "Engagement touches 2+ business functions or requires cross-silo alignment." },
  { id: "T4", label: "Strategic Initiative Tie", desc: "Linked to digital transformation, cloud migration, ERP modernization, etc." },
  { id: "T5", label: "Budget Is Conceptual", desc: "Budget tied to initiative/program, not headcount." },
  { id: "T6", label: "Competitive Differentiation Needed", desc: "Must differentiate on approach/methodology, not price." },
  { id: "T7", label: "Existing Client Upsell (Tier 0→2/3)", desc: "Current staffing client showing strategic need indicators." },
];

const GUARDRAILS = [
  { id: "GR1", label: "No Named Buyer", rule: "Deal cannot advance past Stage 1 without a named individual with budgetary influence." },
  { id: "GR2", label: "No Solution Before Discovery (Tier 3)", rule: "Tier 3 proposal cannot be issued without completed Problem Definition Brief and documented outcomes." },
  { id: "GR3", label: "Tier Inflation Prohibited", rule: "Staffing deal cannot be reported as Tier 2/3 to inflate pipeline value." },
  { id: "GR4", label: "BA Capacity Protection", rule: "BA resources limited to 4 active discovery engagements without BA approval." },
  { id: "GR5", label: "Verbal-Only Budget", rule: "Verbal-only budget deals cannot exceed Stage 2 without written funding indication." },
];

const PIPELINE_STAGES = [
  { id: 1, name: "Identified", reqs: ["Tier classification completed", "Named buyer identified", "Problem or need stated"] },
  { id: 2, name: "Qualified", reqs: ["CQF score completed with evidence", "BA/SA routing decision documented", "Champion named and verified", "Budget signal confirmed"] },
  { id: 3, name: "Discovery Active", reqs: ["Discovery meeting scheduled/completed", "Stakeholder map drafted", "Tier assignment confirmed post-discovery", "BA engagement commenced (if Tier 2/3)"] },
  { id: 4, name: "Solution / Proposal", reqs: ["Problem Definition Brief approved (Tier 2/3)", "Outcomes defined and accepted", "SA engaged (if applicable)", "Competitive stance documented"] },
  { id: 5, name: "Commercial", reqs: ["Proposal delivered and acknowledged", "Decision process mapped", "Legal/procurement path clear", "Verbal commitment or shortlist confirmed"] },
];

const DISCOVERY_PHASES = [
  { id: 1, name: "Problem Framing", objective: "Define the business problem with precision.",
    entry: "Named executive sponsor, willingness to engage, Tier 2/3 CQF score.",
    activities: ["Executive intake conversation (45–60 min)", "Stakeholder influence mapping", "Current state hypothesis", "Problem Definition Brief (draft)"] },
  { id: 2, name: "Outcomes Definition", objective: "Co-create measurable outcomes with the client sponsor.",
    entry: "Completed Problem Framing phase.",
    activities: ["Outcomes workshop (60–90 min)", "Current vs. desired state mapping", "Success metric identification", "Outcomes Map artifact"] },
  { id: 3, name: "Solution Hypothesis", objective: "Bridge from outcomes to a credible solution hypothesis.",
    entry: "Approved Outcomes Map. SA joins engagement.",
    activities: ["Capability gap analysis", "Make/buy/partner assessment", "Solution Architecture handoff meeting", "Solution Options Brief (2-3 alternatives)"] },
  { id: 4, name: "Commercial Alignment", objective: "Translate discovery into a commercial structure.",
    entry: "Solution hypothesis validated.",
    activities: ["Engagement model recommendation", "Phased delivery plan", "Proposal development (AE + BA + SA)", "Executive presentation and walkthrough"] },
];

// --- UI Components ---

function ScoreOption({ option, selected, onSelect }) {
  return (
    <button
      onClick={() => onSelect(option.score)}
      style={{
        display: "flex", alignItems: "center", gap: 12, padding: "12px 16px",
        border: selected ? "2px solid #1a1a2e" : "1px solid #e2e2e8",
        borderRadius: 10, background: selected ? "#1a1a2e" : "#fff",
        color: selected ? "#fff" : "#1a1a2e", cursor: "pointer", width: "100%",
        transition: "all 0.2s ease", textAlign: "left",
      }}
    >
      <span style={{
        display: "inline-flex", alignItems: "center", justifyContent: "center",
        width: 28, height: 28, borderRadius: "50%", flexShrink: 0,
        background: selected ? "#e8c547" : "#f0f0f5", color: selected ? "#1a1a2e" : "#888",
        fontWeight: 700, fontSize: 13,
      }}>{option.score}</span>
      <span style={{ flex: 1, fontSize: 14, lineHeight: 1.4 }}>{option.label}</span>
      {option.tier && <span style={{ fontSize: 11, opacity: 0.6, whiteSpace: "nowrap" }}>{option.tier}</span>}
    </button>
  );
}

function TierCard({ tier, active }) {
  return (
    <div style={{
      padding: "20px 24px", borderRadius: 14, border: `2px solid ${active ? tier.color : "#e2e2e8"}`,
      background: active ? tier.bg : "#fafafa", transition: "all 0.3s ease",
      opacity: active ? 1 : 0.5, transform: active ? "scale(1)" : "scale(0.97)",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
        <div style={{ width: 10, height: 10, borderRadius: "50%", background: tier.color }} />
        <span style={{ fontWeight: 700, fontSize: 16, color: tier.color }}>{tier.name}</span>
      </div>
      <p style={{ fontSize: 13, color: "#555", margin: "0 0 12px", lineHeight: 1.5 }}>{tier.desc}</p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px 20px", fontSize: 12 }}>
        <div><strong>Buyer:</strong> {tier.buyer}</div>
        <div><strong>Motion:</strong> {tier.motion}</div>
        <div><strong>Cycle:</strong> {tier.cycle}</div>
        <div><strong>Value:</strong> {tier.value}</div>
      </div>
    </div>
  );
}

function ProgressBar({ current, total }) {
  return (
    <div style={{ display: "flex", gap: 4, width: "100%" }}>
      {Array.from({ length: total }).map((_, i) => (
        <div key={i} style={{
          flex: 1, height: 4, borderRadius: 2,
          background: i < current ? "#e8c547" : i === current ? "#1a1a2e" : "#e2e2e8",
          transition: "background 0.3s ease",
        }} />
      ))}
    </div>
  );
}

// --- VIEWS ---

const VIEWS = ["qualify", "health", "pipeline", "discovery", "guardrails", "reference"];

export default function DQFApp() {
  const [view, setView] = useState("qualify");
  const [scores, setScores] = useState({});
  const [currentQ, setCurrentQ] = useState(0);
  const [dhsScores, setDhsScores] = useState({});
  const [baTriggers, setBaTriggers] = useState({});
  const [stageChecks, setStageChecks] = useState({});
  const [dealName, setDealName] = useState("");
  const [showResults, setShowResults] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);

  const totalScore = Object.values(scores).reduce((a, b) => a + b, 0);
  const assignedTier = totalScore <= 8 ? 0 : totalScore <= 16 ? 1 : totalScore <= 24 ? 2 : 3;

  const dhsTotal = DHS_DIMENSIONS.reduce((acc, d) => acc + (dhsScores[d.id] || 0) * d.weight, 0);
  const dhsCategory = dhsTotal >= 3.2 ? { label: "Commit", color: "#16a34a", prob: "90%+" }
    : dhsTotal >= 2.4 ? { label: "Best Case", color: "#2563eb", prob: "50–70%" }
    : dhsTotal >= 1.6 ? { label: "Pipeline", color: "#d97706", prob: "20–40%" }
    : { label: "Watch / Qualify Out", color: "#dc2626", prob: "< 20%" };

  const allAnswered = Object.keys(scores).length === 8;

  function resetQualification() {
    setScores({}); setCurrentQ(0); setShowResults(false); setDealName("");
    setBaTriggers({}); setStageChecks({});
  }

  const navItems = [
    { id: "qualify", icon: "◆", label: "Qualify" },
    { id: "health", icon: "♥", label: "Deal Health" },
    { id: "pipeline", icon: "▸", label: "Pipeline" },
    { id: "discovery", icon: "◎", label: "Discovery" },
    { id: "guardrails", icon: "⚑", label: "Guardrails" },
    { id: "reference", icon: "≡", label: "Reference" },
  ];

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "'DM Sans', 'Segoe UI', sans-serif", background: "#f5f4f0", color: "#1a1a2e" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Playfair+Display:wght@700;900&display=swap" rel="stylesheet" />

      {/* Sidebar */}
      <nav style={{
        width: 220, background: "#1a1a2e", color: "#fff", padding: "28px 0", flexShrink: 0,
        display: "flex", flexDirection: "column", position: "sticky", top: 0, height: "100vh",
      }}>
        <div style={{ padding: "0 24px 28px", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", opacity: 0.5, marginBottom: 4 }}>TSG</div>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, fontWeight: 900, lineHeight: 1.2 }}>Deal<br/>Qualification</div>
        </div>
        <div style={{ padding: "16px 12px", flex: 1 }}>
          {navItems.map(n => (
            <button key={n.id} onClick={() => { setView(n.id); setMobileNav(false); }} style={{
              display: "flex", alignItems: "center", gap: 12, width: "100%",
              padding: "10px 12px", border: "none", borderRadius: 8, cursor: "pointer",
              background: view === n.id ? "rgba(232,197,71,0.15)" : "transparent",
              color: view === n.id ? "#e8c547" : "rgba(255,255,255,0.5)",
              fontSize: 13, fontWeight: view === n.id ? 700 : 400,
              transition: "all 0.2s", marginBottom: 2, textAlign: "left",
            }}>
              <span style={{ fontSize: 16, width: 20, textAlign: "center" }}>{n.icon}</span>
              {n.label}
            </button>
          ))}
        </div>
        <div style={{ padding: "16px 24px", borderTop: "1px solid rgba(255,255,255,0.08)", fontSize: 10, opacity: 0.3, lineHeight: 1.5 }}>
          Business Architecture<br/>& Modernization
        </div>
      </nav>

      {/* Main Content */}
      <main style={{ flex: 1, padding: "40px 48px", maxWidth: 880, overflowY: "auto" }}>

        {/* QUALIFY VIEW */}
        {view === "qualify" && !showResults && (
          <div>
            <div style={{ marginBottom: 32 }}>
              <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 32, fontWeight: 900, margin: "0 0 8px" }}>
                Core Qualification Framework
              </h1>
              <p style={{ fontSize: 14, color: "#666", margin: 0 }}>Score each dimension to determine tier assignment and engagement routing.</p>
            </div>

            <div style={{ marginBottom: 28 }}>
              <input
                type="text" placeholder="Deal / Opportunity Name" value={dealName}
                onChange={e => setDealName(e.target.value)}
                style={{
                  width: "100%", padding: "14px 18px", border: "1px solid #ddd", borderRadius: 10,
                  fontSize: 15, fontWeight: 500, background: "#fff", outline: "none", boxSizing: "border-box",
                }}
              />
            </div>

            <ProgressBar current={Object.keys(scores).length} total={8} />
            <div style={{ fontSize: 12, color: "#999", margin: "8px 0 24px", display: "flex", justifyContent: "space-between" }}>
              <span>{Object.keys(scores).length} of 8 scored</span>
              {totalScore > 0 && <span>Running total: <strong>{totalScore}</strong></span>}
            </div>

            {DIMENSIONS.map((dim, idx) => (
              <div key={dim.id} style={{
                marginBottom: 20, padding: 24, borderRadius: 14, background: "#fff",
                border: idx === currentQ && !scores[dim.id] ? "2px solid #1a1a2e" : "1px solid #e8e8ec",
                boxShadow: idx === currentQ && !scores[dim.id] ? "0 4px 20px rgba(0,0,0,0.06)" : "none",
                transition: "all 0.3s ease",
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                  <span style={{
                    display: "inline-flex", alignItems: "center", justifyContent: "center",
                    width: 32, height: 32, borderRadius: 8,
                    background: scores[dim.id] ? "#1a1a2e" : "#f0f0f5",
                    color: scores[dim.id] ? "#e8c547" : "#888",
                    fontWeight: 700, fontSize: 13,
                  }}>Q{idx + 1}</span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>{dim.label}</div>
                    <div style={{ fontSize: 13, color: "#666" }}>{dim.question}</div>
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  {dim.options.map(opt => (
                    <ScoreOption key={opt.score} option={opt} selected={scores[dim.id] === opt.score}
                      onSelect={(s) => {
                        setScores(prev => ({ ...prev, [dim.id]: s }));
                        if (idx < 7 && !scores[DIMENSIONS[idx + 1]?.id]) setCurrentQ(idx + 1);
                      }}
                    />
                  ))}
                </div>
              </div>
            ))}

            {allAnswered && (
              <button onClick={() => setShowResults(true)} style={{
                width: "100%", padding: 18, border: "none", borderRadius: 12,
                background: "#1a1a2e", color: "#e8c547", fontSize: 16, fontWeight: 700,
                cursor: "pointer", marginTop: 12, transition: "transform 0.2s",
              }}>
                View Results & Routing →
              </button>
            )}
          </div>
        )}

        {view === "qualify" && showResults && (
          <div>
            <button onClick={resetQualification} style={{
              background: "none", border: "none", color: "#888", cursor: "pointer",
              fontSize: 13, padding: 0, marginBottom: 20, display: "flex", alignItems: "center", gap: 6,
            }}>← Start New Qualification</button>

            <div style={{
              padding: 32, borderRadius: 16, background: TIERS[assignedTier].bg,
              border: `2px solid ${TIERS[assignedTier].color}`, marginBottom: 32,
            }}>
              <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", color: TIERS[assignedTier].color, marginBottom: 8 }}>
                Qualification Result
              </div>
              {dealName && <div style={{ fontSize: 14, color: "#666", marginBottom: 4 }}>{dealName}</div>}
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 36, fontWeight: 900, margin: "0 0 8px", color: TIERS[assignedTier].color }}>
                {TIERS[assignedTier].name}
              </h2>
              <div style={{ fontSize: 48, fontWeight: 900, color: TIERS[assignedTier].color, opacity: 0.2, position: "relative", marginTop: -20, textAlign: "right" }}>
                {totalScore}/32
              </div>
              <p style={{ fontSize: 14, color: "#555", margin: "12px 0 0" }}>{TIERS[assignedTier].desc}</p>
            </div>

            {/* Score breakdown */}
            <div style={{ marginBottom: 32 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Score Breakdown</h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                {DIMENSIONS.map((dim, idx) => (
                  <div key={dim.id} style={{
                    display: "flex", alignItems: "center", gap: 12, padding: "12px 16px",
                    background: "#fff", borderRadius: 10, border: "1px solid #e8e8ec",
                  }}>
                    <span style={{
                      width: 36, height: 36, borderRadius: 8, display: "flex", alignItems: "center",
                      justifyContent: "center", fontWeight: 700, fontSize: 18,
                      background: scores[dim.id] >= 3 ? "#1a1a2e" : "#f0f0f5",
                      color: scores[dim.id] >= 3 ? "#e8c547" : "#666",
                    }}>{scores[dim.id]}</span>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{dim.label}</div>
                      <div style={{ fontSize: 11, color: "#999" }}>{dim.options.find(o => o.score === scores[dim.id])?.label}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Routing */}
            <div style={{ marginBottom: 32, padding: 24, background: "#fff", borderRadius: 14, border: "1px solid #e8e8ec" }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Engagement Routing</h3>
              <div style={{ display: "grid", gap: 12 }}>
                {[
                  { label: "Primary Owner", value: TIERS[assignedTier].routing.owner },
                  { label: "BA Engagement", value: TIERS[assignedTier].routing.ba },
                  { label: "SA Timing", value: TIERS[assignedTier].routing.sa },
                ].map(r => (
                  <div key={r.label} style={{ display: "flex", gap: 16 }}>
                    <span style={{ fontWeight: 700, fontSize: 13, width: 130, flexShrink: 0, color: "#888" }}>{r.label}</span>
                    <span style={{ fontSize: 14 }}>{r.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* BA Triggers */}
            {assignedTier >= 2 && (
              <div style={{ padding: 24, background: "#fff", borderRadius: 14, border: "1px solid #e8e8ec", marginBottom: 32 }}>
                <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>BA Engagement Triggers</h3>
                <p style={{ fontSize: 12, color: "#888", margin: "0 0 16px" }}>Check any that apply to this opportunity:</p>
                {BA_TRIGGERS.map(t => (
                  <label key={t.id} style={{
                    display: "flex", alignItems: "flex-start", gap: 12, padding: "10px 0",
                    borderBottom: "1px solid #f5f5f5", cursor: "pointer",
                  }}>
                    <input type="checkbox" checked={!!baTriggers[t.id]}
                      onChange={() => setBaTriggers(prev => ({ ...prev, [t.id]: !prev[t.id] }))}
                      style={{ marginTop: 2, accentColor: "#1a1a2e" }}
                    />
                    <div>
                      <span style={{ fontWeight: 600, fontSize: 13 }}>{t.id}: {t.label}</span>
                      <div style={{ fontSize: 12, color: "#888" }}>{t.desc}</div>
                    </div>
                  </label>
                ))}
              </div>
            )}

            {/* Tier Spectrum */}
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Engagement Spectrum</h3>
            <div style={{ display: "grid", gap: 12 }}>
              {TIERS.map(t => <TierCard key={t.id} tier={t} active={t.id === assignedTier} />)}
            </div>
          </div>
        )}

        {/* DEAL HEALTH VIEW */}
        {view === "health" && (
          <div>
            <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 32, fontWeight: 900, margin: "0 0 8px" }}>
              Deal Health Score
            </h1>
            <p style={{ fontSize: 14, color: "#666", margin: "0 0 32px" }}>
              Weighted scoring across five dimensions drives forecast accuracy and resource allocation.
            </p>

            {DHS_DIMENSIONS.map(dim => (
              <div key={dim.id} style={{ marginBottom: 20, padding: 24, borderRadius: 14, background: "#fff", border: "1px solid #e8e8ec" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <div>
                    <span style={{ fontWeight: 700, fontSize: 15 }}>{dim.label}</span>
                    <span style={{ fontSize: 12, color: "#999", marginLeft: 8 }}>Weight: {(dim.weight * 100)}%</span>
                  </div>
                  {dhsScores[dim.id] && (
                    <span style={{ fontWeight: 700, color: "#1a1a2e" }}>{dhsScores[dim.id]}/4</span>
                  )}
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  {dim.options.map(opt => (
                    <ScoreOption key={opt.score} option={opt} selected={dhsScores[dim.id] === opt.score}
                      onSelect={(s) => setDhsScores(prev => ({ ...prev, [dim.id]: s }))}
                    />
                  ))}
                </div>
              </div>
            ))}

            {Object.keys(dhsScores).length === 5 && (
              <div style={{
                padding: 32, borderRadius: 16, border: `2px solid ${dhsCategory.color}`,
                background: "#fff", marginTop: 16,
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", color: dhsCategory.color, marginBottom: 4 }}>
                      Pipeline Category
                    </div>
                    <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, fontWeight: 900, color: dhsCategory.color }}>
                      {dhsCategory.label}
                    </div>
                    <div style={{ fontSize: 13, color: "#666", marginTop: 4 }}>Probability: {dhsCategory.prob}</div>
                  </div>
                  <div style={{ fontSize: 56, fontWeight: 900, color: dhsCategory.color, opacity: 0.2 }}>
                    {dhsTotal.toFixed(1)}
                  </div>
                </div>
                <div style={{ marginTop: 20, padding: "16px 20px", background: "#f8f8fa", borderRadius: 10, fontSize: 13, lineHeight: 1.6 }}>
                  <strong>Required Action:</strong>{" "}
                  {dhsTotal >= 3.2 ? "Maintain momentum, protect champion."
                    : dhsTotal >= 2.4 ? "Advance buyer level, validate timeline."
                    : dhsTotal >= 1.6 ? "CQF re-evaluation required; BA engagement consideration."
                    : "Disqualify or re-engage executive sponsor within 2 weeks."}
                </div>
              </div>
            )}
          </div>
        )}

        {/* PIPELINE VIEW */}
        {view === "pipeline" && (
          <div>
            <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 32, fontWeight: 900, margin: "0 0 8px" }}>
              Pipeline Stage Gates
            </h1>
            <p style={{ fontSize: 14, color: "#666", margin: "0 0 32px" }}>
              Track requirements at each stage. Deals must meet all criteria before advancing.
            </p>

            <div style={{ position: "relative" }}>
              {/* Vertical line */}
              <div style={{ position: "absolute", left: 23, top: 32, bottom: 32, width: 2, background: "#e2e2e8", zIndex: 0 }} />

              {PIPELINE_STAGES.map((stage, idx) => {
                const checked = stage.reqs.filter((_, ri) => stageChecks[`${stage.id}-${ri}`]);
                const complete = checked.length === stage.reqs.length;
                return (
                  <div key={stage.id} style={{ display: "flex", gap: 20, marginBottom: 16, position: "relative", zIndex: 1 }}>
                    <div style={{
                      width: 48, height: 48, borderRadius: "50%", flexShrink: 0,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      background: complete ? "#1a1a2e" : "#fff", border: `2px solid ${complete ? "#1a1a2e" : "#ddd"}`,
                      color: complete ? "#e8c547" : "#888", fontWeight: 700, fontSize: 18,
                      transition: "all 0.3s",
                    }}>{complete ? "✓" : stage.id}</div>
                    <div style={{
                      flex: 1, padding: 24, background: "#fff", borderRadius: 14,
                      border: complete ? "2px solid #1a1a2e" : "1px solid #e8e8ec",
                    }}>
                      <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 12 }}>
                        Stage {stage.id}: {stage.name}
                        {complete && <span style={{ marginLeft: 8, fontSize: 12, color: "#16a34a" }}>✓ Complete</span>}
                      </div>
                      {stage.reqs.map((req, ri) => (
                        <label key={ri} style={{
                          display: "flex", alignItems: "center", gap: 10, padding: "8px 0",
                          borderBottom: ri < stage.reqs.length - 1 ? "1px solid #f5f5f5" : "none",
                          cursor: "pointer", fontSize: 14,
                        }}>
                          <input type="checkbox" checked={!!stageChecks[`${stage.id}-${ri}`]}
                            onChange={() => setStageChecks(prev => ({ ...prev, [`${stage.id}-${ri}`]: !prev[`${stage.id}-${ri}`] }))}
                            style={{ accentColor: "#1a1a2e" }}
                          />
                          <span style={{ color: stageChecks[`${stage.id}-${ri}`] ? "#1a1a2e" : "#666" }}>{req}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* DISCOVERY VIEW */}
        {view === "discovery" && (
          <div>
            <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 32, fontWeight: 900, margin: "0 0 8px" }}>
              Discovery Cadence
            </h1>
            <p style={{ fontSize: 14, color: "#666", margin: "0 0 32px" }}>
              The structured engagement process for Tier 2 and Tier 3 opportunities.
            </p>

            {DISCOVERY_PHASES.map((phase, idx) => (
              <div key={phase.id} style={{
                marginBottom: 20, borderRadius: 14, overflow: "hidden",
                border: "1px solid #e8e8ec", background: "#fff",
              }}>
                <div style={{
                  padding: "16px 24px", background: "#1a1a2e", color: "#fff",
                  display: "flex", alignItems: "center", gap: 12,
                }}>
                  <span style={{
                    width: 32, height: 32, borderRadius: "50%", display: "flex", alignItems: "center",
                    justifyContent: "center", background: "#e8c547", color: "#1a1a2e", fontWeight: 700,
                  }}>{phase.id}</span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>{phase.name}</div>
                    <div style={{ fontSize: 12, opacity: 0.6 }}>{phase.objective}</div>
                  </div>
                </div>
                <div style={{ padding: 24 }}>
                  <div style={{ fontSize: 12, color: "#888", marginBottom: 16 }}>
                    <strong>Entry Criteria:</strong> {phase.entry}
                  </div>
                  <div style={{ display: "grid", gap: 8 }}>
                    {phase.activities.map((act, ai) => (
                      <div key={ai} style={{
                        display: "flex", alignItems: "center", gap: 12, padding: "10px 14px",
                        background: "#f8f8fa", borderRadius: 8, fontSize: 13,
                      }}>
                        <span style={{ color: "#e8c547", fontSize: 18 }}>→</span>
                        {act}
                      </div>
                    ))}
                  </div>
                  {idx < DISCOVERY_PHASES.length - 1 && (
                    <div style={{ textAlign: "center", marginTop: 16, color: "#ccc", fontSize: 20 }}>↓</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* GUARDRAILS VIEW */}
        {view === "guardrails" && (
          <div>
            <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 32, fontWeight: 900, margin: "0 0 8px" }}>
              Qualification Guardrails
            </h1>
            <p style={{ fontSize: 14, color: "#666", margin: "0 0 32px" }}>
              Hard rules protecting pipeline integrity, delivery credibility, and resource efficiency.
            </p>

            {GUARDRAILS.map(g => (
              <div key={g.id} style={{
                padding: 24, marginBottom: 12, borderRadius: 14, background: "#fff",
                borderLeft: "4px solid #dc2626", border: "1px solid #e8e8ec",
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                  <span style={{
                    padding: "3px 10px", borderRadius: 6, background: "#fef2f2",
                    color: "#dc2626", fontWeight: 700, fontSize: 12,
                  }}>{g.id}</span>
                  <span style={{ fontWeight: 700, fontSize: 15 }}>{g.label}</span>
                </div>
                <p style={{ fontSize: 14, color: "#555", margin: 0, lineHeight: 1.6 }}>{g.rule}</p>
              </div>
            ))}

            <div style={{ marginTop: 32 }}>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 900, margin: "0 0 16px" }}>
                BA Engagement Anti-Patterns
              </h2>
              <p style={{ fontSize: 13, color: "#666", marginBottom: 16 }}>When NOT to engage BA, even if the deal looks complex:</p>
              {[
                "Client has a fully defined SOW with no ambiguity — route to SA.",
                "Backfill or rate renewal on existing staffing — Tier 0 retention motion.",
                "Buyer is below director level with no budget authority — qualify up first.",
                "Timeline under 2 weeks — BA cannot complete meaningful discovery.",
                "Client refuses discovery / wants proposal first — flag as price-buyer.",
              ].map((ap, i) => (
                <div key={i} style={{
                  padding: "12px 16px", marginBottom: 8, borderRadius: 10,
                  background: "#fffbeb", border: "1px solid #fde68a", fontSize: 13, lineHeight: 1.5,
                  display: "flex", gap: 10, alignItems: "flex-start",
                }}>
                  <span style={{ color: "#d97706", fontWeight: 700 }}>✕</span>
                  {ap}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* REFERENCE VIEW */}
        {view === "reference" && (
          <div>
            <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 32, fontWeight: 900, margin: "0 0 8px" }}>
              Quick Reference
            </h1>
            <p style={{ fontSize: 14, color: "#666", margin: "0 0 32px" }}>
              The 10 questions every deal must answer, plus the engagement routing cheat sheet.
            </p>

            <h3 style={{ fontWeight: 700, fontSize: 16, marginBottom: 16 }}>10 Questions Every Deal Must Answer</h3>
            <div style={{ display: "grid", gap: 10, marginBottom: 40 }}>
              {[
                { q: "What specific business problem or outcome is the client trying to achieve?", dim: "Problem Clarity / Tier Signal" },
                { q: "Who is the named buyer and what is their organizational level?", dim: "Buyer Identity" },
                { q: "What is the budget signal and how is it structured?", dim: "Budget Confidence" },
                { q: "What is driving the timeline and how real is the urgency?", dim: "Timeline Reality" },
                { q: "Who is our internal champion and their level of influence?", dim: "Champion Presence" },
                { q: "What tier does this deal qualify for, and what evidence supports it?", dim: "Tier Assignment" },
                { q: "Has BA been engaged, and if not, why not?", dim: "Routing Decision" },
                { q: "What is our competitive differentiation in this deal?", dim: "Competitive Position" },
                { q: "What is our next committed action and the client's next committed action?", dim: "Deal Momentum" },
                { q: "What would cause us to lose this deal, and what are we doing about it?", dim: "Risk Awareness" },
              ].map((item, i) => (
                <div key={i} style={{
                  display: "flex", gap: 16, padding: "14px 18px", background: "#fff",
                  borderRadius: 10, border: "1px solid #e8e8ec", alignItems: "flex-start",
                }}>
                  <span style={{
                    width: 28, height: 28, borderRadius: "50%", display: "flex", alignItems: "center",
                    justifyContent: "center", background: "#1a1a2e", color: "#e8c547",
                    fontWeight: 700, fontSize: 12, flexShrink: 0,
                  }}>{i + 1}</span>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 500, lineHeight: 1.4 }}>{item.q}</div>
                    <div style={{ fontSize: 11, color: "#999", marginTop: 4 }}>{item.dim}</div>
                  </div>
                </div>
              ))}
            </div>

            <h3 style={{ fontWeight: 700, fontSize: 16, marginBottom: 16 }}>Engagement Routing Cheat Sheet</h3>
            <div style={{ display: "grid", gap: 10 }}>
              {[
                { signal: "Open req, JD, bill rate, hiring manager", tier: "Tier 0", move: "Fulfill directly. Flag account for upsell review.", color: "#64748b" },
                { signal: "SOW request, team lift, sprint delivery", tier: "Tier 1", move: "Light scoping. Consider SA for team structure.", color: "#2563eb" },
                { signal: "Operational pain, outsourcing language, SLAs, TCO", tier: "Tier 2", move: "Engage BA immediately. No proposal without discovery.", color: "#d97706" },
                { signal: "Transformation, modernization, executive sponsor, undefined solution", tier: "Tier 3", move: "Mandatory BA engagement. Full discovery cadence.", color: "#dc2626" },
                { signal: "Known platform, clear integration scope, client did own discovery", tier: "Tier 2 (exec)", move: "Route directly to SA.", color: "#d97706" },
              ].map((item, i) => (
                <div key={i} style={{
                  padding: "16px 20px", background: "#fff", borderRadius: 12,
                  borderLeft: `4px solid ${item.color}`, border: "1px solid #e8e8ec",
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                    <span style={{ fontSize: 13, color: "#666" }}>{item.signal}</span>
                    <span style={{
                      padding: "2px 10px", borderRadius: 6, fontWeight: 700, fontSize: 11,
                      background: item.color + "18", color: item.color,
                    }}>{item.tier}</span>
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{item.move}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
