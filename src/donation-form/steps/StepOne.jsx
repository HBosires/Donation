// ─────────────────────────────────────────────
//  Step 1 — Choose a cause, frequency & amount
// ─────────────────────────────────────────────
import { useTheme } from "../theme";
import { SectionLabel } from "../components";
import { CAUSES, FREQUENCIES, PRESET_MAP, formatAmount } from "../data";

export default function StepOne({
  selectedCause, setSelectedCause,
  frequency,     setFrequency,
  amount,        setAmount,
  customAmount,  setCustomAmount,
  isCustom,      setIsCustom,
  currency,
  displayAmount,
}) {
  const t       = useTheme();
  const presets = PRESET_MAP[currency.code] || PRESET_MAP.USD;
  const activeCause = CAUSES.find(c => c.id === selectedCause);

  return (
    <div>
      {/* ── Cause grid ── */}
      <SectionLabel>Choose a Cause</SectionLabel>
      <div className="df-cause-grid" style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:26 }}>
        {CAUSES.map(c => (
          <div key={c.id} onClick={() => setSelectedCause(c.id)} style={{
            padding:"14px 15px", borderRadius:11, cursor:"pointer",
            border:`1.5px solid ${selectedCause===c.id ? t.primaryLight+"99" : t.border}`,
            background: selectedCause===c.id ? (t.dark?"rgba(30,123,170,0.14)":"#D4EAF5") : (t.dark?"rgba(255,255,255,0.015)":"rgba(0,0,0,0.015)"),
            transition:"all 0.2s",
            boxShadow: selectedCause===c.id ? `0 0 18px ${t.primary}28` : "none",
          }}
            onMouseEnter={e => { if(selectedCause!==c.id) e.currentTarget.style.background=t.dark?"rgba(30,123,170,0.07)":"#EEF8FF"; }}
            onMouseLeave={e => { if(selectedCause!==c.id) e.currentTarget.style.background=t.dark?"rgba(255,255,255,0.015)":"rgba(0,0,0,0.015)"; }}
          >
            <div style={{ fontSize:20, marginBottom:5 }}>{c.icon}</div>
            <div style={{ fontSize:13, marginBottom:2, color:selectedCause===c.id?t.primaryLight:t.text }}>{c.name}</div>
            <div style={{ fontSize:11, color:t.textMuted, fontFamily:"sans-serif" }}>{c.desc}</div>
          </div>
        ))}
      </div>

      {/* ── Frequency tabs ── */}
      <SectionLabel>Frequency</SectionLabel>
      <div style={{ display:"flex", gap:8, marginBottom:26 }}>
        {FREQUENCIES.map(f => (
          <button key={f} onClick={() => setFrequency(f)} style={{
            flex:1, padding:"9px 0", borderRadius:8, cursor:"pointer",
            border:`1.5px solid ${frequency===f ? t.primaryLight+"AA" : t.border}`,
            background: frequency===f ? (t.dark?"rgba(30,123,170,0.15)":"#D4EAF5") : "transparent",
            color: frequency===f ? t.primaryLight : t.textMuted,
            fontFamily:"sans-serif", fontSize:12, transition:"all 0.2s",
          }}>{f}</button>
        ))}
      </div>

      {/* ── Amount header ── */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
        <SectionLabel noMargin>Select Amount</SectionLabel>
        <div style={{ display:"flex", alignItems:"center", gap:5, padding:"3px 10px", borderRadius:99, background:t.dark?"rgba(30,123,170,0.08)":"#E8F4FC", border:`1px solid ${t.border}`, fontFamily:"sans-serif", fontSize:11, color:t.textMuted }}>
          <span>{currency.flag}</span>
          <span style={{ letterSpacing:"0.05em" }}>{currency.code}</span>
        </div>
      </div>

      {/* ── Preset buttons ── */}
      <div className="df-presets-grid" style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:8, marginBottom:11 }}>
        {presets.map(a => (
          <button key={a} onClick={() => { setAmount(a); setIsCustom(false); setCustomAmount(""); }} style={{
            padding:"11px 4px", borderRadius:8, cursor:"pointer",
            border:`1.5px solid ${!isCustom&&amount===a ? t.primaryLight+"AA" : t.border}`,
            background: !isCustom&&amount===a ? (t.dark?"rgba(30,123,170,0.15)":"#D4EAF5") : "transparent",
            color: !isCustom&&amount===a ? t.primaryLight : t.textMuted,
            fontFamily:"Georgia, serif", fontSize:13, transition:"all 0.2s",
          }}>{formatAmount(a, currency)}</button>
        ))}
      </div>

      {/* ── Custom amount input ── */}
      <div style={{ display:"flex", alignItems:"center", background:t.inputBg, border:`1.5px solid ${isCustom?t.primaryLight:t.border}`, borderRadius:9, overflow:"hidden", transition:"all 0.2s", boxShadow:isCustom?`0 0 0 3px rgba(30,123,170,0.15)`:"none" }}>
        <span style={{ padding:"0 6px 0 15px", color:t.textMuted, fontFamily:"sans-serif", fontSize:14 }}>{currency.symbol}</span>
        <input type="number" placeholder="Custom amount" value={customAmount}
          onChange={e => { setCustomAmount(e.target.value); setIsCustom(true); }}
          onFocus={() => setIsCustom(true)}
          style={{ flex:1, background:"transparent", border:"none", outline:"none", padding:"12px 8px", color:t.text, fontFamily:"Georgia, serif", fontSize:15 }} />
        <span style={{ padding:"0 15px 0 4px", color:t.textMuted, fontFamily:"sans-serif", fontSize:11 }}>{currency.code}</span>
      </div>

      {/* ── Live preview pill ── */}
      {displayAmount > 0 && (
        <div style={{ marginTop:18, padding:"11px 16px", borderRadius:9, background:t.dark?"rgba(30,123,170,0.1)":"#E8F4FC", border:`1px solid ${t.primary}33`, display:"flex", justifyContent:"space-between", alignItems:"center", fontFamily:"sans-serif", fontSize:13 }}>
          <span style={{ color:t.textMuted }}>{frequency} · {activeCause.name}</span>
          <span style={{ color:t.primaryLight, fontSize:18, fontFamily:"Georgia, serif" }}>{formatAmount(displayAmount, currency)}</span>
        </div>
      )}
    </div>
  );
}
