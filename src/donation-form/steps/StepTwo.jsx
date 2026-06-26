// ─────────────────────────────────────────────
//  Step 2 — Donor details
// ─────────────────────────────────────────────
import { useTheme } from "../theme";
import { SectionLabel, InputField } from "../components";
import { CAUSES, formatAmount } from "../data";

export default function StepTwo({
  firstName,   setFirstName,
  lastName,    setLastName,
  email,       setEmail,
  anonymous,   setAnonymous,
  selectedCause,
  frequency,
  displayAmount,
  currency,
}) {
  const t = useTheme();
  const activeCause = CAUSES.find(c => c.id === selectedCause);

  return (
    <div>
      <SectionLabel>Your Information</SectionLabel>

      {/* Name row */}
      <div className="df-name-grid" style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
        <InputField label="First Name" placeholder="Eleanor" value={firstName} onChange={e => setFirstName(e.target.value)} />
        <InputField label="Last Name"  placeholder="Voss"    value={lastName}  onChange={e => setLastName(e.target.value)} />
      </div>

      <InputField label="Email Address" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />

      {/* Anonymous toggle */}
      <div style={{ padding:"15px 16px", borderRadius:10, background:t.dark?"rgba(30,123,170,0.04)":t.summaryBg, border:`1px solid ${t.border}`, display:"flex", alignItems:"center", justifyContent:"space-between", cursor:"pointer", marginTop:2 }}
        onClick={() => setAnonymous(!anonymous)}
      >
        <div>
          <div style={{ fontSize:13, marginBottom:2, color:t.text }}>Donate anonymously</div>
          <div style={{ fontSize:11, color:t.textMuted, fontFamily:"sans-serif" }}>Your name won't appear in the public feed</div>
        </div>
        <div style={{ width:42, height:23, borderRadius:99, background:anonymous?t.primary:t.toggleOff, position:"relative", transition:"background 0.3s", flexShrink:0 }}>
          <div style={{ position:"absolute", top:3, left:anonymous?21:3, width:17, height:17, borderRadius:"50%", background:"#fff", transition:"left 0.3s", boxShadow:"0 1px 4px rgba(0,0,0,0.35)" }} />
        </div>
      </div>

      {/* Mini summary */}
      <div style={{ marginTop:20, padding:"13px 16px", borderRadius:9, background:t.dark?"rgba(30,123,170,0.08)":t.summaryBg, border:`1px solid ${t.border}`, fontFamily:"sans-serif", fontSize:13, color:t.textMuted }}>
        <span style={{ color:t.primaryLight }}>{activeCause.icon} {activeCause.name}</span>
        {" · "}{formatAmount(displayAmount, currency)}
        {" · "}{frequency}
      </div>
    </div>
  );
}
