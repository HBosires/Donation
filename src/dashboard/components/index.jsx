// ─────────────────────────────────────────────
//  Shared UI components used across the dashboard.
//  Import what you need:
//    import { AppLogo, ThemeToggle, ... } from "../components";
// ── Generic app logo icon ────────────────────
export function AppLogo({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none">
      <rect width="40" height="40" rx="10" fill="#1E7BAA"/>
      <path d="M20 10 C14 10 9 15 9 20 C9 27 16 32 20 34 C24 32 31 27 31 20 C31 15 26 10 20 10Z" fill="white" opacity="0.9"/>
      <path d="M20 15 C17 15 14 17.5 14 20.5 C14 24.5 17.5 27.5 20 29 C22.5 27.5 26 24.5 26 20.5 C26 17.5 23 15 20 15Z" fill="#1E7BAA"/>
    </svg>
  );
}

// ─────────────────────────────────────────────
import { useState, useEffect, useRef } from "react";
import { useTheme } from "../theme";



// ── Dark / light toggle pill ─────────────────
export function ThemeToggle({ isDark, onToggle }) {
  const t = useTheme();
  return (
    <button onClick={onToggle} title={isDark ? "Light mode" : "Dark mode"} style={{
      width:44, height:24, borderRadius:99, border:`1.5px solid ${t.border}`,
      background:isDark ? t.primary : t.inputBg, position:"relative",
      cursor:"pointer", transition:"all 0.35s", flexShrink:0, padding:0,
      outline:"none", boxShadow:isDark ? `0 0 10px ${t.primary}55` : "none",
    }}>
      <span style={{ position:"absolute", left:4,  top:"50%", transform:"translateY(-50%)", fontSize:11, opacity:isDark?0.3:1, transition:"opacity 0.3s" }}>☀️</span>
      <span style={{ position:"absolute", right:4, top:"50%", transform:"translateY(-50%)", fontSize:11, opacity:isDark?1:0.3, transition:"opacity 0.3s" }}>🌙</span>
      <div style={{ position:"absolute", top:2, left:isDark?"calc(100% - 20px)":2, width:16, height:16, borderRadius:"50%", background:isDark?"#fff":t.primary, transition:"left 0.3s cubic-bezier(0.4,0,0.2,1)", boxShadow:"0 1px 4px rgba(0,0,0,0.25)" }} />
    </button>
  );
}

// ── Animated counting number ─────────────────
export function AnimatedNumber({ value, prefix = "" }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let start = null;
    const step = ts => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / 1200, 1);
      setDisplay(Math.floor((1 - Math.pow(1 - p, 3)) * value));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [value]);
  return <span>{prefix}{display.toLocaleString()}</span>;
}

// ── Thin progress bar ────────────────────────
export function ProgressBar({ raised, goal, color }) {
  const t = useTheme();
  const pct = Math.min((raised / goal) * 100, 100);
  return (
    <div style={{ background:t.barBg, borderRadius:99, height:6, overflow:"hidden", marginTop:8, transition:"background 0.4s" }}>
      <div style={{ width:`${pct}%`, height:"100%", background:color, borderRadius:99, transition:"width 1.4s cubic-bezier(0.4,0,0.2,1)", boxShadow:`0 0 10px ${color}88` }} />
    </div>
  );
}

