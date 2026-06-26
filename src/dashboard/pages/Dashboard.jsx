import { useState, useEffect } from "react";
import { useTheme } from "../theme";
import { AppLogo, ThemeToggle, UserMenu } from "../components";
import OverviewPanel    from "../panels/OverviewPanel";
import LiveFeedPanel    from "../panels/LiveFeedPanel";
import CausesPanel      from "../panels/CausesPanel";
import DonorSearchPanel from "../panels/DonorSearchPanel";
import ProfilePanel     from "../panels/ProfilePanel";
import ReportsPanel     from "../panels/ReportsPanel";
import SettingsPanel    from "../panels/SettingsPanel";

const SIDEBAR_W = 220;

const NAV_TOP = [
  { id:"overview", label:"Overview",     icon:"📊" },
  { id:"live",     label:"Live Feed",    icon:"📡" },
  { id:"causes",   label:"Campaigns",    icon:"🎯" },
  { id:"donors",   label:"Donor Search", icon:"🔍" },
];
const NAV_ACCOUNT = [
  { id:"profile",  label:"My Profile",   icon:"👤" },
  { id:"reports",  label:"My Reports",   icon:"📁" },
  { id:"settings", label:"Settings",     icon:"⚙️" },
];
const ALL_NAV = [...NAV_TOP, ...NAV_ACCOUNT];

const PAGE_TITLES = {
  overview:"Donation Dashboard", live:"Recent Donations", causes:"Campaign Progress",
  donors:"Donor Directory", profile:"My Profile", reports:"My Reports", settings:"Settings",
};

// Bottom nav shows the 5 most important items on mobile
const BOTTOM_NAV = [
  { id:"overview", label:"Dashboard", icon:"📊" },
  { id:"live",     label:"Feed",      icon:"📡" },
  { id:"donors",   label:"Search",    icon:"🔍" },
  { id:"profile",  label:"Profile",   icon:"👤" },
  { id:"settings", label:"Settings",  icon:"⚙️" },
];

