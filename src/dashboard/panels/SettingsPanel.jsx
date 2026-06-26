import { useState } from "react";
import { useTheme } from "../theme";
import { ThemeToggle } from "../components";
import { changePassword } from "../../firebase";

export default function SettingsPanel({ isDark, onToggleTheme }) {
  const t = useTheme();

  // Notification toggles
  const [notifEmail,   setNotifEmail]   = useState(true);
  const [notifSMS,     setNotifSMS]     = useState(false);
  const [notifLive,    setNotifLive]    = useState(true);
  const [notifReport,  setNotifReport]  = useState(true);

  // Security toggles
  const [twoFA,        setTwoFA]        = useState(false);
  const [sessionAlert, setSessionAlert] = useState(true);

  // Localisation
  const [currency,  setCurrency]  = useState("USD");
  const [language,  setLanguage]  = useState("English");
  const [timezone,  setTimezone]  = useState("Africa/Nairobi (EAT, UTC+3)");

  // Password change
  const [oldPass,     setOldPass]     = useState("");
  const [newPass,     setNewPass]     = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [passMsg,     setPassMsg]     = useState(null);

  const handleSavePassword = async () => {
    if (!oldPass || !newPass || !confirmPass) { setPassMsg({ ok:false, msg:"Please fill all password fields." }); return; }
    if (newPass !== confirmPass)              { setPassMsg({ ok:false, msg:"New passwords do not match." }); return; }
    if (newPass.length < 8)                  { setPassMsg({ ok:false, msg:"Password must be at least 8 characters." }); return; }
    try {
      await changePassword(oldPass, newPass);
      setPassMsg({ ok:true, msg:"Password changed successfully!" });
      setOldPass(""); setNewPass(""); setConfirmPass("");
      setTimeout(() => setPassMsg(null), 3000);
    } catch (err) {
      const msg = ["auth/wrong-password","auth/invalid-credential"].includes(err.code)
        ? "Current password is incorrect."
        : "Failed to update password. Please try again.";
      setPassMsg({ ok:false, msg });
    }
  };

  // ── Sub-components (local, only used in this file) ──

  const Section = ({ title, sub, children }) => (
    <div style={{ background:t.bgCard, border:`1px solid ${t.border}`, borderRadius:16, padding:"24px 24px", marginBottom:16, boxShadow:t.dark?"none":`0 4px 18px ${t.shadow}` }}>
      <div style={{ marginBottom:18 }}>
        <div style={{ fontSize:15, color:t.text, marginBottom:3 }}>{title}</div>
        {sub && <div style={{ fontSize:12, fontFamily:"sans-serif", color:t.textMuted }}>{sub}</div>}
      </div>
      <div style={{ height:1, background:t.divider, marginBottom:18 }} />
      {children}
    </div>
  );

  const Toggle = ({ value, onChange, label, sub, accent="#1E7BAA" }) => (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"14px 16px", borderRadius:10, background:t.dark?"rgba(30,123,170,0.04)":"rgba(30,123,170,0.03)", border:`1px solid ${t.border}`, marginBottom:10, cursor:"pointer" }}
      onClick={() => onChange(!value)}
    >
      <div>
        <div style={{ fontSize:13, fontFamily:"sans-serif", color:t.text, marginBottom:2 }}>{label}</div>
        {sub && <div style={{ fontSize:11, fontFamily:"sans-serif", color:t.textMuted }}>{sub}</div>}
      </div>
      <div style={{ width:42, height:23, borderRadius:99, background:value?accent:t.dark?"rgba(255,255,255,0.10)":"rgba(0,0,0,0.12)", position:"relative", transition:"background 0.3s", flexShrink:0 }}>
        <div style={{ position:"absolute", top:3, left:value?21:3, width:17, height:17, borderRadius:"50%", background:"#fff", transition:"left 0.3s", boxShadow:"0 1px 4px rgba(0,0,0,0.3)" }} />
      </div>
    </div>
  );

  const Select = ({ label, value, onChange, options }) => (
    <div style={{ marginBottom:16 }}>
      <label style={{ display:"block", fontSize:10, letterSpacing:"0.22em", textTransform:"uppercase", color:t.textMuted, fontFamily:"sans-serif", marginBottom:6 }}>{label}</label>
      <select value={value} onChange={e => onChange(e.target.value)} style={{ width:"100%", background:t.inputBg, border:`1.5px solid ${t.border}`, borderRadius:9, padding:"11px 14px", color:t.text, fontFamily:"sans-serif", fontSize:13, outline:"none", cursor:"pointer" }}>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );

  const PwField = ({ label, value, onChange }) => {
    const [show,    setShow]    = useState(false);
    const [focused, setFocused] = useState(false);
    return (
      <div style={{ marginBottom:14 }}>
        <label style={{ display:"block", fontSize:10, letterSpacing:"0.22em", textTransform:"uppercase", color:t.textMuted, fontFamily:"sans-serif", marginBottom:6 }}>{label}</label>
        <div style={{ display:"flex", alignItems:"center", background:t.inputBg, border:`1.5px solid ${focused?t.borderFocus:t.border}`, borderRadius:9, overflow:"hidden", transition:"all 0.2s", boxShadow:focused?`0 0 0 3px rgba(30,123,170,0.12)`:"none" }}>
          <input type={show?"text":"password"} value={value} onChange={e => onChange(e.target.value)}
            onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
            style={{ flex:1, background:"transparent", border:"none", outline:"none", padding:"11px 14px", color:t.text, fontFamily:"sans-serif", fontSize:14 }} />
          <button onClick={() => setShow(s => !s)} style={{ padding:"0 14px", background:"transparent", border:"none", cursor:"pointer", color:t.textMuted, fontSize:12, fontFamily:"sans-serif" }}>{show?"Hide":"Show"}</button>
        </div>
      </div>
    );
  };

  return (
    <div style={{ animation:"fadeUp 0.3s ease", maxWidth:720 }}>

      {/* Appearance */}
      <Section title="Appearance" sub="Control how the dashboard looks">
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"14px 16px", borderRadius:10, background:t.dark?"rgba(30,123,170,0.04)":"rgba(30,123,170,0.03)", border:`1px solid ${t.border}` }}>
          <div>
            <div style={{ fontSize:13, fontFamily:"sans-serif", color:t.text, marginBottom:2 }}>Dark Mode</div>
            <div style={{ fontSize:11, fontFamily:"sans-serif", color:t.textMuted }}>Switch between dark and light themes</div>
          </div>
          <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
        </div>
      </Section>

      {/* Localisation */}
      <Section title="Localisation" sub="Language, timezone and currency preferences">
        <Select label="Language"         value={language}  onChange={setLanguage}  options={["English","Swahili","French","Spanish","Arabic"]} />
        <Select label="Timezone"         value={timezone}  onChange={setTimezone}  options={["Africa/Nairobi (EAT, UTC+3)","UTC","America/New_York (EST)","Europe/London (GMT)","Asia/Dubai (GST)"]} />
        <Select label="Currency Display" value={currency}  onChange={setCurrency}  options={["USD — US Dollar","KES — Kenyan Shilling","EUR — Euro","GBP — British Pound","NGN — Nigerian Naira"]} />
      </Section>

      {/* Notifications */}
      <Section title="Notifications" sub="Choose which alerts you receive">
        <Toggle value={notifEmail}  onChange={setNotifEmail}  label="Email Notifications"  sub="Receive updates and reports via email" />
        <Toggle value={notifSMS}    onChange={setNotifSMS}    label="SMS Notifications"     sub="Receive urgent alerts by text message" />
        <Toggle value={notifLive}   onChange={setNotifLive}   label="Live Donation Alerts"  sub="Be notified when new donations come in" />
        <Toggle value={notifReport} onChange={setNotifReport} label="Weekly Report Digest"  sub="Get a summary email every Monday morning" />
      </Section>

      {/* Security */}
      <Section title="Security" sub="Manage your account security settings">
        <Toggle value={twoFA}        onChange={setTwoFA}        label="Two-Factor Authentication" sub="Require a code on every login"           accent="#4CC764" />
        <Toggle value={sessionAlert} onChange={setSessionAlert} label="New Device Alerts"         sub="Alert me when a new device signs in"     accent="#4CC764" />
        <div style={{ height:1, background:t.divider, margin:"16px 0" }} />
        <div style={{ fontSize:13, color:t.text, marginBottom:14 }}>Change Password</div>
        <PwField label="Current Password" value={oldPass}     onChange={setOldPass} />
        <PwField label="New Password"     value={newPass}     onChange={setNewPass} />
        <PwField label="Confirm Password" value={confirmPass} onChange={setConfirmPass} />
        {passMsg && (
          <div style={{ padding:"10px 14px", borderRadius:8, background:passMsg.ok?"rgba(76,199,100,0.08)":"rgba(255,59,59,0.08)", border:`1px solid ${passMsg.ok?"rgba(76,199,100,0.25)":"rgba(255,59,59,0.2)"}`, color:passMsg.ok?"#4CC764":"#FF6B6B", fontFamily:"sans-serif", fontSize:12, marginBottom:14 }}>
            {passMsg.ok ? "✓" : "⚠️"} {passMsg.msg}
          </div>
        )}
        <button onClick={handleSavePassword} style={{ padding:"10px 22px", borderRadius:9, border:"none", background:`linear-gradient(135deg,${t.primaryDark},${t.primary})`, color:"#fff", cursor:"pointer", fontFamily:"sans-serif", fontSize:13, fontWeight:600, transition:"all 0.2s", boxShadow:`0 3px 12px ${t.primary}44` }}
          onMouseEnter={e => e.currentTarget.style.transform="translateY(-1px)"}
          onMouseLeave={e => e.currentTarget.style.transform="translateY(0)"}
        >Update Password</button>
      </Section>

      {/* Danger zone */}
      <Section title="Danger Zone" sub="Irreversible account actions">
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"14px 16px", borderRadius:10, background:"rgba(231,76,60,0.04)", border:"1px solid rgba(231,76,60,0.2)" }}>
          <div>
            <div style={{ fontSize:13, fontFamily:"sans-serif", color:"#E74C3C", marginBottom:2 }}>Delete Account</div>
            <div style={{ fontSize:11, fontFamily:"sans-serif", color:t.textMuted }}>Permanently remove your account and all data</div>
          </div>
          <button style={{ padding:"7px 16px", borderRadius:8, border:"1px solid rgba(231,76,60,0.4)", background:"transparent", color:"#E74C3C", cursor:"pointer", fontFamily:"sans-serif", fontSize:12, fontWeight:600 }}>Delete</button>
        </div>
      </Section>
    </div>
  );
}
