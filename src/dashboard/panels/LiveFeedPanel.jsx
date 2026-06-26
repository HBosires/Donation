import { useState, useEffect } from "react";
import { useTheme } from "../theme";
import { ALL_DONORS, METHOD_COLORS, AVATAR_COLORS, timeAgo } from "../data";
import { subscribeToDonations } from "../../firebase";

export default function LiveFeedPanel() {
  const t = useTheme();
  const [donations, setDonations] = useState(ALL_DONORS); // static fallback while Firestore connects

  useEffect(() => {
    const unsub = subscribeToDonations(20, (data) => {
      if (data.length > 0) {
        setDonations(data.map((d, i) => ({
          id:     d.id,
          name:   d.anonymous ? "Anonymous" : d.donorName,
          amount: d.amount,
          cause:  d.cause,
          method: d.method,
          email:  d.email || "",
          time:   d.createdAt?.toDate ? timeAgo(d.createdAt.toDate()) : "just now",
          avatar: d.anonymous ? "??" : (d.donorName || "??").split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase(),
          color:  AVATAR_COLORS[i % AVATAR_COLORS.length],
        })));
      }
    });
    return () => unsub();
  }, []);

  return (
    <div style={{ animation:"fadeUp 0.3s ease" }}>
      <div style={{ background:t.bgCard, border:`1px solid ${t.border}`, borderRadius:16, padding:"24px 22px", boxShadow:t.dark?"none":`0 4px 18px ${t.shadow}`, transition:"background 0.4s, border-color 0.4s" }}>

        {/* Header */}
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:22 }}>
          <div>
            <div style={{ fontSize:10, letterSpacing:"0.25em", textTransform:"uppercase", color:t.textMuted, fontFamily:"sans-serif", marginBottom:4 }}>Live Feed</div>
            <div style={{ fontSize:20, letterSpacing:"-0.02em", color:t.text }}>Recent Donations</div>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:6 }}>
            <div style={{ width:7, height:7, borderRadius:"50%", background:"#4CC764", boxShadow:"0 0 8px #4CC76499", animation:"pulse 2s infinite" }} />
            <span style={{ fontSize:11, color:"#4CC764", fontFamily:"sans-serif", letterSpacing:"0.1em" }}>LIVE</span>
          </div>
        </div>

        {/* Donor rows */}
        {donations.slice(0, 10).map((d, i) => (
          <div key={d.id} style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"12px 10px", borderRadius:10, transition:"background 0.2s", cursor:"default", animation:`fadeUp 0.25s ease ${i*0.04}s both` }}
            onMouseEnter={e => e.currentTarget.style.background=t.rowHover}
            onMouseLeave={e => e.currentTarget.style.background="transparent"}
          >
            <div style={{ display:"flex", alignItems:"center", gap:12 }}>
              <div style={{ width:36, height:36, borderRadius:"50%", background:d.color+"22", border:`1.5px solid ${d.color}55`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:10, color:d.color, fontFamily:"sans-serif", fontWeight:700, flexShrink:0 }}>{d.avatar}</div>
              <div>
                <div style={{ fontSize:13, fontFamily:"sans-serif", color:t.text, marginBottom:2 }}>{d.name}</div>
                <div style={{ display:"flex", alignItems:"center", gap:7 }}>
                  <span style={{ fontSize:11, color:t.textMuted, fontFamily:"sans-serif" }}>→ {d.cause}</span>
                  <span style={{ fontSize:9, padding:"1px 6px", borderRadius:99, background:METHOD_COLORS[d.method]+"22", color:METHOD_COLORS[d.method], fontFamily:"sans-serif", fontWeight:600 }}>{d.method}</span>
                </div>
              </div>
            </div>
            <div style={{ display:"flex", alignItems:"center", gap:18 }}>
              <span style={{ fontSize:11, color:t.textMuted, fontFamily:"sans-serif" }}>{d.time}</span>
              <span style={{ fontSize:15, color:t.primaryLight, fontFamily:"Georgia, serif", minWidth:68, textAlign:"right" }}>${d.amount.toLocaleString()}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
