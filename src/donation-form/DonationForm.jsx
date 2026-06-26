import { useState, useEffect } from "react";
import { ThemeContext, getTheme } from "./theme";
import { AppLogo, ThemeToggle, CurrencySelector } from "./components";
import { CURRENCIES, CAUSES, PRESET_MAP, getCurrencyByCountry, formatAmount } from "./data";
import StepOne       from "./steps/StepOne";
import StepTwo       from "./steps/StepTwo";
import StepThree     from "./steps/StepThree";
import SuccessScreen from "./steps/SuccessScreen";
import AuthModal     from "./AuthModal";
import UserDashboard from "./UserDashboard";
import {
  saveDonation, incrementCampaignRaised, recalculateStats,
  onAuthChange, getUserProfile,
} from "../firebase";

const STEPS = ["Your Gift", "Your Details", "Payment"];

export default function DonationForm() {
  const [isDark, setIsDark] = useState(false);
  const theme = getTheme(isDark);
  const t = theme;

  const [screen,    setScreen]    = useState("form");
  const [showAuth,  setShowAuth]  = useState(false);
  const [user,      setUser]      = useState(null);
  const [authReady, setAuthReady] = useState(false);

  const [step,        setStep]        = useState(1);
  const [loaded,      setLoaded]      = useState(false);
  const [submitting,  setSubmitting]  = useState(false);
  const [submitError, setSubmitError] = useState(null);

  const [currency,        setCurrency]        = useState(CURRENCIES[0]);
  const [detecting,       setDetecting]       = useState(true);
  const [detectedCountry, setDetectedCountry] = useState(null);
  const [manuallyChanged, setManuallyChanged] = useState(false);

  const [selectedCause, setSelectedCause] = useState("education");
  const [frequency,     setFrequency]     = useState("One-time");
  const [amount,        setAmount]        = useState(null);
  const [customAmount,  setCustomAmount]  = useState("");
  const [isCustom,      setIsCustom]      = useState(false);

  const [firstName, setFirstName] = useState("");
  const [lastName,  setLastName]  = useState("");
  const [email,     setEmail]     = useState("");
  const [anonymous, setAnonymous] = useState(false);

  const [payMethod,   setPayMethod]   = useState("mpesa");
  const [cardNumber,  setCardNumber]  = useState("");
  const [expiry,      setExpiry]      = useState("");
  const [cvv,         setCvv]         = useState("");
  const [nameOnCard,  setNameOnCard]  = useState("");
  const [mpesaPhone,  setMpesaPhone]  = useState("");
  const [airtelPhone, setAirtelPhone] = useState("");

  useEffect(() => {
    setTimeout(() => setLoaded(true), 80);
    fetch("https://ipapi.co/json/")
      .then(r => r.json())
      .then(data => {
        const detected = getCurrencyByCountry(data.country_code);
        setDetectedCountry(data.country_code);
        setCurrency(detected);
        setAmount((PRESET_MAP[detected.code] || PRESET_MAP.USD)[2]);
      })
      .catch(() => setAmount(100))
      .finally(() => setDetecting(false));

    const unsub = onAuthChange(async (fbUser) => {
      if (fbUser) {
        const profile = await getUserProfile(fbUser.uid);
        if (profile) setUser({ ...profile, uid: fbUser.uid });
      } else { setUser(null); }
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  const activeCause   = CAUSES.find(c => c.id === selectedCause);
  const displayAmount = isCustom
    ? (parseFloat(customAmount) || 0)
    : (amount ?? (PRESET_MAP[currency.code] || PRESET_MAP.USD)[2]);

  const handleCurrencyChange = c => {
    setCurrency(c); setManuallyChanged(true);
    setIsCustom(false); setCustomAmount("");
    setAmount((PRESET_MAP[c.code] || PRESET_MAP.USD)[2]);
  };

  const handleDonate = async () => {
    setSubmitting(true); setSubmitError(null);
    try {
      await saveDonation({
        donorName: anonymous ? "Anonymous" : `${firstName} ${lastName}`.trim(),
        nameLower: anonymous ? "anonymous" : `${firstName} ${lastName}`.toLowerCase().trim(),
        email:     anonymous ? "" : email,
        amount:    displayAmount, currency: currency.code,
        cause:     activeCause.name,
        method:    payMethod==="mpesa" ? "M-Pesa" : payMethod==="airtel" ? "Airtel Money" : "Card",
        frequency, anonymous,
      });
      await incrementCampaignRaised(activeCause.name, displayAmount);
      await recalculateStats();
      setScreen("success");
    } catch (err) {
      console.error("Donation error:", err);
      setSubmitError("Something went wrong. Please try again.");
    } finally { setSubmitting(false); }
  };

  const handleReset  = () => { setStep(1); setScreen("form"); };
  const handleLogin  = (u) => { setUser(u); setShowAuth(false); setScreen("dashboard"); };
  const handleLogout = ()  => { setUser(null); setScreen("form"); };

  if (!authReady) return (
    <ThemeContext.Provider value={t}>
      <div style={{ minHeight:"100vh", background:t.bgPage, display:"flex", alignItems:"center", justifyContent:"center" }}>
        <div style={{ width:32, height:32, border:`3px solid ${t.primary}44`, borderTopColor:t.primary, borderRadius:"50%", animation:"spin 0.8s linear infinite" }} />
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </div>
    </ThemeContext.Provider>
  );

  if (screen === "dashboard" && user) return (
    <ThemeContext.Provider value={t}>
      <UserDashboard user={user} isDark={isDark} onToggleTheme={() => setIsDark(d => !d)} onLogout={handleLogout} onDonate={() => setScreen("form")} />
    </ThemeContext.Provider>
  );

  if (screen === "success") return (
    <ThemeContext.Provider value={t}>
      <SuccessScreen firstName={firstName} anonymous={anonymous} email={email} displayAmount={displayAmount} currency={currency} selectedCause={selectedCause} isDark={isDark} onToggleTheme={() => setIsDark(d => !d)} onReset={handleReset} />
    </ThemeContext.Provider>
  );

  return (
    <ThemeContext.Provider value={t}>
      <div className="df-outer" style={{ minHeight:"100vh", background:t.bgPage, fontFamily:"Georgia, serif", color:t.text, padding:"36px 24px", position:"relative", overflow:"hidden", transition:"background 0.4s, color 0.3s" }}>

        <div style={{ position:"fixed", top:-120, right:-120, width:550, height:550, borderRadius:"50%", background:`radial-gradient(circle,${t.glowA},transparent 70%)`, pointerEvents:"none" }} />
        <div style={{ position:"fixed", bottom:-160, left:-120, width:600, height:600, borderRadius:"50%", background:`radial-gradient(circle,${t.glowB},transparent 70%)`, pointerEvents:"none" }} />
        <div style={{ position:"fixed", inset:0, backgroundImage:`linear-gradient(${t.gridLine} 1px,transparent 1px),linear-gradient(90deg,${t.gridLine} 1px,transparent 1px)`, backgroundSize:"48px 48px", pointerEvents:"none", opacity:t.dark?0.6:0.8 }} />

        <div style={{ maxWidth:580, margin:"0 auto", position:"relative" }}>

          {/* ── Header ── */}
          <div style={{ marginBottom:28, opacity:loaded?1:0, transform:loaded?"translateY(0)":"translateY(-14px)", transition:"all 0.65s ease" }}>
            <div className="df-header" style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:16 }}>

              {/* Logo */}
              <div style={{ display:"flex", alignItems:"center", gap:12, flexShrink:0 }}>
                <div style={{ width:52, height:52, borderRadius:12, flexShrink:0, boxShadow:`0 4px 16px ${t.primary}44`, display:"flex", alignItems:"center", justifyContent:"center" }}>
                  <AppLogo size={52} />
                </div>
                <div>
                  <h1 style={{ fontSize:22, fontWeight:"bold", margin:0, letterSpacing:"-0.01em", color:t.dark?"#FFFFFF":t.primaryDark, lineHeight:1.15 }}>Donation Platform</h1>
                </div>
              </div>

              {/* Right controls */}
              <div className="df-header-right" style={{ display:"flex", flexDirection:"column", alignItems:"flex-end", gap:10, flexShrink:0 }}>
                {/* Theme + login row */}
                <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                  <span style={{ fontSize:10, letterSpacing:"0.15em", textTransform:"uppercase", color:t.textMuted, fontFamily:"sans-serif" }}>{isDark?"Dark":"Light"}</span>
                  <ThemeToggle isDark={isDark} onToggle={() => setIsDark(d => !d)} />
                  {user ? (
                    <button onClick={() => setScreen("dashboard")} style={{ display:"flex", alignItems:"center", gap:8, padding:"5px 12px 5px 5px", borderRadius:99, border:`1.5px solid ${t.border}`, background:t.dark?"rgba(30,123,170,0.08)":"rgba(30,123,170,0.05)", cursor:"pointer", transition:"all 0.2s", outline:"none" }}
                      onMouseEnter={e=>{ e.currentTarget.style.borderColor=t.primaryLight; e.currentTarget.style.background=t.dark?"rgba(30,123,170,0.16)":"#D4EAF5"; }}
                      onMouseLeave={e=>{ e.currentTarget.style.borderColor=t.border; e.currentTarget.style.background=t.dark?"rgba(30,123,170,0.08)":"rgba(30,123,170,0.05)"; }}>
                      <div style={{ width:26, height:26, borderRadius:"50%", background:`linear-gradient(135deg,${t.primaryDark},${t.primaryLight})`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:9, fontWeight:700, color:"#fff", fontFamily:"sans-serif" }}>{user.avatar}</div>
                      <span style={{ fontSize:12, fontFamily:"sans-serif", color:t.text, fontWeight:600 }}>{user.name.split(" ")[0]}</span>
                    </button>
                  ) : (
                    <button onClick={() => setShowAuth(true)} style={{ display:"flex", alignItems:"center", gap:6, padding:"7px 14px", borderRadius:99, border:`1.5px solid ${t.border}`, background:"transparent", color:t.primaryLight, cursor:"pointer", fontFamily:"sans-serif", fontSize:12, fontWeight:600, transition:"all 0.2s" }}
                      onMouseEnter={e=>{ e.currentTarget.style.borderColor=t.primaryLight; e.currentTarget.style.background=t.dark?"rgba(30,123,170,0.12)":"#D4EAF5"; }}
                      onMouseLeave={e=>{ e.currentTarget.style.borderColor=t.border; e.currentTarget.style.background="transparent"; }}>
                      <span>👤</span> Login
                    </button>
                  )}
                </div>
                {/* Currency row */}
                <div className="df-currency-col" style={{ display:"flex", flexDirection:"column", alignItems:"flex-end", gap:4, width:"100%" }}>
                  <CurrencySelector currency={currency} onChange={handleCurrencyChange} />
                  <div style={{ fontSize:10, fontFamily:"sans-serif", display:"flex", alignItems:"center", gap:5 }}>
                    {detecting ? (
                      <><span style={{ display:"inline-block", width:6, height:6, borderRadius:"50%", background:t.textMuted, animation:"blink 1.2s infinite" }}/><span style={{ color:t.textMuted }}>Detecting…</span></>
                    ) : manuallyChanged ? (
                      <span style={{ color:t.textMuted }}>Manually selected</span>
                    ) : (
                      <><span style={{ color:t.teal }}>●</span><span style={{ color:t.teal, opacity:0.8 }}>Auto-detected{detectedCountry?` · ${detectedCountry}`:""}</span></>
                    )}
                  </div>
                </div>
              </div>
            </div>
            <div style={{ marginTop:18, height:1, background:`linear-gradient(90deg,${t.primary}44,transparent)` }} />
          </div>

          {/* ── Step indicator ── */}
          <div style={{ display:"flex", gap:6, alignItems:"center", marginBottom:22, opacity:loaded?1:0, transition:"opacity 0.6s 0.12s" }}>
            {STEPS.map((s, i) => {
              const n = i+1, done = step>n, active = step===n;
              return (
                <div key={i} style={{ display:"flex", alignItems:"center", gap:6, flex: active ? "1 1 auto" : "0 0 auto" }}>
                  <div style={{ display:"flex", alignItems:"center", gap:7 }}>
                    <div style={{ width:28, height:28, borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontFamily:"sans-serif", fontWeight:done?700:400, background:done?t.primary:active?(t.dark?"rgba(30,123,170,0.2)":"#D4EAF5"):(t.dark?"rgba(255,255,255,0.04)":"rgba(0,0,0,0.04)"), border:`1.5px solid ${done||active?t.primaryLight:t.border}`, color:done?"#fff":active?t.primaryLight:t.textMuted, transition:"all 0.3s", flexShrink:0 }}>
                      {done?"✓":n}
                    </div>
                    <span className="df-step-label" style={{ fontSize:11, fontFamily:"sans-serif", color:active?t.text:t.textMuted, letterSpacing:"0.04em", whiteSpace:"nowrap" }}>{s}</span>
                  </div>
                  {i<2 && <div className="df-step-divider" style={{ width:24, height:1, background:step>n?`${t.primary}88`:t.border, flexShrink:0, transition:"background 0.4s" }} />}
                </div>
              );
            })}
          </div>

          {/* ── Main card ── */}
          <div className="df-card" style={{ background:t.bgCard, border:`1px solid ${t.border}`, borderRadius:20, padding:"30px 26px", opacity:loaded?1:0, transform:loaded?"translateY(0)":"translateY(22px)", transition:"all 0.72s ease 0.16s, background 0.4s, border-color 0.4s", boxShadow:t.dark?"none":`0 4px 32px ${t.shadow}` }}>

            {step===1 && <StepOne selectedCause={selectedCause} setSelectedCause={setSelectedCause} frequency={frequency} setFrequency={setFrequency} amount={amount} setAmount={setAmount} customAmount={customAmount} setCustomAmount={setCustomAmount} isCustom={isCustom} setIsCustom={setIsCustom} currency={currency} displayAmount={displayAmount} />}
            {step===2 && <StepTwo firstName={firstName} setFirstName={setFirstName} lastName={lastName} setLastName={setLastName} email={email} setEmail={setEmail} anonymous={anonymous} setAnonymous={setAnonymous} selectedCause={selectedCause} frequency={frequency} displayAmount={displayAmount} currency={currency} />}
            {step===3 && <StepThree payMethod={payMethod} setPayMethod={setPayMethod} cardNumber={cardNumber} setCardNumber={setCardNumber} expiry={expiry} setExpiry={setExpiry} cvv={cvv} setCvv={setCvv} nameOnCard={nameOnCard} setNameOnCard={setNameOnCard} mpesaPhone={mpesaPhone} setMpesaPhone={setMpesaPhone} airtelPhone={airtelPhone} setAirtelPhone={setAirtelPhone} selectedCause={selectedCause} anonymous={anonymous} firstName={firstName} lastName={lastName} frequency={frequency} currency={currency} displayAmount={displayAmount} />}

            {/* Navigation */}
            <div style={{ marginTop:24 }}>
              {submitError && <div style={{ marginBottom:12, padding:"10px 14px", borderRadius:8, background:"rgba(255,59,59,0.08)", border:"1px solid rgba(255,59,59,0.2)", color:"#FF6B6B", fontFamily:"sans-serif", fontSize:12 }}>⚠️ {submitError}</div>}
              <div style={{ display:"flex", gap:10 }}>
                {step>1 && (
                  <button onClick={()=>setStep(s=>s-1)} style={{ padding:"13px 18px", borderRadius:9, border:`1px solid ${t.border}`, background:"transparent", color:t.textMuted, cursor:"pointer", fontFamily:"sans-serif", fontSize:13, transition:"all 0.2s", flexShrink:0 }}
                    onMouseEnter={e=>{ e.currentTarget.style.borderColor=t.primaryLight; e.currentTarget.style.color=t.text; }}
                    onMouseLeave={e=>{ e.currentTarget.style.borderColor=t.border; e.currentTarget.style.color=t.textMuted; }}>← Back</button>
                )}
                <button onClick={()=>step<3?setStep(s=>s+1):handleDonate()} disabled={submitting} style={{ flex:1, padding:"13px 22px", borderRadius:9, border:"none", background:`linear-gradient(135deg,${t.primaryDark},${t.primary} 60%,${t.primaryLight})`, color:"#fff", cursor:submitting?"not-allowed":"pointer", fontFamily:"sans-serif", fontSize:14, letterSpacing:"0.06em", fontWeight:700, transition:"all 0.2s", boxShadow:`0 4px 22px ${t.primary}55`, opacity:submitting?0.8:1 }}
                  onMouseEnter={e=>{ if(!submitting){ e.currentTarget.style.transform="translateY(-1px)"; e.currentTarget.style.boxShadow=`0 8px 30px ${t.primary}77`; }}}
                  onMouseLeave={e=>{ e.currentTarget.style.transform="translateY(0)"; e.currentTarget.style.boxShadow=`0 4px 22px ${t.primary}55`; }}>
                  {step===3 ? (submitting ? <span style={{ display:"inline-flex", alignItems:"center", gap:10 }}><span style={{ width:14,height:14,border:"2px solid rgba(255,255,255,0.4)",borderTopColor:"#fff",borderRadius:"50%",animation:"spin 0.7s linear infinite",display:"inline-block" }}/>Processing…</span> : `Donate ${formatAmount(displayAmount,currency)}`) : "Continue →"}
                </button>
              </div>
            </div>
          </div>

          <div style={{ textAlign:"center", marginTop:20, fontFamily:"sans-serif", fontSize:11, color:t.footerC, letterSpacing:"0.15em", textTransform:"uppercase" }}>
            Donation Platform
          </div>
        </div>

        <style>{`
          @keyframes blink  { 0%,100%{opacity:1} 50%{opacity:0.25} }
          @keyframes spin   { to{transform:rotate(360deg)} }
          @keyframes fadeUp { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
          input[type=number]::-webkit-inner-spin-button,
          input[type=number]::-webkit-outer-spin-button { -webkit-appearance:none; margin:0; }
          input[type=number] { -moz-appearance:textfield; }
          ::-webkit-scrollbar { width:4px; }
          ::-webkit-scrollbar-track { background:transparent; }
          ::-webkit-scrollbar-thumb { background:${t.scrollThumb}; border-radius:99px; }
          input::placeholder { color:${t.placeholderC} !important; }
        `}</style>
      </div>

      {showAuth && (
        <ThemeContext.Provider value={t}>
          <AuthModal onClose={()=>setShowAuth(false)} onLogin={handleLogin} />
        </ThemeContext.Provider>
      )}
    </ThemeContext.Provider>
  );
}
