import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import DashboardApp  from "./dashboard/App";
import DonationForm  from "./donation-form/DonationForm";

// ─────────────────────────────────────────────
//  ROUTE SLUGS
//  /give         → donation form  (share this publicly)
//  /donate       → redirects to /give (backward compat)
//  ADMIN_SLUG    → admin dashboard (keep private)
// ─────────────────────────────────────────────
const ADMIN_SLUG = "tbof-admin-d1MSGv3foDE";

// ── Landing page ─────────────────────────────
function Landing() {
  return (
    <div style={{ minHeight:"100vh", background:"#EEF5FA", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", fontFamily:"Georgia, serif", color:"#0D2233", padding:24, gap:36, position:"relative", overflow:"hidden" }}>

      <div style={{ position:"fixed", inset:0, backgroundImage:"linear-gradient(rgba(30,123,170,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(30,123,170,0.04) 1px,transparent 1px)", backgroundSize:"48px 48px", pointerEvents:"none" }} />
      <div style={{ position:"fixed", top:-100, right:-100, width:500, height:500, borderRadius:"50%", background:"radial-gradient(circle,rgba(30,123,170,0.07),transparent 70%)", pointerEvents:"none" }} />
      <div style={{ position:"fixed", bottom:-120, left:-80, width:480, height:480, borderRadius:"50%", background:"radial-gradient(circle,rgba(30,123,170,0.05),transparent 70%)", pointerEvents:"none" }} />

      <div style={{ textAlign:"center", position:"relative" }}>
        <div style={{ width:110, height:110, borderRadius:24, overflow:"hidden", margin:"0 auto 20px", boxShadow:"0 8px 32px rgba(30,123,170,0.18)", border:"1px solid rgba(30,123,170,0.15)" }}>
          <img   style={{ width:"100%", height:"100%", objectFit:"cover", display:"block" }} />
        </div>
        <h1 className="lp-title" style={{ fontSize:34, fontWeight:"bold", margin:"0 0 8px", letterSpacing:"-0.02em", color:"#145E82" }}>Donation Platform</h1>
        <p style={{ margin:0, fontSize:15, fontStyle:"italic", color:"#1E7BAA" }}></p>
      </div>

      <div className="lp-cards" style={{ display:"flex", justifyContent:"center", position:"relative" }}>
        <Link to="/give" style={{ textDecoration:"none" }}>
          <div className="lp-card" style={{ width:270, padding:"36px 30px", borderRadius:20, border:"1px solid rgba(30,123,170,0.2)", background:"#FFFFFF", cursor:"pointer", textAlign:"center", transition:"all 0.22s", boxShadow:"0 4px 20px rgba(30,123,170,0.08)" }}
            onMouseEnter={e=>{ e.currentTarget.style.background="#EEF8FF"; e.currentTarget.style.borderColor="rgba(30,123,170,0.4)"; e.currentTarget.style.transform="translateY(-4px)"; e.currentTarget.style.boxShadow="0 10px 32px rgba(30,123,170,0.15)"; }}
            onMouseLeave={e=>{ e.currentTarget.style.background="#FFFFFF"; e.currentTarget.style.borderColor="rgba(30,123,170,0.2)"; e.currentTarget.style.transform="translateY(0)"; e.currentTarget.style.boxShadow="0 4px 20px rgba(30,123,170,0.08)"; }}
          >
            <div style={{ fontSize:44, marginBottom:16 }}>💛</div>
            <div style={{ fontSize:18, fontWeight:"bold", color:"#145E82", marginBottom:8 }}>Make a Donation</div>
            <div style={{ fontSize:13, color:"#4A7A95", fontFamily:"sans-serif", lineHeight:1.65, marginBottom:20 }}>Support our causes and help us add value to lives across our community.</div>
            <div style={{ padding:"11px 28px", borderRadius:99, background:"#1E7BAA", color:"#fff", fontFamily:"sans-serif", fontSize:13, fontWeight:600, display:"inline-block" }}>Donate Now →</div>
          </div>
        </Link>
      </div>

      <div style={{ fontSize:11, color:"#A8C8DA", fontFamily:"sans-serif", letterSpacing:"0.18em", textTransform:"uppercase", position:"relative" }}>
        Donation Platform
      </div>
    </div>
  );
}

// ── 404 page ─────────────────────────────────
function NotFound() {
  return (
    <div style={{ minHeight:"100vh", background:"#EEF5FA", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", fontFamily:"Georgia, serif", color:"#0D2233", gap:16, padding:24 }}>
      <div style={{ fontSize:72, lineHeight:1, color:"#D4EAF5" }}>404</div>
      <h1 style={{ margin:0, fontSize:24, color:"#145E82" }}>Page not found</h1>
      <p style={{ margin:0, fontSize:14, color:"#4A7A95", fontFamily:"sans-serif" }}>The page you're looking for doesn't exist.</p>
      <a href="/" style={{ marginTop:8, padding:"10px 28px", borderRadius:99, background:"#1E7BAA", color:"#fff", textDecoration:"none", fontFamily:"sans-serif", fontSize:13, fontWeight:600 }}>← Go home</a>
    </div>
  );
}

// ── Redirect component ────────────────────────
function Redirect({ to }) {
  window.location.replace(to);
  return null;
}

// ── Router ────────────────────────────────────
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public pages */}
        <Route path="/"                     element={<Landing />} />
        <Route path="/give"                 element={<DonationForm />} />

        {/* Keep /donate working as a redirect to /give */}
        <Route path="/donate"               element={<Redirect to="/give" />} />

        {/* Admin dashboard — obscured, not linked publicly */}
        <Route path={`/${ADMIN_SLUG}`}      element={<DashboardApp />} />

        {/* Common guesses → 404 */}
        <Route path="/dashboard"            element={<NotFound />} />
        <Route path="/admin"                element={<NotFound />} />
        <Route path="/login"                element={<NotFound />} />

        {/* Catch-all */}
        <Route path="*"                     element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
