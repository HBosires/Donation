// ─────────────────────────────────────────────
//  AuthModal.jsx
//  Three sub-screens:
//    "login"   → email + password sign in
//    "signup"  → create new account
//    "reset"   → send password reset email
// ─────────────────────────────────────────────
import { useState } from "react";
import { useTheme } from "./theme";
import { AppLogo } from "./components";
import {
  loginUser, createUser, sendPasswordReset,
  getUserProfile, upsertUserProfile,
} from "../firebase";

export default function AuthModal({ onClose, onLogin }) {
  const t = useTheme();
  const [screen,   setScreen]   = useState("login"); // "login" | "signup" | "reset"
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [confirm,  setConfirm]  = useState("");
  const [name,     setName]     = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState("");
  const [success,  setSuccess]  = useState("");

  const reset = (to) => { setScreen(to); setError(""); setSuccess(""); setPassword(""); setConfirm(""); };

  // ── Firebase auth handlers ───────────────────

  const handleLogin = async () => {
    if (!email || !password) { setError("Please enter your email and password."); return; }
    setLoading(true); setError("");
    try {
      const fbUser = await loginUser(email, password);
      let profile  = await getUserProfile(fbUser.uid);
      if (!profile) {
        const initials = (fbUser.displayName || fbUser.email).split(" ").map(w=>w[0]).join("").toUpperCase().slice(0,2);
        profile = { name: fbUser.displayName || fbUser.email.split("@")[0], email: fbUser.email, avatar: initials, role:"Donor", uid: fbUser.uid };
        await upsertUserProfile(fbUser.uid, profile);
      }
      onLogin({ ...profile, uid: fbUser.uid });
    } catch (err) {
      setError(
        ["auth/invalid-credential","auth/user-not-found","auth/wrong-password"].includes(err.code)
          ? "Incorrect email or password."
          : err.code === "auth/too-many-requests"
          ? "Too many attempts — please wait a moment."
          : "Sign-in failed. Check your connection."
      );
    } finally { setLoading(false); }
  };

  const handleSignup = async () => {
    if (!name || !email || !password) { setError("Please fill in all fields."); return; }
    if (password.length < 8)          { setError("Password must be at least 8 characters."); return; }
    if (password !== confirm)          { setError("Passwords do not match."); return; }
    setLoading(true); setError("");
    try {
      const fbUser  = await createUser(email, password);
      const initials = name.split(" ").map(w=>w[0]).join("").toUpperCase().slice(0,2);
      const profile  = { name, email, avatar: initials, role:"Donor", uid: fbUser.uid };
      await upsertUserProfile(fbUser.uid, profile);
      onLogin({ ...profile, uid: fbUser.uid });
    } catch (err) {
      setError(
        err.code === "auth/email-already-in-use"
          ? "An account with this email already exists."
          : err.code === "auth/invalid-email"
          ? "Please enter a valid email address."
          : "Could not create account. Please try again."
      );
    } finally { setLoading(false); }
  };

  const handleReset = async () => {
    if (!email) { setError("Please enter your email address."); return; }
    setLoading(true); setError(""); setSuccess("");
    try {
      await sendPasswordReset(email);
      setSuccess("Reset email sent! Check your inbox.");
    } catch (err) {
      setError(
        err.code === "auth/user-not-found"
          ? "No account found with that email."
          : "Could not send reset email. Please try again."
      );
    } finally { setLoading(false); }
  };

  // ── Shared sub-components ────────────────────

  const Field = ({ label, type="text", placeholder, value, onChange, icon }) => {
    const [focused, setFocused] = useState(false);
    return (
      <div style={{ marginBottom:14 }}>
        <label style={{ display:"block", fontSize:10, letterSpacing:"0.22em", textTransform:"uppercase", color:t.textMuted, fontFamily:"sans-serif", marginBottom:6 }}>{label}</label>
        <div style={{ display:"flex", alignItems:"center", background:t.inputBg, border:`1.5px solid ${focused?t.borderFocus:t.border}`, borderRadius:9, overflow:"hidden", transition:"all 0.2s", boxShadow:focused?`0 0 0 3px rgba(30,123,170,0.15)`:"none" }}>
          {icon && <span style={{ padding:"0 10px", fontSize:14, flexShrink:0 }}>{icon}</span>}
          <input type={type} placeholder={placeholder} value={value} onChange={e=>onChange(e.target.value)}
            onFocus={()=>setFocused(true)} onBlur={()=>setFocused(false)}
            onKeyDown={e => {
              if (e.key !== "Enter") return;
              if (screen==="login") handleLogin();
              else if (screen==="signup") handleSignup();
              else handleReset();
            }}
            style={{ flex:1, background:"transparent", border:"none", outline:"none", padding:"12px 14px", color:t.text, fontFamily:"sans-serif", fontSize:14 }} />
        </div>
      </div>
    );
  };

  const PasswordField = ({ label, value, onChange }) => {
    const [focused, setFocused] = useState(false);
    return (
      <div style={{ marginBottom:14 }}>
        <label style={{ display:"block", fontSize:10, letterSpacing:"0.22em", textTransform:"uppercase", color:t.textMuted, fontFamily:"sans-serif", marginBottom:6 }}>{label}</label>
        <div style={{ display:"flex", alignItems:"center", background:t.inputBg, border:`1.5px solid ${focused?t.borderFocus:t.border}`, borderRadius:9, overflow:"hidden", transition:"all 0.2s", boxShadow:focused?`0 0 0 3px rgba(30,123,170,0.15)`:"none" }}>
          <span style={{ padding:"0 10px", fontSize:14, flexShrink:0 }}>🔒</span>
          <input type={showPass?"text":"password"} placeholder="••••••••" value={value} onChange={e=>onChange(e.target.value)}
            onFocus={()=>setFocused(true)} onBlur={()=>setFocused(false)}
            onKeyDown={e => { if (e.key==="Enter") screen==="login"?handleLogin():handleSignup(); }}
            style={{ flex:1, background:"transparent", border:"none", outline:"none", padding:"12px 0", color:t.text, fontFamily:"sans-serif", fontSize:14 }} />
          <button onClick={()=>setShowPass(s=>!s)} style={{ padding:"0 12px", background:"transparent", border:"none", cursor:"pointer", color:t.textMuted, fontSize:12, fontFamily:"sans-serif" }}>{showPass?"Hide":"Show"}</button>
        </div>
      </div>
    );
  };

  const PrimaryBtn = ({ label, onClick }) => (
    <button onClick={onClick} disabled={loading} style={{ width:"100%", padding:"13px", borderRadius:10, border:"none", background:`linear-gradient(135deg,${t.primaryDark},${t.primary} 60%,${t.primaryLight})`, color:"#fff", cursor:loading?"not-allowed":"pointer", fontFamily:"sans-serif", fontSize:14, fontWeight:700, letterSpacing:"0.07em", transition:"all 0.2s", boxShadow:`0 4px 20px ${t.primary}44`, opacity:loading?0.8:1, marginTop:4 }}
      onMouseEnter={e=>{ if(!loading){ e.currentTarget.style.transform="translateY(-1px)"; e.currentTarget.style.boxShadow=`0 8px 26px ${t.primary}66`; }}}
      onMouseLeave={e=>{ e.currentTarget.style.transform="translateY(0)"; e.currentTarget.style.boxShadow=`0 4px 20px ${t.primary}44`; }}
    >
      {loading
        ? <span style={{ display:"inline-flex", alignItems:"center", gap:9 }}><span style={{ width:13,height:13,border:"2px solid rgba(255,255,255,0.4)",borderTopColor:"#fff",borderRadius:"50%",animation:"spin 0.7s linear infinite",display:"inline-block" }}/>Working…</span>
        : label}
    </button>
  );

  // ── Overlay + modal shell ────────────────────
  return (
    <div style={{ position:"fixed", inset:0, background:t.overlay, zIndex:99999, display:"flex", alignItems:"center", justifyContent:"center", padding:24, animation:"fadeIn 0.2s ease" }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div style={{ width:"100%", maxWidth:420, background:t.dark?"#0A1E2C":t.bgCard, border:`1px solid ${t.border}`, borderRadius:20, overflow:"hidden", boxShadow:`0 24px 80px ${t.shadow}`, animation:"slideUp 0.25s ease" }}>

        {/* Top accent strip */}
        <div style={{ height:4, background:`linear-gradient(90deg,${t.primaryDark},${t.primary},${t.primaryLight})` }} />

        <div style={{ padding:"32px 30px" }}>

          {/* Logo */}
          <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:24 }}>
            <AppLogo size={36} />
            <div>
              <div style={{ fontSize:14, fontWeight:"bold", color:t.dark?"#fff":t.primaryDark, fontFamily:"Georgia, serif" }}>
                {screen==="login" ? "Welcome back" : screen==="signup" ? "Create your account" : "Reset password"}
              </div>
              <div style={{ fontSize:11, color:t.primaryLight, fontFamily:"sans-serif" }}>Donation Platform</div>
            </div>
            {/* Close */}
            <button onClick={onClose} style={{ marginLeft:"auto", background:"transparent", border:"none", cursor:"pointer", color:t.textMuted, fontSize:18, lineHeight:1, padding:4 }}>✕</button>
          </div>

          {/* ── LOGIN ── */}
          {screen === "login" && (
            <div>
              <Field label="Email" type="email" placeholder="you@example.com" value={email} onChange={setEmail} icon="📧" />
              <PasswordField label="Password" value={password} onChange={setPassword} />
              {error && <div style={{ padding:"9px 13px", borderRadius:8, background:"rgba(255,59,59,0.08)", border:"1px solid rgba(255,59,59,0.2)", color:"#FF6B6B", fontFamily:"sans-serif", fontSize:12, marginBottom:12 }}>⚠️ {error}</div>}
              <PrimaryBtn label="Sign In →" onClick={handleLogin} />
              <div style={{ display:"flex", justifyContent:"space-between", marginTop:16, fontFamily:"sans-serif", fontSize:12 }}>
                <span style={{ color:t.textMuted }}>No account?{" "}
                  <span onClick={()=>reset("signup")} style={{ color:t.primaryLight, cursor:"pointer", fontWeight:600 }}>Create one</span>
                </span>
                <span onClick={()=>reset("reset")} style={{ color:t.primaryLight, cursor:"pointer", fontWeight:600 }}>Forgot password?</span>
              </div>
            </div>
          )}

          {/* ── SIGN UP ── */}
          {screen === "signup" && (
            <div>
              <Field label="Full Name" placeholder="Eleanor Voss" value={name} onChange={setName} icon="👤" />
              <Field label="Email" type="email" placeholder="you@example.com" value={email} onChange={setEmail} icon="📧" />
              <PasswordField label="Password" value={password} onChange={setPassword} />
              <PasswordField label="Confirm Password" value={confirm} onChange={setConfirm} />
              {error && <div style={{ padding:"9px 13px", borderRadius:8, background:"rgba(255,59,59,0.08)", border:"1px solid rgba(255,59,59,0.2)", color:"#FF6B6B", fontFamily:"sans-serif", fontSize:12, marginBottom:12 }}>⚠️ {error}</div>}
              <PrimaryBtn label="Create Account →" onClick={handleSignup} />
              <div style={{ textAlign:"center", marginTop:16, fontFamily:"sans-serif", fontSize:12, color:t.textMuted }}>
                Already have an account?{" "}
                <span onClick={()=>reset("login")} style={{ color:t.primaryLight, cursor:"pointer", fontWeight:600 }}>Sign in</span>
              </div>
            </div>
          )}

          {/* ── RESET PASSWORD ── */}
          {screen === "reset" && (
            <div>
              <p style={{ fontFamily:"sans-serif", fontSize:13, color:t.textMuted, lineHeight:1.65, marginBottom:18, marginTop:0 }}>
                Enter the email address linked to your account and we'll send you a reset link.
              </p>
              <Field label="Email" type="email" placeholder="you@example.com" value={email} onChange={setEmail} icon="📧" />
              {error   && <div style={{ padding:"9px 13px", borderRadius:8, background:"rgba(255,59,59,0.08)", border:"1px solid rgba(255,59,59,0.2)", color:"#FF6B6B", fontFamily:"sans-serif", fontSize:12, marginBottom:12 }}>⚠️ {error}</div>}
              {success && <div style={{ padding:"9px 13px", borderRadius:8, background:"rgba(76,199,100,0.08)", border:"1px solid rgba(76,199,100,0.2)", color:"#4CC764", fontFamily:"sans-serif", fontSize:12, marginBottom:12 }}>✓ {success}</div>}
              <PrimaryBtn label="Send Reset Email" onClick={handleReset} />
              <div style={{ textAlign:"center", marginTop:16, fontFamily:"sans-serif", fontSize:12, color:t.textMuted }}>
                <span onClick={()=>reset("login")} style={{ color:t.primaryLight, cursor:"pointer", fontWeight:600 }}>← Back to sign in</span>
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes fadeIn  { from{opacity:0} to{opacity:1} }
        @keyframes slideUp { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
        @keyframes spin    { to{transform:rotate(360deg)} }
      `}</style>
    </div>
  );
}