export default function Dashboard({ user, isDark, onToggleTheme, onLogout }) {
  const t = useTheme();
  const [activePage, setActivePage] = useState("overview");
  const [loaded,     setLoaded]     = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => { setTimeout(() => setLoaded(true), 100); }, []);

  const NavButton = ({ item }) => {
    const active = activePage === item.id;
    return (
      <button onClick={() => { setActivePage(item.id); setSidebarOpen(false); }} style={{
        width:"100%", display:"flex", alignItems:"center", gap:11, padding:"10px 12px",
        borderRadius:10, border:"none", cursor:"pointer", textAlign:"left", marginBottom:3,
        background:   active ? (t.dark?"rgba(30,123,170,0.22)":"#D4EAF5") : "transparent",
        color:        active ? t.primaryLight : t.textMuted,
        borderLeft:   active ? `3px solid ${t.primaryLight}` : "3px solid transparent",
        transition:   "all 0.18s",
      }}
        onMouseEnter={e => { if(!active){ e.currentTarget.style.background=t.dark?"rgba(30,123,170,0.1)":"#EEF8FF"; e.currentTarget.style.color=t.textSub; }}}
        onMouseLeave={e => { if(!active){ e.currentTarget.style.background="transparent"; e.currentTarget.style.color=t.textMuted; }}}
      >
        <span style={{ fontSize:16, flexShrink:0 }}>{item.icon}</span>
        <span style={{ fontSize:13, fontFamily:"sans-serif", fontWeight:active?600:400 }}>{item.label}</span>
        {item.id==="live" && (
          <span style={{ marginLeft:"auto", width:6, height:6, borderRadius:"50%", background:"#4CC764", boxShadow:"0 0 6px #4CC764", animation:"pulse 2s infinite", flexShrink:0 }} />
        )}
      </button>
    );
  };

  return (
    <div style={{ display:"flex", minHeight:"100vh", background:t.bg, fontFamily:"Georgia, 'Times New Roman', serif", color:t.text, transition:"background 0.4s, color 0.3s" }}>

      {/* ── Mobile overlay backdrop ── */}
      {sidebarOpen && (
        <div onClick={() => setSidebarOpen(false)} style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.5)", zIndex:99, display:"none" }} className="db-backdrop" />
      )}

      {/* ── Fixed left sidebar ── */}
      <div className="db-sidebar" style={{ width:SIDEBAR_W, flexShrink:0, position:"fixed", top:0, left:0, bottom:0, zIndex:100, background:t.dark?"#04090D":t.bgCard, borderRight:`1px solid ${t.border}`, display:"flex", flexDirection:"column", transition:"background 0.4s, border-color 0.4s", boxShadow:t.dark?"none":`2px 0 20px ${t.shadow}` }}>

        <div style={{ padding:"22px 18px 16px", borderBottom:`1px solid ${t.border}` }}>
          <div style={{ display:"flex", alignItems:"center", gap:11 }}>
            <div style={{ flexShrink:0 }}>
              <AppLogo size={40} />
            </div>
            <div>
              <div style={{ fontSize:12, fontWeight:"bold", color:t.dark?"#fff":t.primaryDark, fontFamily:"Georgia, serif", lineHeight:1.2 }}>Donation Platform</div>
            </div>
          </div>
        </div>

        <nav style={{ flex:1, padding:"14px 10px", overflowY:"auto" }}>
          <div style={{ fontSize:9, letterSpacing:"0.28em", textTransform:"uppercase", color:t.textMuted, fontFamily:"sans-serif", padding:"0 8px", marginBottom:8 }}>Main</div>
          {NAV_TOP.map(item => <NavButton key={item.id} item={item} />)}
          <div style={{ fontSize:9, letterSpacing:"0.28em", textTransform:"uppercase", color:t.textMuted, fontFamily:"sans-serif", padding:"0 8px", marginTop:18, marginBottom:8 }}>Account</div>
          {NAV_ACCOUNT.map(item => <NavButton key={item.id} item={item} />)}
        </nav>

        <div style={{ padding:"12px 10px", borderTop:`1px solid ${t.border}` }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"8px 10px", borderRadius:9, marginBottom:8, background:t.dark?"rgba(30,123,170,0.06)":"rgba(30,123,170,0.04)" }}>
            <span style={{ fontSize:11, fontFamily:"sans-serif", color:t.textMuted }}>{isDark?"Dark":"Light"}</span>
            <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
          </div>
          <div style={{ padding:"10px", borderRadius:9, background:t.dark?"rgba(30,123,170,0.06)":"rgba(30,123,170,0.04)", marginBottom:8 }}>
            <div style={{ display:"flex", alignItems:"center", gap:9 }}>
              <div style={{ width:32, height:32, borderRadius:"50%", background:`linear-gradient(135deg,${t.primaryDark},${t.primaryLight})`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:10, fontWeight:700, color:"#fff", fontFamily:"sans-serif", flexShrink:0 }}>{user.avatar}</div>
              <div style={{ minWidth:0 }}>
                <div style={{ fontSize:12, fontFamily:"sans-serif", fontWeight:600, color:t.text, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{user.name}</div>
                <div style={{ fontSize:10, fontFamily:"sans-serif", color:t.primaryLight }}>{user.role}</div>
              </div>
            </div>
          </div>
          <button onClick={onLogout} style={{ width:"100%", display:"flex", alignItems:"center", gap:9, padding:"9px 12px", borderRadius:9, border:"1px solid rgba(231,76,60,0.25)", background:"rgba(231,76,60,0.05)", color:"#E74C3C", cursor:"pointer", fontFamily:"sans-serif", fontSize:12, fontWeight:600, transition:"all 0.2s" }}
            onMouseEnter={e=>{ e.currentTarget.style.background="rgba(231,76,60,0.14)"; }}
            onMouseLeave={e=>{ e.currentTarget.style.background="rgba(231,76,60,0.05)"; }}>
            <span style={{ fontSize:14 }}>🚪</span> Log Out
          </button>
        </div>
      </div>

      {/* ── Main content ── */}
      <div className="db-main" style={{ marginLeft:SIDEBAR_W, flex:1, display:"flex", flexDirection:"column", minHeight:"100vh" }}>

        {/* Top bar */}
        <div className="db-topbar" style={{ position:"sticky", top:0, zIndex:50, background:t.dark?"rgba(6,15,20,0.92)":"rgba(238,245,250,0.95)", backdropFilter:"blur(12px)", borderBottom:`1px solid ${t.border}`, padding:"14px 28px", display:"flex", alignItems:"center", justifyContent:"space-between", transition:"background 0.4s, border-color 0.4s" }}>
          <div style={{ display:"flex", alignItems:"center", gap:12 }}>
            {/* Hamburger — only visible on mobile via CSS */}
            <button className="db-hamburger" onClick={() => setSidebarOpen(o => !o)} style={{ display:"none", background:"transparent", border:"none", cursor:"pointer", color:t.text, fontSize:22, padding:4, lineHeight:1 }}>☰</button>
            <div>
              <div style={{ fontSize:10, letterSpacing:"0.28em", textTransform:"uppercase", color:t.textMuted, fontFamily:"sans-serif", marginBottom:2 }}>
                {ALL_NAV.find(n => n.id === activePage)?.icon} {ALL_NAV.find(n => n.id === activePage)?.label}
              </div>
              <h2 style={{ margin:0, fontSize:17, fontWeight:"bold", color:t.dark?"#fff":t.primaryDark, letterSpacing:"-0.01em" }}>
                {PAGE_TITLES[activePage]}
              </h2>
            </div>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <span className="db-live-label" style={{ fontSize:11, color:t.textMuted, fontFamily:"sans-serif", letterSpacing:"0.15em" }}>Live · March 2026</span>
            <UserMenu user={user} onLogout={onLogout} onNavigate={setActivePage} />
          </div>
        </div>

        {/* Page content */}
        <div className="db-content" style={{ flex:1, padding:"24px 28px", position:"relative", zIndex:1 }}>
          <div style={{ position:"fixed", top:-100, right:-100, width:450, height:450, borderRadius:"50%", background:`radial-gradient(circle,${t.glowA},transparent 70%)`, pointerEvents:"none" }} />
          <div style={{ position:"fixed", bottom:-150, left:SIDEBAR_W-60, width:500, height:500, borderRadius:"50%", background:`radial-gradient(circle,${t.glowB},transparent 70%)`, pointerEvents:"none" }} />

          {activePage === "overview"  && <OverviewPanel    loaded={loaded} />}
          {activePage === "live"      && <LiveFeedPanel    />}
          {activePage === "causes"    && <CausesPanel      loaded={loaded} />}
          {activePage === "donors"    && <DonorSearchPanel />}
          {activePage === "profile"   && <ProfilePanel     user={user} />}
          {activePage === "reports"   && <ReportsPanel     />}
          {activePage === "settings"  && <SettingsPanel    isDark={isDark} onToggleTheme={onToggleTheme} />}
        </div>

        <div style={{ textAlign:"center", padding:"16px 0 20px", fontSize:10, color:t.footerC, fontFamily:"sans-serif", letterSpacing:"0.2em", textTransform:"uppercase" }}>
          Donation Platform
        </div>
      </div>

      {/* ── Mobile bottom nav bar ── */}
      <div className="db-bottom-nav" style={{ display:"none", position:"fixed", bottom:0, left:0, right:0, zIndex:100, background:t.dark?"#04090D":t.bgCard, borderTop:`1px solid ${t.border}`, padding:"6px 0 env(safe-area-inset-bottom,6px)" }}>
        {BOTTOM_NAV.map(item => {
          const active = activePage === item.id;
          return (
            <button key={item.id} onClick={() => setActivePage(item.id)} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:3, padding:"8px 4px", background:"transparent", border:"none", cursor:"pointer", color:active?t.primaryLight:t.textMuted, transition:"color 0.18s" }}>
              <span style={{ fontSize:20 }}>{item.icon}</span>
              <span style={{ fontSize:9, fontFamily:"sans-serif", fontWeight:active?700:400, letterSpacing:"0.05em" }}>{item.label}</span>
              {item.id==="live" && <span style={{ width:5, height:5, borderRadius:"50%", background:"#4CC764", position:"absolute", top:6, marginLeft:14 }} />}
            </button>
          );
        })}
      </div>

      <style>{`
        @keyframes pulse  { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.5;transform:scale(0.8)} }
        @keyframes spin   { to{transform:rotate(360deg)} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        input::placeholder { color:${t.textFaint} !important; }

        @media (max-width: 768px) {
          .db-sidebar      { display: none !important; }
          .db-bottom-nav   { display: flex !important; }
          .db-main         { margin-left: 0 !important; padding-bottom: 70px !important; }
          .db-content      { padding: 16px 14px !important; }
          .db-topbar       { padding: 12px 16px !important; }
          .db-hamburger    { display: block !important; }
          .db-live-label   { display: none !important; }
        }
      `}</style>
    </div>
  );
}
