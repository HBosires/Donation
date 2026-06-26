// ─────────────────────────────────────────────
//  Shared UI components for the donation form.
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
import { CURRENCIES } from "../data";



// ── Dark / light toggle pill ─────────────────
export function ThemeToggle({ isDark, onToggle }) {
  const t = useTheme();
  return (
    <button onClick={onToggle} title={isDark ? "Switch to light mode" : "Switch to dark mode"} style={{
      width:44, height:24, borderRadius:99, border:`1.5px solid ${t.border}`,
      background: isDark ? t.primary : t.inputBg,
      position:"relative", cursor:"pointer", transition:"all 0.35s",
      flexShrink:0, padding:0, outline:"none",
      boxShadow: isDark ? `0 0 10px ${t.primary}55` : "none",
    }}>
      <span style={{ position:"absolute", left:4,  top:"50%", transform:"translateY(-50%)", fontSize:11, opacity:isDark?0.3:1, transition:"opacity 0.3s" }}>☀️</span>
      <span style={{ position:"absolute", right:4, top:"50%", transform:"translateY(-50%)", fontSize:11, opacity:isDark?1:0.3, transition:"opacity 0.3s" }}>🌙</span>
      <div style={{ position:"absolute", top:2, left:isDark?"calc(100% - 20px)":2, width:16, height:16, borderRadius:"50%", background:isDark?"#fff":t.primary, transition:"left 0.3s cubic-bezier(0.4,0,0.2,1)", boxShadow:"0 1px 4px rgba(0,0,0,0.25)" }} />
    </button>
  );
}

// ── Uppercase section label ──────────────────
export function SectionLabel({ children, noMargin }) {
  const t = useTheme();
  return (
    <div style={{ fontSize:10, letterSpacing:"0.24em", textTransform:"uppercase", color:t.textMuted, fontFamily:"sans-serif", marginBottom: noMargin ? 0 : 12 }}>
      {children}
    </div>
  );
}

// ── Generic labelled text input ──────────────
export function InputField({ label, type = "text", placeholder, value, onChange }) {
  const t = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ marginBottom:18 }}>
      <label style={{ display:"block", fontSize:10, letterSpacing:"0.22em", textTransform:"uppercase", color:t.textMuted, fontFamily:"sans-serif", marginBottom:7 }}>{label}</label>
      <div style={{ display:"flex", alignItems:"center", background:t.inputBg, border:`1.5px solid ${focused?t.borderFocus:t.border}`, borderRadius:9, overflow:"hidden", transition:"all 0.2s", boxShadow:focused?`0 0 0 3px rgba(30,123,170,0.15)`:"none" }}>
        <input type={type} placeholder={placeholder} value={value} onChange={onChange}
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
          style={{ flex:1, background:"transparent", border:"none", outline:"none", padding:"13px 15px", color:t.text, fontFamily:"Georgia, serif", fontSize:15 }} />
      </div>
    </div>
  );
}