// ── Avatar + dropdown user menu ──────────────
export function UserMenu({ user, onLogout, onNavigate }) {
  const t = useTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const h = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const menuItems = [
    { icon:"👤", label:"My Profile",  sub:"View account details",   page:"profile"  },
    { icon:"⚙️", label:"Settings",    sub:"Preferences & security", page:"settings" },
    { icon:"📁", label:"My Reports",  sub:"Download your reports",  page:"reports"  },
  ];

  return (
    <div ref={ref} style={{ position:"relative" }}>
      <button onClick={() => setOpen(o => !o)} style={{
        display:"flex", alignItems:"center", gap:10, padding:"6px 10px 6px 6px",
        borderRadius:99, border:`1.5px solid ${open ? t.primaryLight : t.border}`,
        background:open ? (t.dark?"rgba(30,123,170,0.15)":"#D4EAF5") : t.dark?"rgba(30,123,170,0.06)":"rgba(0,0,0,0.03)",
        cursor:"pointer", transition:"all 0.2s", outline:"none",
        boxShadow:open ? `0 0 0 3px rgba(30,123,170,0.15)` : "none",
      }}>
        <div style={{ width:30, height:30, borderRadius:"50%", background:`linear-gradient(135deg,${t.primaryDark},${t.primaryLight})`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:700, color:"#fff", fontFamily:"sans-serif", flexShrink:0 }}>
          {user.avatar}
        </div>
        <div style={{ textAlign:"left" }}>
          <div style={{ fontSize:12, fontFamily:"sans-serif", fontWeight:600, color:t.text, lineHeight:1.2 }}>{user.name}</div>
          <div style={{ fontSize:10, fontFamily:"sans-serif", color:t.textMuted, lineHeight:1.2 }}>{user.role}</div>
        </div>
        <span style={{ color:t.textMuted, fontSize:9, marginLeft:2 }}>{open?"▲":"▼"}</span>
      </button>

      {open && (
        <div style={{ position:"fixed", top: ref.current ? ref.current.getBoundingClientRect().bottom + 10 : 60, right: ref.current ? window.innerWidth - ref.current.getBoundingClientRect().right : 24, width:240, background:t.dark?"#0A1E2C":t.bgCard, border:`1px solid ${t.border}`, borderRadius:14, zIndex:9999, boxShadow:`0 16px 48px ${t.shadow}`, overflow:"hidden", animation:"slideDown 0.2s ease" }}>
          {/* User header */}
          <div style={{ padding:"16px 16px 12px", borderBottom:`1px solid ${t.divider}`, background:t.dark?"rgba(30,123,170,0.08)":"#EEF8FF" }}>
            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
              <div style={{ width:36, height:36, borderRadius:"50%", background:`linear-gradient(135deg,${t.primaryDark},${t.primaryLight})`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:13, fontWeight:700, color:"#fff", fontFamily:"sans-serif", flexShrink:0 }}>{user.avatar}</div>
              <div>
                <div style={{ fontSize:13, fontFamily:"sans-serif", fontWeight:600, color:t.text }}>{user.name}</div>
                <div style={{ fontSize:11, fontFamily:"sans-serif", color:t.primaryLight }}>{user.email}</div>
                <div style={{ fontSize:10, fontFamily:"sans-serif", color:t.textMuted, marginTop:1 }}>{user.role}</div>
              </div>
            </div>
          </div>

          {/* Nav items */}
          {menuItems.map((item, i) => (
            <div key={i} onClick={() => { setOpen(false); onNavigate && onNavigate(item.page); }} style={{
              display:"flex", alignItems:"center", gap:12, padding:"11px 16px",
              cursor:"pointer", transition:"background 0.15s",
              borderBottom: i < menuItems.length - 1 ? `1px solid ${t.divider}` : "none",
            }}
              onMouseEnter={e => e.currentTarget.style.background=t.dark?"rgba(30,123,170,0.1)":"#EEF8FF"}
              onMouseLeave={e => e.currentTarget.style.background="transparent"}
            >
              <span style={{ fontSize:16, flexShrink:0 }}>{item.icon}</span>
              <div>
                <div style={{ fontSize:13, fontFamily:"sans-serif", color:t.text }}>{item.label}</div>
                <div style={{ fontSize:10, fontFamily:"sans-serif", color:t.textMuted }}>{item.sub}</div>
              </div>
            </div>
          ))}

          {/* Logout */}
          <div onClick={() => { setOpen(false); onLogout(); }} style={{
            display:"flex", alignItems:"center", gap:12, padding:"12px 16px",
            cursor:"pointer", transition:"background 0.15s", borderTop:`1px solid ${t.divider}`,
          }}
            onMouseEnter={e => e.currentTarget.style.background="rgba(231,76,60,0.08)"}
            onMouseLeave={e => e.currentTarget.style.background="transparent"}
          >
            <span style={{ fontSize:16, flexShrink:0 }}>🚪</span>
            <div>
              <div style={{ fontSize:13, fontFamily:"sans-serif", color:"#E74C3C", fontWeight:600 }}>Log Out</div>
              <div style={{ fontSize:10, fontFamily:"sans-serif", color:t.textMuted }}>End your session</div>
            </div>
          </div>
        </div>
      )}
      <style>{`@keyframes slideDown{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:translateY(0)}}`}</style>
    </div>
  );
}
