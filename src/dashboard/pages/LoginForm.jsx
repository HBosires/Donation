import { useState, useEffect } from "react";
import { useTheme } from "../theme";
import { AppLogo, ThemeToggle } from "../components";
import { loginUser, getUserProfile, upsertUserProfile } from "../../firebase";

export default function LoginForm({ isDark, onToggleTheme, onLogin }) {
  const t = useTheme();
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error,    setError]    = useState("");
  const [loading,  setLoading]  = useState(false);
  const [focusE,   setFocusE]   = useState(false);
  const [focusP,   setFocusP]   = useState(false);
  const [loaded,   setLoaded]   = useState(false);

  useEffect(() => { setTimeout(() => setLoaded(true), 80); }, []);

  const handleSubmit = async () => {
    setError("");
    if (!email || !password) { setError("Please enter your email and password."); return; }
    setLoading(true);
    try {
      const firebaseUser = await loginUser(email, password);
      let profile = await getUserProfile(firebaseUser.uid);
      if (!profile) {
        const initials = (firebaseUser.displayName || firebaseUser.email)
          .split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);
        profile = {
          name:   firebaseUser.displayName || firebaseUser.email.split("@")[0],
          email:  firebaseUser.email,
          role:   "Viewer",
          avatar: initials,
          uid:    firebaseUser.uid,
        };
        await upsertUserProfile(firebaseUser.uid, profile);
      }
      onLogin({ ...profile, uid: firebaseUser.uid });
    } catch (err) {
      const msg =
        ["auth/invalid-credential","auth/user-not-found","auth/wrong-password"].includes(err.code)
          ? "Invalid email or password. Please try again."
          : err.code === "auth/too-many-requests"
          ? "Too many attempts. Please wait a moment and try again."
          : "Sign-in failed. Please check your connection.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight:"100vh", background:t.bg, display:"flex", alignItems:"center", justifyContent:"center", padding:24, position:"relative", overflow:"hidden", transition:"background 0.4s" }}>
      {/* Background decoration */}
      <div style={{ position:"fixed", inset:0, backgroundImage:`linear-gradient(${t.gridLine} 1px,transparent 1px),linear-gradient(90deg,${t.gridLine} 1px,transparent 1px)`, backgroundSize:"52px 52px", pointerEvents:"none" }} />
      <div style={{ position:"fixed", top:-120, right:-120, width:500, height:500, borderRadius:"50%", background:`radial-gradient(circle,${t.glowA},transparent 70%)`, pointerEvents:"none" }} />
      <div style={{ position:"fixed", bottom:-160, left:-100, width:550, height:550, borderRadius:"50%", background:`radial-gradient(circle,${t.glowB},transparent 70%)`, pointerEvents:"none" }} />

      {/* Theme toggle */}
      <div style={{ position:"fixed", top:24, right:24, display:"flex", alignItems:"center", gap:8, zIndex:10 }}>
        <span style={{ fontSize:10, letterSpacing:"0.18em", textTransform:"uppercase", color:t.textMuted, fontFamily:"sans-serif" }}>{isDark?"Dark":"Light"}</span>
        <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
      </div>

      <div style={{ width:"100%", maxWidth:420, position:"relative", opacity:loaded?1:0, transform:loaded?"translateY(0)":"translateY(20px)", transition:"all 0.7s ease" }}>
        {/* Logo */}
        <div style={{ textAlign:"center", marginBottom:32 }}>
          <div style={{ marginBottom:16, display:"flex", justifyContent:"center" }}><AppLogo size={64} /></div>
          <h1 style={{ fontSize:24, fontWeight:"bold", margin:"0 0 4px", color:t.dark?"#fff":t.primaryDark, fontFamily:"Georgia, serif" }}>Donation Platform</h1>
          <p style={{ margin:0, fontSize:13, fontStyle:"italic", color:t.primaryLight, fontFamily:"Georgia, serif" }}></p>
        </div>

        {/* Card */}
        <div style={{ background:t.bgCard, border:`1px solid ${t.border}`, borderRadius:20, padding:"36px 32px", boxShadow:t.dark?"none":`0 8px 40px ${t.shadow}`, transition:"background 0.4s, border-color 0.4s" }}>
          <div style={{ fontSize:10, letterSpacing:"0.28em", textTransform:"uppercase", color:t.textMuted, fontFamily:"sans-serif", marginBottom:8 }}>Dashboard Access</div>
          <h2 style={{ fontSize:22, fontWeight:"normal", margin:"0 0 24px", color:t.text, letterSpacing:"-0.01em" }}>Sign in to continue</h2>

          {/* Email field */}
          <div style={{ marginBottom:16 }}>
            <label style={{ display:"block", fontSize:10, letterSpacing:"0.22em", textTransform:"uppercase", color:t.textMuted, fontFamily:"sans-serif", marginBottom:7 }}>Email Address</label>
            <div style={{ display:"flex", alignItems:"center", background:t.inputBg, border:`1.5px solid ${focusE?t.borderFocus:t.border}`, borderRadius:10, overflow:"hidden", transition:"all 0.2s", boxShadow:focusE?`0 0 0 3px rgba(30,123,170,0.15)`:"none" }}>
              <span style={{ padding:"0 12px", fontSize:15, flexShrink:0 }}>📧</span>
              <input type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)}
                onFocus={() => setFocusE(true)} onBlur={() => setFocusE(false)}
                onKeyDown={e => e.key==="Enter" && handleSubmit()}
                style={{ flex:1, background:"transparent", border:"none", outline:"none", padding:"13px 12px 13px 0", color:t.text, fontFamily:"sans-serif", fontSize:14 }} />
            </div>
          </div>

          {/* Password field */}
          <div style={{ marginBottom:20 }}>
            <label style={{ display:"block", fontSize:10, letterSpacing:"0.22em", textTransform:"uppercase", color:t.textMuted, fontFamily:"sans-serif", marginBottom:7 }}>Password</label>
            <div style={{ display:"flex", alignItems:"center", background:t.inputBg, border:`1.5px solid ${focusP?t.borderFocus:t.border}`, borderRadius:10, overflow:"hidden", transition:"all 0.2s", boxShadow:focusP?`0 0 0 3px rgba(30,123,170,0.15)`:"none" }}>
              <span style={{ padding:"0 12px", fontSize:15, flexShrink:0 }}>🔒</span>
              <input type={showPass?"text":"password"} placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)}
                onFocus={() => setFocusP(true)} onBlur={() => setFocusP(false)}
                onKeyDown={e => e.key==="Enter" && handleSubmit()}
                style={{ flex:1, background:"transparent", border:"none", outline:"none", padding:"13px 0", color:t.text, fontFamily:"sans-serif", fontSize:14 }} />
              <button onClick={() => setShowPass(s => !s)} style={{ padding:"0 14px", background:"transparent", border:"none", cursor:"pointer", color:t.textMuted, fontSize:13, transition:"color 0.2s", fontFamily:"sans-serif" }}
                onMouseEnter={e => e.currentTarget.style.color=t.text}
                onMouseLeave={e => e.currentTarget.style.color=t.textMuted}
              >{showPass?"Hide":"Show"}</button>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div style={{ padding:"10px 14px", borderRadius:8, background:"rgba(255,59,59,0.08)", border:"1px solid rgba(255,59,59,0.2)", color:"#FF6B6B", fontFamily:"sans-serif", fontSize:12, marginBottom:16, lineHeight:1.5 }}>
              ⚠️ {error}
            </div>
          )}

          {/* Submit */}
          <button onClick={handleSubmit} disabled={loading} style={{
            width:"100%", padding:"14px", borderRadius:10, border:"none",
            background:`linear-gradient(135deg,${t.primaryDark},${t.primary} 60%,${t.primaryLight})`,
            color:"#fff", cursor:loading?"not-allowed":"pointer", fontFamily:"sans-serif",
            fontSize:14, fontWeight:700, letterSpacing:"0.08em",
            transition:"all 0.2s", boxShadow:`0 4px 20px ${t.primary}44`, opacity:loading?0.8:1,
          }}
            onMouseEnter={e => { if(!loading){ e.currentTarget.style.transform="translateY(-1px)"; e.currentTarget.style.boxShadow=`0 8px 28px ${t.primary}66`; }}}
            onMouseLeave={e => { e.currentTarget.style.transform="translateY(0)"; e.currentTarget.style.boxShadow=`0 4px 20px ${t.primary}44`; }}
          >
            {loading ? (
              <span style={{ display:"inline-flex", alignItems:"center", gap:10 }}>
                <span style={{ width:14, height:14, border:"2px solid rgba(255,255,255,0.4)", borderTopColor:"#fff", borderRadius:"50%", animation:"spin 0.7s linear infinite", display:"inline-block" }}/>
                Signing in…
              </span>
            ) : "Sign In →"}
          </button>

          {/* Firebase hint */}
          <div style={{ marginTop:20, padding:"12px 14px", borderRadius:8, background:t.dark?"rgba(30,123,170,0.08)":"#EEF8FF", border:`1px solid ${t.border}`, fontFamily:"sans-serif", fontSize:11, color:t.textMuted, lineHeight:1.7 }}>
            <strong style={{ color:t.primaryLight, display:"block", marginBottom:3 }}>🔥 Firebase Auth</strong>
            Use credentials created in your Firebase console under Authentication → Users.
          </div>
        </div>

        <div style={{ textAlign:"center", marginTop:24, fontSize:11, color:t.footerC, fontFamily:"sans-serif", letterSpacing:"0.18em", textTransform:"uppercase" }}>
          Donation Platform
        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        input::placeholder { color: ${t.textFaint} !important; }
      `}</style>
    </div>
  );
}
