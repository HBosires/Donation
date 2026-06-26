import { useState, useRef } from "react";
import { useTheme } from "../theme";
import { ALL_DONORS, METHOD_COLORS, AVATAR_COLORS, timeAgo } from "../data";
import { searchDonations } from "../../firebase";

export default function DonorSearchPanel() {
  const t = useTheme();
  const [query,    setQuery]    = useState("");
  const [results,  setResults]  = useState([]);
  const [loading,  setLoading]  = useState(false);
  const [searched, setSearched] = useState(false);
  const [focused,  setFocused]  = useState(false);
  const debounceRef = useRef(null);

  const runSearch = (q) => {
    setLoading(true); setSearched(false);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      try {
        const q2 = q.toLowerCase().trim();
        let found = [];
        try {
          found = await searchDonations(q2);
          if (found.length === 0) throw new Error("empty");
          found = found.map((d, i) => ({
            id:     d.id,
            name:   d.anonymous ? "Anonymous" : d.donorName,
            amount: d.amount,
            cause:  d.cause,
            method: d.method,
            email:  d.email || "",
            time:   d.createdAt?.toDate ? timeAgo(d.createdAt.toDate()) : "—",
            avatar: (d.anonymous ? "??" : (d.donorName||"??").split(" ").map(w => w[0]).join("").slice(0,2).toUpperCase()),
            color:  AVATAR_COLORS[i % AVATAR_COLORS.length],
          }));
        } catch (_) {
          // Fallback to static seed data
          found = ALL_DONORS.filter(d =>
            d.name.toLowerCase().includes(q2)   ||
            d.cause.toLowerCase().includes(q2)  ||
            d.method.toLowerCase().includes(q2) ||
            d.email.toLowerCase().includes(q2)
          );
        }
        setResults(q2 ? found : []);
      } finally {
        setLoading(false); setSearched(true);
      }
    }, 320);
  };

  const handleChange = e => {
    const v = e.target.value; setQuery(v);
    if (v.trim()) runSearch(v);
    else { setResults([]); setSearched(false); setLoading(false); clearTimeout(debounceRef.current); }
  };

  const clear = () => {
    setQuery(""); setResults([]); setSearched(false); setLoading(false);
    clearTimeout(debounceRef.current);
  };

  return (
    <div style={{ animation:"fadeUp 0.3s ease" }}>
      <div style={{ background:t.bgCard, border:`1px solid ${t.border}`, borderRadius:16, padding:"26px 22px", transition:"background 0.4s, border-color 0.4s", boxShadow:t.dark?"none":`0 4px 24px ${t.shadow}` }}>

        {/* Header */}
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:18 }}>
          <div>
            <div style={{ fontSize:10, letterSpacing:"0.25em", textTransform:"uppercase", color:t.textMuted, fontFamily:"sans-serif", marginBottom:4 }}>Donor Directory</div>
            <div style={{ fontSize:20, letterSpacing:"-0.02em", color:t.text }}>Search Donors</div>
          </div>
          <div style={{ fontSize:12, color:t.textMuted, fontFamily:"sans-serif" }}>{ALL_DONORS.length} total donors</div>
        </div>

        {/* Search bar */}
        <div style={{ display:"flex", alignItems:"center", background:t.inputBg, border:`1.5px solid ${focused?t.primaryLight:t.border}`, borderRadius:10, overflow:"hidden", transition:"all 0.2s", boxShadow:focused?`0 0 0 3px rgba(30,123,170,0.15)`:"none", marginBottom:16 }}>
          <div style={{ padding:"0 14px", color:t.textMuted, fontSize:16, flexShrink:0 }}>
            {loading
              ? <span style={{ display:"inline-block", width:16, height:16, border:`2px solid ${t.primaryLight}`, borderTopColor:"transparent", borderRadius:"50%", animation:"spin 0.7s linear infinite", verticalAlign:"middle" }}/>
              : "🔍"}
          </div>
          <input
            placeholder="Search by name, cause, payment method…"
            value={query}
            onChange={handleChange}
            onKeyDown={e => e.key==="Enter" && query.trim() && runSearch(query)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            style={{ flex:1, background:"transparent", border:"none", outline:"none", padding:"13px 0", color:t.text, fontFamily:"sans-serif", fontSize:14 }}
          />
          {query && (
            <button onClick={clear} style={{ padding:"0 14px", background:"transparent", border:"none", cursor:"pointer", color:t.textMuted, fontSize:16 }}>✕</button>
          )}
          <button onClick={() => query.trim() && runSearch(query)} style={{ padding:"0 18px", height:48, background:`linear-gradient(135deg,${t.primaryDark},${t.primary})`, border:"none", cursor:"pointer", color:"#fff", fontFamily:"sans-serif", fontSize:12, fontWeight:600, letterSpacing:"0.08em", borderLeft:`1px solid ${t.border}`, transition:"background 0.2s" }}
            onMouseEnter={e => e.currentTarget.style.background=`linear-gradient(135deg,${t.primary},${t.primaryLight})`}
            onMouseLeave={e => e.currentTarget.style.background=`linear-gradient(135deg,${t.primaryDark},${t.primary})`}
          >Search</button>
        </div>

        {/* States */}
        {!searched && !loading && (
          <div style={{ textAlign:"center", padding:"28px 0", color:t.textMuted, fontFamily:"sans-serif", fontSize:13 }}>
            <div style={{ fontSize:28, marginBottom:10, opacity:0.4 }}>🔍</div>
            Type a name, cause, or payment method to find donors
          </div>
        )}
        {loading && (
          <div style={{ textAlign:"center", padding:"28px 0", color:t.textMuted, fontFamily:"sans-serif", fontSize:13 }}>
            <div style={{ display:"inline-block", width:24, height:24, border:`2.5px solid ${t.primaryLight}`, borderTopColor:"transparent", borderRadius:"50%", animation:"spin 0.7s linear infinite", marginBottom:10 }}/>
            <div>Searching donors…</div>
          </div>
        )}
        {searched && !loading && results.length === 0 && (
          <div style={{ textAlign:"center", padding:"28px 0", color:t.textMuted, fontFamily:"sans-serif", fontSize:13 }}>
            <div style={{ fontSize:28, marginBottom:10, opacity:0.4 }}>😕</div>
            No donors found for "<strong style={{ color:t.text }}>{query}</strong>"
          </div>
        )}
        {searched && !loading && results.length > 0 && (
          <div>
            <div style={{ fontSize:11, color:t.textMuted, fontFamily:"sans-serif", marginBottom:10 }}>
              {results.length} result{results.length !== 1 ? "s" : ""} for "<strong style={{ color:t.primaryLight }}>{query}</strong>"
            </div>
            {results.map((d, i) => (
              <div key={d.id} style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"12px 12px", borderRadius:10, transition:"background 0.2s", animation:`fadeUp 0.22s ease ${i*0.05}s both`, cursor:"default" }}
                onMouseEnter={e => e.currentTarget.style.background=t.rowHover}
                onMouseLeave={e => e.currentTarget.style.background="transparent"}
              >
                <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                  <div style={{ width:36, height:36, borderRadius:"50%", background:d.color+"22", border:`1.5px solid ${d.color}55`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:10, color:d.color, fontFamily:"sans-serif", fontWeight:700, flexShrink:0 }}>{d.avatar}</div>
                  <div>
                    <div style={{ fontSize:13, fontFamily:"sans-serif", color:t.text, marginBottom:2 }}>{d.name}</div>
                    <div style={{ display:"flex", alignItems:"center", gap:7 }}>
                      <span style={{ fontSize:11, color:t.textMuted, fontFamily:"sans-serif" }}>{d.cause}</span>
                      <span style={{ fontSize:9, padding:"1px 6px", borderRadius:99, background:METHOD_COLORS[d.method]+"22", color:METHOD_COLORS[d.method], fontFamily:"sans-serif", fontWeight:600 }}>{d.method}</span>
                    </div>
                  </div>
                </div>
                <div style={{ display:"flex", alignItems:"center", gap:16 }}>
                  <span style={{ fontSize:11, color:t.textMuted, fontFamily:"sans-serif" }}>{d.time}</span>
                  <span style={{ fontSize:15, color:t.primaryLight, fontFamily:"Georgia, serif", minWidth:68, textAlign:"right" }}>${d.amount.toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
