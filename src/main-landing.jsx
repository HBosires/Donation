import React from "react";
import ReactDOM from "react-dom/client";
import "./responsive.css";

function AppLogo({ size = 64 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none">
      <rect width="40" height="40" rx="10" fill="#1E7BAA"/>
      <path d="M20 10 C14 10 9 15 9 20 C9 27 16 32 20 34 C24 32 31 27 31 20 C31 15 26 10 20 10Z" fill="white" opacity="0.9"/>
      <path d="M20 15 C17 15 14 17.5 14 20.5 C14 24.5 17.5 27.5 20 29 C22.5 27.5 26 24.5 26 20.5 C26 17.5 23 15 20 15Z" fill="#1E7BAA"/>
    </svg>
  );
}

function Landing() {
  return (
    <div style={{ minHeight:"100vh", background:"#EEF5FA", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", fontFamily:"Georgia, serif", color:"#0D2233", padding:24, gap:36, position:"relative", overflow:"hidden" }}>
      <div style={{ position:"fixed", inset:0, backgroundImage:"linear-gradient(rgba(30,123,170,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(30,123,170,0.04) 1px,transparent 1px)", backgroundSize:"48px 48px", pointerEvents:"none" }} />
      <div style={{ position:"fixed", top:-100, right:-100, width:500, height:500, borderRadius:"50%", background:"radial-gradient(circle,rgba(30,123,170,0.07),transparent 70%)", pointerEvents:"none" }} />
      <div style={{ position:"fixed", bottom:-120, left:-80, width:480, height:480, borderRadius:"50%", background:"radial-gradient(circle,rgba(30,123,170,0.05),transparent 70%)", pointerEvents:"none" }} />

      <div style={{ textAlign:"center", position:"relative" }}>
        <div style={{ margin:"0 auto 20px", display:"inline-block" }}>
          <AppLogo size={90} />
        </div>
        <h1 className="lp-title" style={{ fontSize:34, fontWeight:"bold", margin:"0 0 8px", letterSpacing:"-0.02em", color:"#145E82" }}>Donation Platform</h1>
        <p style={{ margin:0, fontSize:15, color:"#1E7BAA", fontFamily:"sans-serif" }}>Secure · Simple · Impactful</p>
      </div>

      <div className="lp-cards" style={{ display:"flex", justifyContent:"center" }}>
        <a href="/give/" style={{ textDecoration:"none" }}>
          <div className="lp-card" style={{ width:270, padding:"36px 30px", borderRadius:20, border:"1px solid rgba(30,123,170,0.2)", background:"#FFFFFF", cursor:"pointer", textAlign:"center", transition:"all 0.22s", boxShadow:"0 4px 20px rgba(30,123,170,0.08)" }}
            onMouseEnter={e=>{ e.currentTarget.style.background="#EEF8FF"; e.currentTarget.style.borderColor="rgba(30,123,170,0.4)"; e.currentTarget.style.transform="translateY(-4px)"; e.currentTarget.style.boxShadow="0 10px 32px rgba(30,123,170,0.15)"; }}
            onMouseLeave={e=>{ e.currentTarget.style.background="#FFFFFF"; e.currentTarget.style.borderColor="rgba(30,123,170,0.2)"; e.currentTarget.style.transform="translateY(0)"; e.currentTarget.style.boxShadow="0 4px 20px rgba(30,123,170,0.08)"; }}
          >
            <div style={{ fontSize:44, marginBottom:16 }}>💛</div>
            <div style={{ fontSize:18, fontWeight:"bold", color:"#145E82", marginBottom:8 }}>Make a Donation</div>
            <div style={{ fontSize:13, color:"#4A7A95", fontFamily:"sans-serif", lineHeight:1.65, marginBottom:20 }}>Support causes that matter and make a difference in your community.</div>
            <div style={{ padding:"11px 28px", borderRadius:99, background:"#1E7BAA", color:"#fff", fontFamily:"sans-serif", fontSize:13, fontWeight:600, display:"inline-block" }}>Donate Now →</div>
          </div>
        </a>
      </div>

      <div style={{ fontSize:11, color:"#A8C8DA", fontFamily:"sans-serif", letterSpacing:"0.18em", textTransform:"uppercase", position:"relative" }}>
        Donation Platform · Secure &amp; Trusted
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode><Landing /></React.StrictMode>
);
