// ─────────────────────────────────────────────
//  Step 3 — Payment method & donation summary
// ─────────────────────────────────────────────
import { useTheme } from "../theme";
import { SectionLabel, InputField, CardInput } from "../components";
import { CAUSES, formatAmount } from "../data";

export default function StepThree({
  payMethod,    setPayMethod,
  cardNumber,   setCardNumber,
  expiry,       setExpiry,
  cvv,          setCvv,
  nameOnCard,   setNameOnCard,
  mpesaPhone,   setMpesaPhone,
  airtelPhone,  setAirtelPhone,
  selectedCause,
  anonymous,
  firstName,
  lastName,
  frequency,
  currency,
  displayAmount,
}) {
  const t = useTheme();
  const activeCause = CAUSES.find(c => c.id === selectedCause);

  const formatExpiry = v => {
    const d = v.replace(/\D/g,"").slice(0,4);
    return d.length >= 3 ? d.slice(0,2)+"/"+d.slice(2) : d;
  };

  const PAY_METHODS = [
    { id:"mpesa",  label:"M-Pesa",  sub:"Safaricom",       accent:"#4CC764", icon:"M" },
    { id:"airtel", label:"Airtel",  sub:"Airtel Money",    accent:"#FF3B3B", icon:"A" },
    { id:"card",   label:"Card",    sub:"Visa / Mastercard", accent:t.primaryLight, icon:"💳" },
  ];

  return (
    <div>
      <SectionLabel>Payment Method</SectionLabel>

      {/* ── Method tabs ── */}
      <div className="df-pay-tabs" style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:9, marginBottom:24 }}>
        {PAY_METHODS.map(pm => {
          const active = payMethod === pm.id;
          return (
            <div key={pm.id} className="df-pay-tab" onClick={() => setPayMethod(pm.id)} style={{
              padding:"14px 10px", borderRadius:11, cursor:"pointer", textAlign:"center",
              border:`1.5px solid ${active?pm.accent:t.border}`,
              background: active?(t.dark?`${pm.accent}18`:`${pm.accent}14`):(t.dark?"rgba(255,255,255,0.015)":"rgba(0,0,0,0.015)"),
              boxShadow: active?`0 0 18px ${pm.accent}28`:"none",
              transition:"all 0.2s",
            }}>
              <div style={{ marginBottom:7, display:"flex", justifyContent:"center" }}>
                <div style={{ width:36, height:36, borderRadius:8, background:active?(t.dark?`${pm.accent}18`:`${pm.accent}14`):(t.dark?"rgba(255,255,255,0.04)":"rgba(0,0,0,0.04)"), display:"flex", alignItems:"center", justifyContent:"center", border:`1px solid ${active?pm.accent+"44":t.border}` }}>
                  {pm.id === "card" ? (
                    <svg width="22" height="16" viewBox="0 0 22 16" fill="none">
                      <rect x="0.5" y="0.5" width="21" height="15" rx="2.5" fill={active?t.primary:(t.dark?"#1A3040":"#D4EAF5")} stroke={active?t.primaryLight:t.border} strokeWidth="1"/>
                      <rect x="0" y="4" width="22" height="3.5" fill={active?t.primaryLight:(t.dark?"#2A4A5A":"#A8C8DA")} opacity="0.7"/>
                      <rect x="2" y="10" width="7" height="2" rx="1" fill={active?"white":(t.dark?"#3A6A8A":"#7AAAC0")} opacity="0.8"/>
                    </svg>
                  ) : (
                    <svg width="22" height="22" viewBox="0 0 40 40" fill="none">
                      <circle cx="20" cy="20" r="18" fill={active?pm.accent:(t.dark?pm.accent+"33":pm.accent+"22")} />
                      <text x="20" y="26" textAnchor="middle" fontSize="14" fontWeight="bold" fill={active?"white":pm.accent} fontFamily="sans-serif">{pm.icon}</text>
                    </svg>
                  )}
                </div>
              </div>
              <div style={{ fontSize:13, fontFamily:"sans-serif", fontWeight:600, color:active?pm.accent:t.textMuted, marginBottom:2 }}>{pm.label}</div>
              <div style={{ fontSize:10, color:t.textMuted, fontFamily:"sans-serif" }}>{pm.sub}</div>
            </div>
          );
        })}
      </div>

      {/* ── M-Pesa fields ── */}
      {payMethod === "mpesa" && (
        <div style={{ animation:"fadeUp 0.25s ease" }}>
          <div style={{ marginBottom:16, padding:"12px 15px", borderRadius:9, background:t.dark?"rgba(76,199,100,0.07)":"rgba(76,199,100,0.08)", border:"1px solid rgba(76,199,100,0.2)", display:"flex", gap:10, alignItems:"flex-start" }}>
            <span style={{ fontSize:16, flexShrink:0 }}>📱</span>
            <div style={{ fontFamily:"sans-serif", fontSize:12, color:"#4CC764", lineHeight:1.6 }}>
              Enter your M-Pesa registered number. You'll receive a push notification to confirm payment.
            </div>
          </div>
          <div style={{ marginBottom:18 }}>
            <label style={{ display:"block", fontSize:10, letterSpacing:"0.22em", textTransform:"uppercase", color:t.textMuted, fontFamily:"sans-serif", marginBottom:7 }}>M-Pesa Phone Number</label>
            <div style={{ display:"flex", alignItems:"center", background:t.dark?"rgba(76,199,100,0.05)":"rgba(76,199,100,0.04)", border:`1.5px solid ${mpesaPhone?"#4CC76466":t.border}`, borderRadius:9, overflow:"hidden", transition:"all 0.2s" }}>
              <div style={{ padding:"0 12px", borderRight:`1px solid ${t.divider}`, color:"#4CC764", fontFamily:"sans-serif", fontSize:14, whiteSpace:"nowrap", display:"flex", alignItems:"center", height:"100%", minHeight:48 }}>🇰🇪 +254</div>
              <input type="tel" placeholder="7XX XXX XXX" value={mpesaPhone}
                onChange={e => setMpesaPhone(e.target.value.replace(/\D/g,"").slice(0,9))}
                style={{ flex:1, background:"transparent", border:"none", outline:"none", padding:"13px 15px", color:t.text, fontFamily:"Georgia, serif", fontSize:15, letterSpacing:"0.06em" }} />
            </div>
          </div>
          <div style={{ padding:"11px 14px", borderRadius:8, background:t.dark?"rgba(76,199,100,0.05)":"rgba(76,199,100,0.06)", border:"1px solid rgba(76,199,100,0.15)", fontFamily:"sans-serif", fontSize:11, color:t.textMuted, lineHeight:1.7 }}>
            <strong style={{ color:"#4CC764", display:"block", marginBottom:4 }}>How it works:</strong>
            1. Enter your number and click Donate<br/>
            2. Check your phone for the M-Pesa STK push<br/>
            3. Enter your M-Pesa PIN to complete
          </div>
        </div>
      )}

      {/* ── Airtel Money fields ── */}
      {payMethod === "airtel" && (
        <div style={{ animation:"fadeUp 0.25s ease" }}>
          <div style={{ marginBottom:16, padding:"12px 15px", borderRadius:9, background:t.dark?"rgba(255,59,59,0.07)":"rgba(255,59,59,0.06)", border:"1px solid rgba(255,59,59,0.2)", display:"flex", gap:10, alignItems:"flex-start" }}>
            <span style={{ fontSize:16, flexShrink:0 }}>📲</span>
            <div style={{ fontFamily:"sans-serif", fontSize:12, color:"#FF6B6B", lineHeight:1.6 }}>
              Enter your Airtel Money registered number. You'll receive a USSD prompt to authorise the payment.
            </div>
          </div>
          <div style={{ marginBottom:18 }}>
            <label style={{ display:"block", fontSize:10, letterSpacing:"0.22em", textTransform:"uppercase", color:t.textMuted, fontFamily:"sans-serif", marginBottom:7 }}>Airtel Money Phone Number</label>
            <div style={{ display:"flex", alignItems:"center", background:t.dark?"rgba(255,59,59,0.05)":"rgba(255,59,59,0.04)", border:`1.5px solid ${airtelPhone?"#FF3B3B66":t.border}`, borderRadius:9, overflow:"hidden", transition:"all 0.2s" }}>
              <div style={{ padding:"0 12px", borderRight:`1px solid ${t.divider}`, color:"#FF6B6B", fontFamily:"sans-serif", fontSize:14, whiteSpace:"nowrap", display:"flex", alignItems:"center", height:"100%", minHeight:48 }}>🇰🇪 +254</div>
              <input type="tel" placeholder="7XX XXX XXX" value={airtelPhone}
                onChange={e => setAirtelPhone(e.target.value.replace(/\D/g,"").slice(0,9))}
                style={{ flex:1, background:"transparent", border:"none", outline:"none", padding:"13px 15px", color:t.text, fontFamily:"Georgia, serif", fontSize:15, letterSpacing:"0.06em" }} />
            </div>
          </div>
          <div style={{ padding:"11px 14px", borderRadius:8, background:t.dark?"rgba(255,59,59,0.05)":"rgba(255,59,59,0.05)", border:"1px solid rgba(255,59,59,0.15)", fontFamily:"sans-serif", fontSize:11, color:t.textMuted, lineHeight:1.7 }}>
            <strong style={{ color:"#FF6B6B", display:"block", marginBottom:4 }}>How it works:</strong>
            1. Enter your Airtel number and click Donate<br/>
            2. You'll receive a USSD prompt on your phone<br/>
            3. Follow the prompts to authorise payment
          </div>
        </div>
      )}

      {/* ── Card fields ── */}
      {payMethod === "card" && (
        <div style={{ animation:"fadeUp 0.25s ease" }}>
          <CardInput value={cardNumber} onChange={setCardNumber} />
          <InputField label="Name on Card" placeholder="Eleanor Voss" value={nameOnCard} onChange={e => setNameOnCard(e.target.value)} />
          <div className="df-expiry-grid" style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
            <div>
              <label style={{ display:"block", fontSize:10, letterSpacing:"0.22em", textTransform:"uppercase", color:t.textMuted, fontFamily:"sans-serif", marginBottom:7 }}>Expiry</label>
              <div style={{ display:"flex", alignItems:"center", background:t.inputBg, border:`1.5px solid ${t.border}`, borderRadius:9, overflow:"hidden" }}>
                <input type="text" placeholder="MM/YY" value={expiry} onChange={e => setExpiry(formatExpiry(e.target.value))}
                  style={{ flex:1, background:"transparent", border:"none", outline:"none", padding:"13px 15px", color:t.text, fontFamily:"Georgia, serif", fontSize:15 }} />
              </div>
            </div>
            <div>
              <label style={{ display:"block", fontSize:10, letterSpacing:"0.22em", textTransform:"uppercase", color:t.textMuted, fontFamily:"sans-serif", marginBottom:7 }}>CVV</label>
              <div style={{ display:"flex", alignItems:"center", background:t.inputBg, border:`1.5px solid ${t.border}`, borderRadius:9, overflow:"hidden" }}>
                <input type="text" placeholder="···" value={cvv} maxLength={4} onChange={e => setCvv(e.target.value.replace(/\D/g,""))}
                  style={{ flex:1, background:"transparent", border:"none", outline:"none", padding:"13px 15px", color:t.text, fontFamily:"Georgia, serif", fontSize:15 }} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Donation summary ── */}
      <div style={{ marginTop:22, padding:"18px", borderRadius:11, background:t.summaryBg, border:`1px solid ${t.border}`, transition:"background 0.4s, border-color 0.4s" }}>
        <div style={{ fontSize:10, letterSpacing:"0.2em", textTransform:"uppercase", color:t.textMuted, fontFamily:"sans-serif", marginBottom:14 }}>Donation Summary</div>
        {[
          ["Cause",     `${activeCause.icon} ${activeCause.name}`],
          ["Donor",     anonymous ? "Anonymous" : `${firstName} ${lastName}`.trim() || "—"],
          ["Currency",  `${currency.flag} ${currency.code} — ${currency.name}`],
          ["Method",    payMethod==="mpesa"?"📱 M-Pesa":payMethod==="airtel"?"📲 Airtel Money":"💳 Card"],
          ["Frequency", frequency],
          ["Total",     formatAmount(displayAmount, currency)],
        ].map(([k, v], i) => (
          <div key={i} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:i<5?10:0, paddingBottom:i<5?10:0, borderBottom:i<5?`1px solid ${t.divider}`:"none", fontFamily:"sans-serif", fontSize:13 }}>
            <span style={{ color:t.textMuted }}>{k}</span>
            <span style={{ color:i===5?t.primaryLight:t.text, fontSize:i===5?18:13, fontFamily:i===5?"Georgia, serif":"sans-serif" }}>{v}</span>
          </div>
        ))}
      </div>

      {/* Security notice */}
      <div style={{ display:"flex", alignItems:"flex-start", gap:8, marginTop:14, fontFamily:"sans-serif", fontSize:11, color:t.textMuted, lineHeight:1.5 }}>
        <span style={{ flexShrink:0, marginTop:1 }}>🔒</span>
        <span>Payments are encrypted and processed securely. This platform never stores your payment details.</span>
      </div>
    </div>
  );
}