// ── Card number input with VISA/MC badges ────
export function CardInput({ value, onChange }) {
  const t = useTheme();
  const [focused, setFocused] = useState(false);
  const format = v => v.replace(/\D/g,"").slice(0,16).replace(/(.{4})/g,"$1 ").trim();
  return (
    <div style={{ marginBottom:18 }}>
      <label style={{ display:"block", fontSize:10, letterSpacing:"0.22em", textTransform:"uppercase", color:t.textMuted, fontFamily:"sans-serif", marginBottom:7 }}>Card Number</label>
      <div style={{ display:"flex", alignItems:"center", background:t.inputBg, border:`1.5px solid ${focused?t.borderFocus:t.border}`, borderRadius:9, overflow:"hidden", transition:"all 0.2s", boxShadow:focused?`0 0 0 3px rgba(30,123,170,0.15)`:"none" }}>
        <input type="text" placeholder="1234  5678  9012  3456" value={value}
          onChange={e => onChange(format(e.target.value))}
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
          style={{ flex:1, background:"transparent", border:"none", outline:"none", padding:"13px 15px", color:t.text, fontFamily:"Georgia, serif", fontSize:15, letterSpacing:"0.08em" }} />
        <div style={{ padding:"0 13px", display:"flex", gap:5 }}>
          {["VISA","MC"].map(b => (
            <div key={b} style={{ fontSize:9, padding:"2px 5px", border:`1px solid ${t.border}`, borderRadius:4, color:t.textMuted, fontFamily:"sans-serif", letterSpacing:"0.1em" }}>{b}</div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Currency search bar ──────────────────────
// Always-visible search input. Results appear below while typing,
// collapse when a currency is selected or the input loses focus.
export function CurrencySelector({ currency, onChange }) {
  const t = useTheme();
  const [query,   setQuery]   = useState("");
  const [open,    setOpen]    = useState(false);
  const [focused, setFocused] = useState(false);
  const ref      = useRef(null);
  const inputRef = useRef(null);

  // Close results when clicking outside
  useEffect(() => {
    const h = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const filtered = query.trim()
    ? CURRENCIES.filter(c =>
        c.code.toLowerCase().includes(query.toLowerCase()) ||
        c.name.toLowerCase().includes(query.toLowerCase())
      )
    : CURRENCIES;

  const handleSelect = (c) => {
    onChange(c);
    setQuery("");
    setOpen(false);
    inputRef.current?.blur();
  };

  const displayValue = open || query ? query : `${currency.flag} ${currency.code} — ${currency.name}`;

  return (
    <div ref={ref} style={{ position:"relative", width:"100%", maxWidth:220 }}>
      {/* Search input */}
      <div style={{ display:"flex", alignItems:"center", background:t.inputBg, border:`1.5px solid ${focused ? t.borderFocus : t.border}`, borderRadius:9, overflow:"hidden", transition:"all 0.2s", boxShadow:focused?`0 0 0 3px rgba(30,123,170,0.15)`:"none" }}>
        {/* Current currency flag badge */}
        {!open && !query && (
          <span style={{ padding:"0 8px 0 10px", fontSize:15, flexShrink:0, lineHeight:1 }}>{currency.flag}</span>
        )}
        {(open || query) && (
          <span style={{ padding:"0 8px 0 10px", fontSize:13, flexShrink:0, color:t.textMuted }}>🔍</span>
        )}
        <input
          ref={inputRef}
          placeholder={`${currency.code} — search currencies`}
          value={displayValue}
          onChange={e => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => { setFocused(true); setOpen(true); setQuery(""); }}
          onBlur={() => setFocused(false)}
          onKeyDown={e => {
            if (e.key === "Escape") { setOpen(false); setQuery(""); e.target.blur(); }
            if (e.key === "Enter" && filtered.length > 0) handleSelect(filtered[0]);
          }}
          style={{ flex:1, background:"transparent", border:"none", outline:"none", padding:"9px 10px 9px 0", color:t.text, fontFamily:"sans-serif", fontSize:13, minWidth:0, cursor: open ? "text" : "pointer" }}
          readOnly={!open && !query}
          onClick={() => { if (!open) { setOpen(true); setQuery(""); } }}
        />
        {/* Clear / chevron */}
        {query ? (
          <button onClick={() => { setQuery(""); setOpen(true); inputRef.current?.focus(); }} style={{ padding:"0 10px", background:"transparent", border:"none", cursor:"pointer", color:t.textMuted, fontSize:14, flexShrink:0 }}>✕</button>
        ) : (
          <span style={{ padding:"0 10px", color:t.textMuted, fontSize:10, flexShrink:0 }}>{open?"▲":"▼"}</span>
        )}
      </div>

      {/* Results list */}
      {open && (
        <div style={{ position:"absolute", top:"calc(100% + 6px)", left:0, right:0, maxHeight:260, overflowY:"auto", background:t.dropdownBg, border:`1px solid ${t.dropdownBorder}`, borderRadius:11, zIndex:99999, boxShadow:`0 12px 40px ${t.shadow}` }}>
          {filtered.length === 0 ? (
            <div style={{ padding:"18px", textAlign:"center", color:t.textMuted, fontFamily:"sans-serif", fontSize:12 }}>No currencies found</div>
          ) : filtered.map(c => (
            <div key={c.code}
              onMouseDown={e => { e.preventDefault(); handleSelect(c); }}
              style={{ display:"flex", alignItems:"center", gap:10, padding:"9px 13px", cursor:"pointer", background: c.code===currency.code ? (t.dark?"rgba(30,123,170,0.15)":"#E8F4FC") : "transparent", borderLeft: c.code===currency.code ? `2.5px solid ${t.primaryLight}` : "2.5px solid transparent", transition:"background 0.12s" }}
              onMouseEnter={e => e.currentTarget.style.background = t.dark?"rgba(30,123,170,0.1)":"#EEF8FF"}
              onMouseLeave={e => e.currentTarget.style.background = c.code===currency.code?(t.dark?"rgba(30,123,170,0.15)":"#E8F4FC"):"transparent"}
            >
              <span style={{ fontSize:16, flexShrink:0 }}>{c.flag}</span>
              <div style={{ flex:1, minWidth:0 }}>
                <span style={{ fontFamily:"sans-serif", fontSize:13, color:t.text }}>{c.code}</span>
                <span style={{ fontFamily:"sans-serif", fontSize:11, color:t.textMuted }}> {c.symbol} · {c.name}</span>
              </div>
              {c.code===currency.code && <span style={{ color:t.primaryLight, fontSize:12, flexShrink:0 }}>✓</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
