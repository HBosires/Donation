// ─────────────────────────────────────────────
//  Success screen shown after a donation is saved
// ─────────────────────────────────────────────
import { useTheme } from "../theme";
import { ThemeToggle } from "../components";
import { CAUSES, formatAmount } from "../data";

export default function SuccessScreen({
  firstName,
  anonymous,
  email,
  displayAmount,
  currency,
  selectedCause,
  isDark,
  onToggleTheme,
  onReset,
}) {
  const t = useTheme();
  const activeCause = CAUSES.find(c => c.id === selectedCause);

  return (
    <div style={{ minHeight:"100vh", background:t.bgPage, display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"Georgia, serif", color:t.text, padding:24, position:"relative", overflow:"hidden", transition:"background 0.4s" }}>
      {/* Background glow */}
      <div style={{ position:"fixed", top:-80, left:"50%", transform:"translateX(-50%)", width:600, height:400, borderRadius:"50%", background:`radial-gradient(circle,${t.glowA},transparent 70%)`, pointerEvents:"none" }} />

      <div style={{ textAlign:"center", maxWidth:420, position:"relative" }}>
        {/* Animated tick */}
        <div style={{ width:84, height:84, borderRadius:"50%", border:`2.5px solid ${t.primaryLight}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:34, margin:"0 auto 24px", boxShadow:`0 0 48px ${t.primary}55`, animation:"popIn 0.5s cubic-bezier(0.175,0.885,0.32,1.275)", background:t.dark?"rgba(30,123,170,0.1)":"#E8F4FC" }}>✓</div>

        <div style={{ fontSize:11, letterSpacing:"0.35em", textTransform:"uppercase", color:t.primaryLight, marginBottom:10, fontFamily:"sans-serif" }}>Thank You for Giving</div>

        <h2 style={{ fontSize:34, fontWeight:"normal", margin:"0 0 14px", letterSpacing:"-0.02em" }}>
          {anonymous ? "Your gift" : `${firstName}'s gift`}<br />is changing lives.
        </h2>

        <p style={{ color:t.textMuted, fontFamily:"sans-serif", fontSize:14, lineHeight:1.75, marginBottom:10 }}>
          {formatAmount(displayAmount, currency)} · {activeCause.name}
        </p>

        <p style={{ color:t.textMuted, fontFamily:"sans-serif", fontSize:13, lineHeight:1.7, marginBottom:32 }}>
          A confirmation has been sent to {email || "your email"}.
        </p>

        {/* Theme toggle */}
        <div style={{ display:"flex", justifyContent:"center", gap:12, marginBottom:28 }}>
          <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
        </div>

        {/* Reset button */}
        <button onClick={onReset} style={{ padding:"12px 32px", background:"transparent", border:`1px solid ${t.border}`, borderRadius:99, color:t.text, cursor:"pointer", fontFamily:"sans-serif", fontSize:13, letterSpacing:"0.1em", transition:"all 0.2s" }}
          onMouseEnter={e => { e.currentTarget.style.borderColor=t.primaryLight; e.currentTarget.style.color=t.primaryLight; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor=t.border;       e.currentTarget.style.color=t.text; }}
        >Make Another Donation</button>
      </div>

      <style>{`@keyframes popIn { from { transform:scale(0); opacity:0; } to { transform:scale(1); opacity:1; } }`}</style>
    </div>
  );
}
