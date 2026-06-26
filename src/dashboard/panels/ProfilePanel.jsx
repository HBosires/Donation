import { useState } from "react";
import { useTheme } from "../theme";
import { updateUserProfile } from "../../firebase";

export default function ProfilePanel({ user }) {
  const t = useTheme();
  const [editing, setEditing] = useState(false);
  const [fname,   setFname]   = useState(user.name.split(" ")[0]);
  const [lname,   setLname]   = useState(user.name.split(" ").slice(1).join(" "));
  const [email]               = useState(user.email); // email is read-only (Firebase Auth owns it)
  const [phone,   setPhone]   = useState("+254 700 000 000");
  const [bio,     setBio]     = useState("Platform administrator managing donor relations and campaign oversight.");
  const [saved,   setSaved]   = useState(false);

  const handleSave = async () => {
    try {
      await updateUserProfile(user.uid, { name:`${fname} ${lname}`.trim(), phone, bio });
      setEditing(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error("Profile save error:", err);
    }
  };

  // ── Reusable form field ──────────────────────
  const Field = ({ label, value, onChange, disabled, type="text", multiline }) => {
    const [focused, setFocused] = useState(false);
    return (
      <div style={{ marginBottom:18 }}>
        <label style={{ display:"block", fontSize:10, letterSpacing:"0.22em", textTransform:"uppercase", color:t.textMuted, fontFamily:"sans-serif", marginBottom:6 }}>{label}</label>
        {multiline ? (
          <textarea value={value} onChange={e => onChange(e.target.value)} disabled={disabled} rows={3}
            onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
            style={{ width:"100%", background:disabled?t.dark?"rgba(30,123,170,0.03)":t.bg:t.inputBg, border:`1.5px solid ${focused?t.borderFocus:t.border}`, borderRadius:9, padding:"11px 14px", color:disabled?t.textMuted:t.text, fontFamily:"sans-serif", fontSize:13, resize:"vertical", outline:"none", transition:"all 0.2s", boxSizing:"border-box", boxShadow:focused?`0 0 0 3px rgba(30,123,170,0.12)`:"none" }} />
        ) : (
          <div style={{ display:"flex", alignItems:"center", background:disabled?t.dark?"rgba(30,123,170,0.03)":t.bg:t.inputBg, border:`1.5px solid ${focused?t.borderFocus:t.border}`, borderRadius:9, overflow:"hidden", transition:"all 0.2s", boxShadow:focused?`0 0 0 3px rgba(30,123,170,0.12)`:"none" }}>
            <input type={type} value={value} onChange={e => onChange(e.target.value)} disabled={disabled}
              onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
              style={{ flex:1, background:"transparent", border:"none", outline:"none", padding:"11px 14px", color:disabled?t.textMuted:t.text, fontFamily:"sans-serif", fontSize:14 }} />
          </div>
        )}
      </div>
    );
  };

  const ACTIVITY = [
    { action:"Logged in",            time:"Just now",   icon:"🔑" },
    { action:"Viewed donor report",  time:"1h ago",     icon:"📊" },
    { action:"Updated campaign",     time:"Yesterday",  icon:"✏️" },
    { action:"Exported CSV report",  time:"2 days ago", icon:"📁" },
    { action:"Added donor record",   time:"3 days ago", icon:"➕" },
  ];

  return (
    <div style={{ animation:"fadeUp 0.3s ease" }}>
      {saved && (
        <div style={{ marginBottom:16, padding:"12px 18px", borderRadius:10, background:"rgba(76,199,100,0.1)", border:"1px solid rgba(76,199,100,0.25)", color:"#4CC764", fontFamily:"sans-serif", fontSize:13, display:"flex", alignItems:"center", gap:9 }}>
          <span>✓</span> Profile updated successfully!
        </div>
      )}

      <div className="db-profile-grid" style={{ display:"grid", gridTemplateColumns:"1fr 1.6fr", gap:16 }}>

        {/* Left column — avatar, stats, activity */}
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>

          {/* Avatar card */}
          <div style={{ background:t.bgCard, border:`1px solid ${t.border}`, borderRadius:16, padding:"28px 22px", textAlign:"center", boxShadow:t.dark?"none":`0 4px 18px ${t.shadow}` }}>
            <div style={{ width:80, height:80, borderRadius:"50%", background:`linear-gradient(135deg,${t.primaryDark},${t.primaryLight})`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:26, fontWeight:700, color:"#fff", fontFamily:"sans-serif", margin:"0 auto 14px", boxShadow:`0 6px 24px ${t.primary}44` }}>
              {user.avatar}
            </div>
            <div style={{ fontSize:16, fontWeight:600, color:t.text, fontFamily:"sans-serif", marginBottom:4 }}>{fname} {lname}</div>
            <div style={{ fontSize:11, fontFamily:"sans-serif", color:t.primaryLight, marginBottom:6 }}>{user.email}</div>
            <div style={{ display:"inline-block", padding:"3px 12px", borderRadius:99, background:t.badgeBg, border:`1px solid ${t.border}`, fontSize:11, fontFamily:"sans-serif", color:t.textMuted }}>{user.role}</div>
          </div>

          {/* Account stats */}
          <div style={{ background:t.bgCard, border:`1px solid ${t.border}`, borderRadius:16, padding:"20px 22px", boxShadow:t.dark?"none":`0 4px 18px ${t.shadow}` }}>
            <div style={{ fontSize:10, letterSpacing:"0.25em", textTransform:"uppercase", color:t.textMuted, fontFamily:"sans-serif", marginBottom:14 }}>Account Stats</div>
            {[
              ["Member Since", "Jan 2025"],
              ["Last Login",   "Today, 09:14 AM"],
              ["Reports Run",  "47"],
              ["Sessions",     "132"],
            ].map(([k, v], i) => (
              <div key={i} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", paddingBottom:10, marginBottom:10, borderBottom:i<3?`1px solid ${t.divider}`:"none" }}>
                <span style={{ fontSize:12, fontFamily:"sans-serif", color:t.textMuted }}>{k}</span>
                <span style={{ fontSize:12, fontFamily:"sans-serif", color:t.text, fontWeight:600 }}>{v}</span>
              </div>
            ))}
          </div>

          {/* Recent activity */}
          <div style={{ background:t.bgCard, border:`1px solid ${t.border}`, borderRadius:16, padding:"20px 22px", boxShadow:t.dark?"none":`0 4px 18px ${t.shadow}` }}>
            <div style={{ fontSize:10, letterSpacing:"0.25em", textTransform:"uppercase", color:t.textMuted, fontFamily:"sans-serif", marginBottom:14 }}>Recent Activity</div>
            {ACTIVITY.map((a, i) => (
              <div key={i} style={{ display:"flex", alignItems:"center", gap:10, paddingBottom:10, marginBottom:10, borderBottom:i<ACTIVITY.length-1?`1px solid ${t.divider}`:"none" }}>
                <span style={{ fontSize:14, flexShrink:0 }}>{a.icon}</span>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontSize:12, fontFamily:"sans-serif", color:t.text, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{a.action}</div>
                  <div style={{ fontSize:10, fontFamily:"sans-serif", color:t.textMuted }}>{a.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right column — editable form */}
        <div style={{ background:t.bgCard, border:`1px solid ${t.border}`, borderRadius:16, padding:"26px 26px", boxShadow:t.dark?"none":`0 4px 18px ${t.shadow}` }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:22 }}>
            <div>
              <div style={{ fontSize:10, letterSpacing:"0.25em", textTransform:"uppercase", color:t.textMuted, fontFamily:"sans-serif", marginBottom:4 }}>Account Details</div>
              <div style={{ fontSize:18, color:t.text }}>Profile Information</div>
            </div>
            {!editing ? (
              <button onClick={() => setEditing(true)} style={{ padding:"8px 18px", borderRadius:9, border:`1px solid ${t.border}`, background:"transparent", color:t.primaryLight, cursor:"pointer", fontFamily:"sans-serif", fontSize:12, fontWeight:600, transition:"all 0.2s" }}
                onMouseEnter={e => { e.currentTarget.style.background=t.dark?"rgba(30,123,170,0.12)":"#EEF8FF"; e.currentTarget.style.borderColor=t.primaryLight; }}
                onMouseLeave={e => { e.currentTarget.style.background="transparent"; e.currentTarget.style.borderColor=t.border; }}
              >✏️ Edit Profile</button>
            ) : (
              <div style={{ display:"flex", gap:8 }}>
                <button onClick={() => setEditing(false)} style={{ padding:"8px 14px", borderRadius:9, border:`1px solid ${t.border}`, background:"transparent", color:t.textMuted, cursor:"pointer", fontFamily:"sans-serif", fontSize:12, transition:"all 0.2s" }}>Cancel</button>
                <button onClick={handleSave} style={{ padding:"8px 18px", borderRadius:9, border:"none", background:`linear-gradient(135deg,${t.primaryDark},${t.primary})`, color:"#fff", cursor:"pointer", fontFamily:"sans-serif", fontSize:12, fontWeight:600, boxShadow:`0 3px 12px ${t.primary}44`, transition:"all 0.2s" }}
                  onMouseEnter={e => e.currentTarget.style.transform="translateY(-1px)"}
                  onMouseLeave={e => e.currentTarget.style.transform="translateY(0)"}
                >Save Changes</button>
              </div>
            )}
          </div>

          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 20px" }}>
            <Field label="First Name" value={fname}  onChange={setFname}  disabled={!editing} />
            <Field label="Last Name"  value={lname}  onChange={setLname}  disabled={!editing} />
          </div>
          <Field label="Email Address" value={email}  onChange={() => {}} disabled={true} type="email" />
          <Field label="Phone Number"  value={phone}  onChange={setPhone}  disabled={!editing} type="tel" />
          <Field label="Role"          value={user.role} onChange={() => {}} disabled={true} />
          <Field label="Bio"           value={bio}   onChange={setBio}   disabled={!editing} multiline />
        </div>
      </div>
    </div>
  );
}
