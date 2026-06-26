// ─────────────────────────────────────────────
//  UserDashboard.jsx
//  Shown when a donor is signed in.
//  Tabs:
//    Overview  — welcome + quick stats
//    History   — past donations from Firestore
//    Reminders — create / manage donation reminders
// ─────────────────────────────────────────────
import { useState, useEffect } from "react";
import { useTheme } from "./theme";
import { AppLogo, ThemeToggle } from "./components";
import { formatAmount, CAUSES, CURRENCIES } from "./data";
import { logoutUser, getDonationsByEmail, saveReminder, getReminders, deleteReminder } from "../firebase";

const DAYS = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const FREQ_OPTS = ["Daily","Weekly","Monthly"];

export default function UserDashboard({ user, isDark, onToggleTheme, onLogout, onDonate }) {
  const t = useTheme();
  const [tab, setTab] = useState("overview");

  // ── History ──────────────────────────────────
  const [history,      setHistory]      = useState([]);
  const [histLoading,  setHistLoading]  = useState(true);

  // ── Reminders ────────────────────────────────
  const [reminders,    setReminders]    = useState([]);
  const [remLoading,   setRemLoading]   = useState(true);
  const [showForm,     setShowForm]     = useState(false);
  const [remLabel,     setRemLabel]     = useState("");
  const [remAmount,    setRemAmount]    = useState("");
  const [remCause,     setRemCause]     = useState(CAUSES[0].id);
  const [remFreq,      setRemFreq]      = useState("Monthly");
  const [remDay,       setRemDay]       = useState("1");
  const [remEmail,     setRemEmail]     = useState(true);
  const [saving,       setSaving]       = useState(false);
  const [remMsg,       setRemMsg]       = useState(null);

  useEffect(() => {
    if (tab === "history" && user?.email) {
      setHistLoading(true);
      getDonationsByEmail(user.email)
        .then(data => setHistory(data || []))
        .catch(() => setHistory([]))
        .finally(() => setHistLoading(false));
    }
  }, [tab, user?.email]);

  useEffect(() => {
    if (tab === "reminders" && user?.uid) {
      setRemLoading(true);
      getReminders(user.uid)
        .then(data => setReminders(data || []))
        .catch(() => setReminders([]))
        .finally(() => setRemLoading(false));
    }
  }, [tab, user?.uid]);

  const handleSaveReminder = async () => {
    if (!remLabel) { setRemMsg({ ok:false, msg:"Please give the reminder a name." }); return; }
    setSaving(true); setRemMsg(null);
    try {
      await saveReminder(user.uid, {
        label:     remLabel,
        amount:    parseFloat(remAmount) || 0,
        cause:     remCause,
        frequency: remFreq,
        day:       parseInt(remDay),
        email:     remEmail,
        active:    true,
      });
      const fresh = await getReminders(user.uid);
      setReminders(fresh || []);
      setShowForm(false);
      setRemLabel(""); setRemAmount(""); setRemDay("1");
      setRemMsg({ ok:true, msg:"Reminder saved!" });
      setTimeout(() => setRemMsg(null), 3000);
    } catch (_) {
      setRemMsg({ ok:false, msg:"Could not save reminder. Please try again." });
    } finally { setSaving(false); }
  };

  const handleDeleteReminder = async (id) => {
    try {
      await deleteReminder(user.uid, id);
      setReminders(r => r.filter(x => x.id !== id));
    } catch (_) {}
  };

  // ── Quick stats for overview ─────────────────
  const totalDonated  = history.reduce((s, d) => s + (d.amount || 0), 0);
  const donationCount = history.length;
  const lastDonation  = history[0];

  // ── Nav tabs ────────────────────────────────
  const TABS = [
    { id:"overview",  label:"Overview",  icon:"📊" },
    { id:"history",   label:"History",   icon:"📋" },
    { id:"reminders", label:"Reminders", icon:"🔔" },
  ];

  // ── Re-usable card shell ─────────────────────
  const Card = ({ children, style }) => (
    <div style={{ background:t.bgCard, border:`1px solid ${t.border}`, borderRadius:16, padding:"22px 22px", boxShadow:t.dark?"none":`0 4px 18px ${t.shadow}`, marginBottom:14, transition:"background 0.4s, border-color 0.4s", ...style }}>
      {children}
    </div>
  );

  const SmallLabel = ({ children }) => (
    <div style={{ fontSize:10, letterSpacing:"0.25em", textTransform:"uppercase", color:t.textMuted, fontFamily:"sans-serif", marginBottom:8 }}>{children}</div>
  );

  return (
    <div style={{ minHeight:"100vh", background:t.bgPage, fontFamily:"Georgia, serif", color:t.text, transition:"background 0.4s, color 0.3s", position:"relative", overflow:"hidden" }}>

      {/* Background decoration */}
      <div style={{ position:"fixed", top:-120, right:-120, width:550, height:550, borderRadius:"50%", background:`radial-gradient(circle,${t.glowA},transparent 70%)`, pointerEvents:"none" }} />
      <div style={{ position:"fixed", bottom:-160, left:-120, width:600, height:600, borderRadius:"50%", background:`radial-gradient(circle,${t.glowB},transparent 70%)`, pointerEvents:"none" }} />
      <div style={{ position:"fixed", inset:0, backgroundImage:`linear-gradient(${t.gridLine} 1px,transparent 1px),linear-gradient(90deg,${t.gridLine} 1px,transparent 1px)`, backgroundSize:"48px 48px", pointerEvents:"none", opacity:t.dark?0.5:0.7 }} />

      {/* ── Top bar ── */}
      <div style={{ position:"sticky", top:0, zIndex:100, background:t.dark?"rgba(6,15,20,0.92)":"rgba(238,245,250,0.95)", backdropFilter:"blur(12px)", borderBottom:`1px solid ${t.border}`, padding:"14px 28px", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div style={{ display:"flex", alignItems:"center", gap:12 }}>
          <div style={{ flexShrink:0 }}><AppLogo size={36} /></div>
            <div>
            <div style={{ fontSize:13, fontWeight:"bold", color:t.dark?"#fff":t.primaryDark, fontFamily:"Georgia, serif" }}>Donation Platform</div>
            <div style={{ fontSize:10, fontStyle:"italic", color:t.primaryLight, fontFamily:"Georgia, serif" }}>My Donor Portal</div>
          </div>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:12 }}>
          <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
          {/* Avatar */}
          <div style={{ width:34, height:34, borderRadius:"50%", background:`linear-gradient(135deg,${t.primaryDark},${t.primaryLight})`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, fontWeight:700, color:"#fff", fontFamily:"sans-serif" }}>{user.avatar}</div>
          <div style={{ fontFamily:"sans-serif" }}>
            <div style={{ fontSize:13, fontWeight:600, color:t.text }}>{user.name}</div>
            <div style={{ fontSize:10, color:t.textMuted }}>{user.role}</div>
          </div>
        </div>
      </div>

      <div style={{ maxWidth:680, margin:"0 auto", padding:"28px 24px", position:"relative" }}>

        {/* ── Tab nav ── */}
        <div style={{ display:"flex", gap:6, marginBottom:24, background:t.dark?"rgba(30,123,170,0.06)":"rgba(30,123,170,0.05)", borderRadius:12, padding:5 }}>
          {TABS.map(tb => (
            <button key={tb.id} onClick={() => setTab(tb.id)} style={{ flex:1, padding:"10px 0", borderRadius:9, border:"none", cursor:"pointer", fontFamily:"sans-serif", fontSize:13, fontWeight:tab===tb.id?600:400, background:tab===tb.id?(t.dark?"rgba(30,123,170,0.25)":"#D4EAF5"):"transparent", color:tab===tb.id?t.primaryLight:t.textMuted, transition:"all 0.2s", display:"flex", alignItems:"center", justifyContent:"center", gap:6 }}>
              <span>{tb.icon}</span>{tb.label}
            </button>
          ))}
        </div>

        {/* ── OVERVIEW tab ── */}
        {tab === "overview" && (
          <div style={{ animation:"fadeUp 0.3s ease" }}>
            <Card>
              <div style={{ display:"flex", alignItems:"center", gap:14, marginBottom:20 }}>
                <div style={{ width:56, height:56, borderRadius:"50%", background:`linear-gradient(135deg,${t.primaryDark},${t.primaryLight})`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, fontWeight:700, color:"#fff", fontFamily:"sans-serif" }}>{user.avatar}</div>
                <div>
                  <div style={{ fontSize:20, color:t.text, marginBottom:3 }}>Welcome back, {user.name.split(" ")[0]}!</div>
                  <div style={{ fontSize:12, fontFamily:"sans-serif", color:t.textMuted }}>Thank you for supporting our mission.</div>
                </div>
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:12 }}>
                {[
                  ["Total Given",    `$${totalDonated.toLocaleString()}`, t.primary],
                  ["Donations",      donationCount.toString(),            t.primaryLight],
                  ["Reminders",      reminders.length.toString(),         t.teal],
                ].map(([label, val, color], i) => (
                  <div key={i} style={{ textAlign:"center", padding:"14px 10px", borderRadius:11, background:t.dark?"rgba(30,123,170,0.06)":"rgba(30,123,170,0.04)", border:`1px solid ${t.border}` }}>
                    <div style={{ fontSize:22, color, marginBottom:4, fontFamily:"Georgia, serif" }}>{val}</div>
                    <div style={{ fontSize:10, letterSpacing:"0.15em", textTransform:"uppercase", color:t.textMuted, fontFamily:"sans-serif" }}>{label}</div>
                  </div>
                ))}
              </div>
            </Card>

            {lastDonation && (
              <Card>
                <SmallLabel>Last Donation</SmallLabel>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <div>
                    <div style={{ fontSize:14, color:t.text, marginBottom:3, fontFamily:"sans-serif" }}>{lastDonation.cause}</div>
                    <div style={{ fontSize:11, color:t.textMuted, fontFamily:"sans-serif" }}>{lastDonation.method} · {lastDonation.frequency}</div>
                  </div>
                  <div style={{ fontSize:22, color:t.primaryLight }}>${lastDonation.amount?.toLocaleString()}</div>
                </div>
              </Card>
            )}

            <button onClick={onDonate} style={{ width:"100%", padding:"14px", borderRadius:12, border:"none", background:`linear-gradient(135deg,${t.primaryDark},${t.primary} 60%,${t.primaryLight})`, color:"#fff", cursor:"pointer", fontFamily:"sans-serif", fontSize:14, fontWeight:700, letterSpacing:"0.08em", boxShadow:`0 4px 22px ${t.primary}55`, transition:"all 0.2s", marginBottom:10 }}
              onMouseEnter={e=>{ e.currentTarget.style.transform="translateY(-1px)"; e.currentTarget.style.boxShadow=`0 8px 28px ${t.primary}77`; }}
              onMouseLeave={e=>{ e.currentTarget.style.transform="translateY(0)"; e.currentTarget.style.boxShadow=`0 4px 22px ${t.primary}55`; }}
            >💛 Make a Donation</button>

            <button onClick={async () => { try { await logoutUser(); } catch(_){} onLogout(); }} style={{ width:"100%", padding:"12px", borderRadius:12, border:`1px solid rgba(231,76,60,0.3)`, background:"rgba(231,76,60,0.05)", color:"#E74C3C", cursor:"pointer", fontFamily:"sans-serif", fontSize:13, fontWeight:600, transition:"all 0.2s" }}
              onMouseEnter={e=>{ e.currentTarget.style.background="rgba(231,76,60,0.12)"; }}
              onMouseLeave={e=>{ e.currentTarget.style.background="rgba(231,76,60,0.05)"; }}
            >🚪 Sign Out</button>
          </div>
        )}

        {/* ── HISTORY tab ── */}
        {tab === "history" && (
          <div style={{ animation:"fadeUp 0.3s ease" }}>
            <Card>
              <SmallLabel>Donation History</SmallLabel>
              {histLoading ? (
                <div style={{ textAlign:"center", padding:"28px 0", color:t.textMuted, fontFamily:"sans-serif", fontSize:13 }}>
                  <div style={{ display:"inline-block", width:22, height:22, border:`2.5px solid ${t.primaryLight}`, borderTopColor:"transparent", borderRadius:"50%", animation:"spin 0.7s linear infinite", marginBottom:10 }}/>
                  <div>Loading your donations…</div>
                </div>
              ) : history.length === 0 ? (
                <div style={{ textAlign:"center", padding:"28px 0" }}>
                  <div style={{ fontSize:32, marginBottom:10, opacity:0.35 }}>📋</div>
                  <div style={{ fontFamily:"sans-serif", fontSize:13, color:t.textMuted }}>No donations yet.</div>
                  <button onClick={onDonate} style={{ marginTop:14, padding:"10px 24px", borderRadius:99, border:"none", background:`linear-gradient(135deg,${t.primaryDark},${t.primary})`, color:"#fff", cursor:"pointer", fontFamily:"sans-serif", fontSize:13, fontWeight:600 }}>Make your first donation</button>
                </div>
              ) : (
                <div>
                  {history.map((d, i) => (
                    <div key={d.id||i} style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"12px 10px", borderRadius:10, transition:"background 0.15s", animation:`fadeUp 0.22s ease ${i*0.04}s both` }}
                      onMouseEnter={e=>e.currentTarget.style.background=t.rowHover||"rgba(30,123,170,0.05)"}
                      onMouseLeave={e=>e.currentTarget.style.background="transparent"}
                    >
                      <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                        <div style={{ width:36, height:36, borderRadius:"50%", background:`${t.primary}22`, border:`1.5px solid ${t.primary}44`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:14, flexShrink:0 }}>
                          {CAUSES.find(c=>c.name===d.cause)?.icon || "💛"}
                        </div>
                        <div>
                          <div style={{ fontSize:13, fontFamily:"sans-serif", color:t.text, marginBottom:2 }}>{d.cause}</div>
                          <div style={{ fontSize:11, fontFamily:"sans-serif", color:t.textMuted }}>{d.method} · {d.frequency} · {d.createdAt?.toDate ? d.createdAt.toDate().toLocaleDateString() : "—"}</div>
                        </div>
                      </div>
                      <div style={{ fontSize:15, color:t.primaryLight, fontFamily:"Georgia, serif" }}>${d.amount?.toLocaleString()}</div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        )}

        {/* ── REMINDERS tab ── */}
        {tab === "reminders" && (
          <div style={{ animation:"fadeUp 0.3s ease" }}>
            {remMsg && (
              <div style={{ marginBottom:12, padding:"10px 14px", borderRadius:9, background:remMsg.ok?"rgba(76,199,100,0.08)":"rgba(255,59,59,0.08)", border:`1px solid ${remMsg.ok?"rgba(76,199,100,0.25)":"rgba(255,59,59,0.2)"}`, color:remMsg.ok?"#4CC764":"#FF6B6B", fontFamily:"sans-serif", fontSize:12 }}>
                {remMsg.ok?"✓":"⚠️"} {remMsg.msg}
              </div>
            )}

            {/* Existing reminders */}
            {remLoading ? (
              <Card><div style={{ textAlign:"center", padding:"20px 0", color:t.textMuted, fontFamily:"sans-serif", fontSize:13 }}>Loading reminders…</div></Card>
            ) : reminders.length === 0 && !showForm ? (
              <Card>
                <div style={{ textAlign:"center", padding:"20px 0" }}>
                  <div style={{ fontSize:32, marginBottom:10, opacity:0.35 }}>🔔</div>
                  <div style={{ fontFamily:"sans-serif", fontSize:13, color:t.textMuted, marginBottom:16 }}>No reminders set yet. Stay on track with your giving goals!</div>
                </div>
              </Card>
            ) : (
              reminders.map((rem, i) => (
                <Card key={rem.id||i}>
                  <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
                    <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                      <div style={{ width:40, height:40, borderRadius:10, background:`${t.primary}22`, border:`1.5px solid ${t.primary}44`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:18 }}>🔔</div>
                      <div>
                        <div style={{ fontSize:14, color:t.text, fontFamily:"sans-serif", marginBottom:3 }}>{rem.label}</div>
                        <div style={{ fontSize:11, color:t.textMuted, fontFamily:"sans-serif" }}>
                          {rem.frequency} · {CAUSES.find(c=>c.id===rem.cause)?.name || rem.cause}
                          {rem.amount > 0 ? ` · $${rem.amount.toLocaleString()}` : ""}
                        </div>
                      </div>
                    </div>
                    <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                      {/* Active badge */}
                      <span style={{ fontSize:10, padding:"2px 9px", borderRadius:99, background:rem.active?"rgba(76,199,100,0.12)":"rgba(0,0,0,0.06)", border:`1px solid ${rem.active?"rgba(76,199,100,0.3)":t.border}`, color:rem.active?"#4CC764":t.textMuted, fontFamily:"sans-serif" }}>
                        {rem.active?"Active":"Paused"}
                      </span>
                      <button onClick={()=>handleDeleteReminder(rem.id)} style={{ background:"transparent", border:"none", cursor:"pointer", color:"#E74C3C", fontSize:14, padding:4 }} title="Delete">✕</button>
                    </div>
                  </div>
                </Card>
              ))
            )}

            {/* Add reminder button / form */}
            {!showForm ? (
              <button onClick={()=>setShowForm(true)} style={{ width:"100%", padding:"13px", borderRadius:12, border:`1.5px dashed ${t.border}`, background:"transparent", color:t.textMuted, cursor:"pointer", fontFamily:"sans-serif", fontSize:13, transition:"all 0.2s" }}
                onMouseEnter={e=>{ e.currentTarget.style.borderColor=t.primaryLight; e.currentTarget.style.color=t.primaryLight; }}
                onMouseLeave={e=>{ e.currentTarget.style.borderColor=t.border; e.currentTarget.style.color=t.textMuted; }}
              >+ Add Reminder</button>
            ) : (
              <Card>
                <SmallLabel>New Reminder</SmallLabel>

                {/* Reminder name */}
                <div style={{ marginBottom:14 }}>
                  <label style={{ display:"block", fontSize:10, letterSpacing:"0.22em", textTransform:"uppercase", color:t.textMuted, fontFamily:"sans-serif", marginBottom:6 }}>Reminder Name</label>
                  <input placeholder='e.g. "Monthly education gift"' value={remLabel} onChange={e=>setRemLabel(e.target.value)}
                    style={{ width:"100%", background:t.inputBg, border:`1.5px solid ${t.border}`, borderRadius:9, padding:"11px 14px", color:t.text, fontFamily:"sans-serif", fontSize:14, outline:"none", boxSizing:"border-box" }} />
                </div>

                {/* Cause */}
                <div style={{ marginBottom:14 }}>
                  <label style={{ display:"block", fontSize:10, letterSpacing:"0.22em", textTransform:"uppercase", color:t.textMuted, fontFamily:"sans-serif", marginBottom:6 }}>Cause</label>
                  <select value={remCause} onChange={e=>setRemCause(e.target.value)} style={{ width:"100%", background:t.inputBg, border:`1.5px solid ${t.border}`, borderRadius:9, padding:"11px 14px", color:t.text, fontFamily:"sans-serif", fontSize:13, outline:"none", cursor:"pointer" }}>
                    {CAUSES.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
                  </select>
                </div>

                {/* Frequency + amount row */}
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14, marginBottom:14 }}>
                  <div>
                    <label style={{ display:"block", fontSize:10, letterSpacing:"0.22em", textTransform:"uppercase", color:t.textMuted, fontFamily:"sans-serif", marginBottom:6 }}>Frequency</label>
                    <select value={remFreq} onChange={e=>setRemFreq(e.target.value)} style={{ width:"100%", background:t.inputBg, border:`1.5px solid ${t.border}`, borderRadius:9, padding:"11px 14px", color:t.text, fontFamily:"sans-serif", fontSize:13, outline:"none", cursor:"pointer" }}>
                      {FREQ_OPTS.map(f => <option key={f} value={f}>{f}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{ display:"block", fontSize:10, letterSpacing:"0.22em", textTransform:"uppercase", color:t.textMuted, fontFamily:"sans-serif", marginBottom:6 }}>Target Amount (optional)</label>
                    <input type="number" placeholder="0" value={remAmount} onChange={e=>setRemAmount(e.target.value)}
                      style={{ width:"100%", background:t.inputBg, border:`1.5px solid ${t.border}`, borderRadius:9, padding:"11px 14px", color:t.text, fontFamily:"sans-serif", fontSize:14, outline:"none", boxSizing:"border-box" }} />
                  </div>
                </div>

                {/* Email notification toggle */}
                <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"13px 14px", borderRadius:10, background:t.dark?"rgba(30,123,170,0.04)":"rgba(30,123,170,0.03)", border:`1px solid ${t.border}`, marginBottom:18, cursor:"pointer" }} onClick={()=>setRemEmail(v=>!v)}>
                  <div>
                    <div style={{ fontSize:13, fontFamily:"sans-serif", color:t.text, marginBottom:1 }}>Email reminder</div>
                    <div style={{ fontSize:11, fontFamily:"sans-serif", color:t.textMuted }}>Get an email notification when it's time to donate</div>
                  </div>
                  <div style={{ width:42, height:23, borderRadius:99, background:remEmail?t.primary:t.dark?"rgba(255,255,255,0.10)":"rgba(0,0,0,0.12)", position:"relative", transition:"background 0.3s", flexShrink:0 }}>
                    <div style={{ position:"absolute", top:3, left:remEmail?21:3, width:17, height:17, borderRadius:"50%", background:"#fff", transition:"left 0.3s", boxShadow:"0 1px 4px rgba(0,0,0,0.3)" }} />
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display:"flex", gap:10 }}>
                  <button onClick={()=>{ setShowForm(false); setRemMsg(null); }} style={{ flex:1, padding:"11px", borderRadius:9, border:`1px solid ${t.border}`, background:"transparent", color:t.textMuted, cursor:"pointer", fontFamily:"sans-serif", fontSize:13, transition:"all 0.2s" }}>Cancel</button>
                  <button onClick={handleSaveReminder} disabled={saving} style={{ flex:2, padding:"11px", borderRadius:9, border:"none", background:`linear-gradient(135deg,${t.primaryDark},${t.primary})`, color:"#fff", cursor:saving?"not-allowed":"pointer", fontFamily:"sans-serif", fontSize:13, fontWeight:600, opacity:saving?0.8:1, transition:"all 0.2s" }}>
                    {saving ? "Saving…" : "Save Reminder 🔔"}
                  </button>
                </div>
              </Card>
            )}
          </div>
        )}

      </div>

      <div style={{ textAlign:"center", padding:"16px 0 24px", fontSize:10, color:t.footerC, fontFamily:"sans-serif", letterSpacing:"0.2em", textTransform:"uppercase", position:"relative" }}>
        Donation Platform
      </div>

      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        @keyframes spin   { to{transform:rotate(360deg)} }
      `}</style>
    </div>
  );
}
