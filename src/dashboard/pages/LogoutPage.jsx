import { useState, useEffect } from "react";
import { useTheme } from "../theme";
import { AppLogo, ThemeToggle } from "../components";
import { logoutUser } from "../../firebase";

export default function LogoutPage({ user, isDark, onToggleTheme, onConfirm, onCancel }) {
  const t = useTheme();
  const [loaded,     setLoaded]     = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [done,       setDone]       = useState(false);
  const [countdown,  setCountdown]  = useState(5);

  useEffect(() => { setTimeout(() => setLoaded(true), 80); }, []);

  // Countdown after confirmed sign-out
  useEffect(() => {
    if (!done) return;
    if (countdown <= 0) { onConfirm(); return; }
    const timer = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [done, countdown]);

  const handleLogout = async () => {
    setSigningOut(true);
    try { await logoutUser(); } catch (_) {}
    setTimeout(() => { setSigningOut(false); setDone(true); }, 800);
  };

  const sessionDuration = "2h 14m"; // simulated — replace with real session tracking later

  return (
    <div style={{ minHeight:"100vh", background:t.bg, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:24, position:"relative", overflow:"hidden", transition:"background 0.4s" }}>
      {/* Background decoration */}
      <div style={{ position:"fixed", inset:0, backgroundImage:`linear-gradient(${t.gridLine} 1px,transparent 1px),linear-gradient(90deg,${t.gridLine} 1px,transparent 1px)`, backgroundSize:"52px 52px", pointerEvents:"none" }} />
      <div style={{ position:"fixed", top:-120, right:-120, width:500, height:500, borderRadius:"50%", background:`radial-gradient(circle,${t.glowA},transparent 70%)`, pointerEvents:"none" }} />
      <div style={{ position:"fixed", bottom:-160, left:-100, width:550, height:550, borderRadius:"50%", background:`radial-gradient(circle,rgba(231,76,60,0.04),transparent 70%)`, pointerEvents:"none" }} />

      {/* Top bar */}
      <div style={{ position:"fixed", top:0, left:0, right:0, zIndex:10, display:"flex", alignItems:"center", justifyContent:"space-between", padding:"16px 28px", borderBottom:`1px solid ${t.border}`, background:t.dark?"rgba(6,15,20,0.9)":"rgba(238,245,250,0.9)", backdropFilter:"blur(12px)" }}>
        <div style={{ display:"flex", alignItems:"center", gap:12 }}>
          <AppLogo size={32} />
          <div>
            <div style={{ fontSize:13, fontWeight:"bold", color:t.dark?"#fff":t.primaryDark, fontFamily:"Georgia, serif" }}>Donation Platform</div>
            <div style={{ fontSize:10, fontStyle:"italic", color:t.primaryLight, fontFamily:"Georgia, serif" }}></div>
          </div>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <span style={{ fontSize:10, letterSpacing:"0.15em", textTransform:"uppercase", color:t.textMuted, fontFamily:"sans-serif" }}>{isDark?"Dark":"Light"}</span>
          <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
        </div>
      </div>

      {/* ── Signed out success state ── */}
      {done ? (
        <div style={{ textAlign:"center", maxWidth:440, opacity:loaded?1:0, animation:"fadeUp 0.5s ease", position:"relative" }}>
          <div style={{ width:90, height:90, borderRadius:"50%", border:"2.5px solid #4CC764", display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 28px", fontSize:36, boxShadow:"0 0 48px rgba(76,199,100,0.3)", animation:"popIn 0.5s cubic-bezier(0.175,0.885,0.32,1.275)", background:t.dark?"rgba(76,199,100,0.08)":"rgba(76,199,100,0.06)" }}>
            ✓
          </div>
          <div style={{ fontSize:10, letterSpacing:"0.32em", textTransform:"uppercase", color:"#4CC764", fontFamily:"sans-serif", marginBottom:10 }}>Signed Out Successfully</div>
          <h2 style={{ fontSize:32, fontWeight:"normal", margin:"0 0 12px", letterSpacing:"-0.02em", color:t.text, fontFamily:"Georgia, serif" }}>
            Goodbye, {user.name.split(" ")[0]}!
          </h2>
          <p style={{ color:t.textMuted, fontFamily:"sans-serif", fontSize:14, lineHeight:1.75, marginBottom:32 }}>
            Your session has ended. You were active for <strong style={{ color:t.textSub }}>{sessionDuration}</strong>.<br/>
            All your data is safe and secure.
          </p>
          <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:8, marginBottom:32 }}>
            <div style={{ width:52, height:52, borderRadius:"50%", border:`2px solid ${t.border}`, display:"flex", alignItems:"center", justifyContent:"center" }}>
              <span style={{ fontSize:20, fontWeight:"bold", color:t.primaryLight, fontFamily:"Georgia, serif" }}>{countdown}</span>
            </div>
            <div style={{ fontSize:12, color:t.textMuted, fontFamily:"sans-serif" }}>Redirecting to login in {countdown}s…</div>
          </div>
          <button onClick={onConfirm} style={{ padding:"12px 36px", background:`linear-gradient(135deg,${t.primaryDark},${t.primary} 60%,${t.primaryLight})`, border:"none", borderRadius:99, color:"#fff", cursor:"pointer", fontFamily:"sans-serif", fontSize:13, fontWeight:700, letterSpacing:"0.08em", boxShadow:`0 4px 20px ${t.primary}44`, transition:"all 0.2s" }}
            onMouseEnter={e => { e.currentTarget.style.transform="translateY(-1px)"; e.currentTarget.style.boxShadow=`0 8px 28px ${t.primary}66`; }}
            onMouseLeave={e => { e.currentTarget.style.transform="translateY(0)";   e.currentTarget.style.boxShadow=`0 4px 20px ${t.primary}44`; }}
          >Go to Login Now →</button>
        </div>

      ) : (
        /* ── Confirm logout state ── */
        <div style={{ width:"100%", maxWidth:480, opacity:loaded?1:0, transform:loaded?"translateY(0)":"translateY(24px)", transition:"all 0.6s ease", position:"relative" }}>

          {/* Breadcrumb */}
          <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:28, fontFamily:"sans-serif", fontSize:12, color:t.textMuted }}>
            <span onClick={onCancel} style={{ cursor:"pointer", color:t.primaryLight, transition:"opacity 0.2s" }}
              onMouseEnter={e => e.currentTarget.style.opacity="0.7"}
              onMouseLeave={e => e.currentTarget.style.opacity="1"}
            >Dashboard</span>
            <span style={{ color:t.textFaint }}>›</span>
            <span>Sign Out</span>
          </div>

          {/* Card */}
          <div style={{ background:t.bgCard, border:`1px solid ${t.border}`, borderRadius:20, overflow:"hidden", boxShadow:t.dark?"none":`0 8px 40px ${t.shadow}`, transition:"background 0.4s, border-color 0.4s" }}>
            <div style={{ height:4, background:"linear-gradient(90deg,#C0392B,#E74C3C,#E8845A)" }} />

            <div style={{ padding:"36px 32px" }}>
              {/* Header */}
              <div style={{ display:"flex", alignItems:"flex-start", gap:18, marginBottom:28 }}>
                <div style={{ width:60, height:60, borderRadius:"50%", background:"rgba(231,76,60,0.10)", border:"1.5px solid rgba(231,76,60,0.25)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:24, flexShrink:0 }}>🚪</div>
                <div>
                  <div style={{ fontSize:10, letterSpacing:"0.3em", textTransform:"uppercase", color:"#E74C3C", fontFamily:"sans-serif", marginBottom:6 }}>Signing Out</div>
                  <h2 style={{ fontSize:26, fontWeight:"normal", margin:"0 0 6px", color:t.text, letterSpacing:"-0.02em", fontFamily:"Georgia, serif" }}>Ready to leave?</h2>
                  <p style={{ margin:0, fontSize:13, color:t.textMuted, fontFamily:"sans-serif", lineHeight:1.6 }}>You're about to end your current session.</p>
                </div>
              </div>

              <div style={{ height:1, background:t.divider, marginBottom:24 }} />

              {/* Session info */}
              <div style={{ fontSize:10, letterSpacing:"0.22em", textTransform:"uppercase", color:t.textMuted, fontFamily:"sans-serif", marginBottom:12 }}>Current Session</div>
              <div style={{ background:t.dark?"rgba(30,123,170,0.07)":"#EEF8FF", border:`1px solid ${t.border}`, borderRadius:12, padding:"18px", marginBottom:24 }}>
                <div style={{ display:"flex", alignItems:"center", gap:14, marginBottom:14, paddingBottom:14, borderBottom:`1px solid ${t.divider}` }}>
                  <div style={{ width:44, height:44, borderRadius:"50%", background:`linear-gradient(135deg,${t.primaryDark},${t.primaryLight})`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:14, fontWeight:700, color:"#fff", fontFamily:"sans-serif", flexShrink:0 }}>{user.avatar}</div>
                  <div>
                    <div style={{ fontSize:14, fontFamily:"sans-serif", fontWeight:600, color:t.text, marginBottom:2 }}>{user.name}</div>
                    <div style={{ fontSize:12, fontFamily:"sans-serif", color:t.primaryLight }}>{user.email}</div>
                  </div>
                  <div style={{ marginLeft:"auto", padding:"3px 10px", borderRadius:99, background:t.dark?"rgba(30,123,170,0.15)":"#D4EAF5", border:`1px solid ${t.border}`, fontSize:10, fontFamily:"sans-serif", color:t.textMuted }}>{user.role}</div>
                </div>
                {[
                  ["🕐", "Session Duration", sessionDuration],
                  ["📅", "Sign-in Date",     "March 12, 2026"],
                  ["💻", "Access Level",     user.role],
                ].map(([icon, label, value], i) => (
                  <div key={i} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:i<2?10:0, paddingBottom:i<2?10:0, borderBottom:i<2?`1px solid ${t.divider}`:"none" }}>
                    <span style={{ fontSize:12, fontFamily:"sans-serif", color:t.textMuted, display:"flex", alignItems:"center", gap:7 }}><span>{icon}</span>{label}</span>
                    <span style={{ fontSize:12, fontFamily:"sans-serif", color:t.textSub, fontWeight:600 }}>{value}</span>
                  </div>
                ))}
              </div>

              {/* Warning */}
              <div style={{ display:"flex", gap:10, alignItems:"flex-start", padding:"12px 14px", borderRadius:9, background:"rgba(231,76,60,0.05)", border:"1px solid rgba(231,76,60,0.15)", marginBottom:28 }}>
                <span style={{ flexShrink:0, fontSize:14 }}>⚠️</span>
                <p style={{ margin:0, fontSize:12, fontFamily:"sans-serif", color:t.textMuted, lineHeight:1.65 }}>
                  Any <strong style={{ color:t.textSub }}>unsaved changes</strong> will be lost. Make sure you have saved your work before signing out.
                </p>
              </div>

              {/* Action buttons */}
              <div style={{ display:"flex", gap:10 }}>
                <button onClick={onCancel} style={{ flex:1, padding:"13px", borderRadius:10, border:`1.5px solid ${t.border}`, background:"transparent", color:t.textMuted, cursor:"pointer", fontFamily:"sans-serif", fontSize:13, fontWeight:600, letterSpacing:"0.04em", transition:"all 0.2s" }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor=t.primaryLight; e.currentTarget.style.color=t.text; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor=t.border;       e.currentTarget.style.color=t.textMuted; }}
                >← Stay Signed In</button>

                <button onClick={handleLogout} disabled={signingOut} style={{ flex:1.4, padding:"13px", borderRadius:10, border:"none", background:"linear-gradient(135deg,#A93226,#C0392B 50%,#E74C3C)", color:"#fff", cursor:signingOut?"not-allowed":"pointer", fontFamily:"sans-serif", fontSize:13, fontWeight:700, letterSpacing:"0.06em", transition:"all 0.2s", boxShadow:"0 4px 18px rgba(192,57,43,0.45)", opacity:signingOut?0.8:1 }}
                  onMouseEnter={e => { if(!signingOut){ e.currentTarget.style.transform="translateY(-1px)"; e.currentTarget.style.boxShadow="0 8px 26px rgba(192,57,43,0.55)"; }}}
                  onMouseLeave={e => { e.currentTarget.style.transform="translateY(0)"; e.currentTarget.style.boxShadow="0 4px 18px rgba(192,57,43,0.45)"; }}
                >
                  {signingOut ? (
                    <span style={{ display:"inline-flex", alignItems:"center", gap:8 }}>
                      <span style={{ width:13, height:13, border:"2px solid rgba(255,255,255,0.4)", borderTopColor:"#fff", borderRadius:"50%", animation:"spin 0.7s linear infinite", display:"inline-block" }}/>
                      Signing out…
                    </span>
                  ) : "Yes, Sign Me Out 🚪"}
                </button>
              </div>
            </div>
          </div>

          <div style={{ textAlign:"center", marginTop:20, fontSize:11, color:t.footerC, fontFamily:"sans-serif", letterSpacing:"0.18em", textTransform:"uppercase" }}>
            Donation Platform
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin    { to { transform: rotate(360deg); } }
        @keyframes fadeUp  { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
        @keyframes popIn   { from { transform:scale(0.7); opacity:0; } to { transform:scale(1); opacity:1; } }
      `}</style>
    </div>
  );
}
