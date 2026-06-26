import { useState, useEffect } from "react";
import { useTheme } from "../theme";
import { AnimatedNumber, ProgressBar } from "../components";
import { CAUSES, ALL_DONORS, MONTH_DATA } from "../data";
import { subscribeToStats, subscribeToCampaigns } from "../../firebase";

export default function OverviewPanel({ loaded }) {
  const t = useTheme();

  const [stats, setStats] = useState({
    totalRaised: CAUSES.reduce((s, c) => s + c.raised, 0),
    totalDonors: ALL_DONORS.length,
    avgDonation: Math.round(CAUSES.reduce((s, c) => s + c.raised, 0) / ALL_DONORS.length),
  });
  const [causes, setCauses] = useState(CAUSES);

  const maxBar = Math.max(...MONTH_DATA.map(d => d.amount));

  useEffect(() => {
    const unsubStats  = subscribeToStats(data => {
      if (data) setStats({ totalRaised: data.totalRaised, totalDonors: data.totalDonors, avgDonation: data.avgDonation });
    });
    const unsubCauses = subscribeToCampaigns(data => {
      if (data.length > 0) setCauses(data);
    });
    return () => { unsubStats(); unsubCauses(); };
  }, []);

  const statCards = [
    { label:"Total Raised",  value:stats.totalRaised,  prefix:"$", accent:"#1E7BAA" },
    { label:"Total Donors",  value:stats.totalDonors,  prefix:"",  accent:"#3A9EC8" },
    { label:"Avg. Donation", value:stats.avgDonation,  prefix:"$", accent:"#1AA8A0" },
    { label:"Campaigns",     value:causes.length || 4, prefix:"",  accent:"#2ABCB4" },
  ];

  return (
    <div style={{ animation:"fadeUp 0.3s ease" }}>

      {/* ── Stat cards ── */}
      <div className="db-stat-cards" style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14, marginBottom:20 }}>
        {statCards.map((stat, i) => (
          <div key={i} style={{ background:t.bgCard, border:`1px solid ${t.border}`, borderRadius:14, padding:"18px 16px", cursor:"default", transition:"transform 0.2s, border-color 0.2s, background 0.4s, box-shadow 0.2s", boxShadow:t.dark?"none":`0 2px 14px ${t.shadow}` }}
            onMouseEnter={e => { e.currentTarget.style.transform="translateY(-2px)"; e.currentTarget.style.borderColor=stat.accent+"66"; e.currentTarget.style.boxShadow=`0 8px 22px ${stat.accent}22`; }}
            onMouseLeave={e => { e.currentTarget.style.transform="translateY(0)";    e.currentTarget.style.borderColor=t.border;         e.currentTarget.style.boxShadow=t.dark?"none":`0 2px 14px ${t.shadow}`; }}
          >
            <div style={{ fontSize:9, letterSpacing:"0.28em", textTransform:"uppercase", color:t.textMuted, fontFamily:"sans-serif", marginBottom:8 }}>{stat.label}</div>
            <div style={{ fontSize:26, color:stat.accent, letterSpacing:"-0.03em" }}><AnimatedNumber value={stat.value} prefix={stat.prefix} /></div>
            <div style={{ fontSize:11, color:t.teal, marginTop:6, fontFamily:"sans-serif" }}>↑ 12% vs last month</div>
          </div>
        ))}
      </div>

      {/* ── Chart + Campaign progress ── */}
      <div className="db-chart-row" style={{ display:"grid", gridTemplateColumns:"1.4fr 1fr", gap:14 }}>

        {/* Monthly bar chart */}
        <div style={{ background:t.bgCard, border:`1px solid ${t.border}`, borderRadius:16, padding:"22px 20px", boxShadow:t.dark?"none":`0 4px 18px ${t.shadow}`, transition:"background 0.4s, border-color 0.4s" }}>
          <div style={{ fontSize:10, letterSpacing:"0.25em", textTransform:"uppercase", color:t.textMuted, fontFamily:"sans-serif", marginBottom:4 }}>Monthly Trend</div>
          <div style={{ fontSize:18, letterSpacing:"-0.02em", color:t.text, marginBottom:20 }}>Donations Over Time</div>
          <div style={{ display:"flex", alignItems:"flex-end", gap:8, height:120 }}>
            {MONTH_DATA.map((d, i) => (
              <div key={i} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:5 }}>
                <div style={{ fontSize:8, color:t.textMuted, fontFamily:"sans-serif" }}>${(d.amount/1000).toFixed(1)}k</div>
                <div style={{ width:"100%", borderRadius:"4px 4px 0 0", background:i===MONTH_DATA.length-1?`linear-gradient(180deg,${t.primary},${t.primary}88)`:t.barBg, height:loaded?`${(d.amount/maxBar)*95}px`:"0px", transition:`height 1s cubic-bezier(0.4,0,0.2,1) ${0.2+i*0.06}s, background 0.4s`, boxShadow:i===MONTH_DATA.length-1?`0 0 16px ${t.primary}55`:"none" }} />
                <div style={{ fontSize:8, color:t.textMuted, fontFamily:"sans-serif" }}>{d.month}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Campaign progress */}
        <div style={{ background:t.bgCard, border:`1px solid ${t.border}`, borderRadius:16, padding:"22px 20px", boxShadow:t.dark?"none":`0 4px 18px ${t.shadow}`, transition:"background 0.4s, border-color 0.4s" }}>
          <div style={{ fontSize:10, letterSpacing:"0.25em", textTransform:"uppercase", color:t.textMuted, fontFamily:"sans-serif", marginBottom:4 }}>Active Causes</div>
          <div style={{ fontSize:18, letterSpacing:"-0.02em", color:t.text, marginBottom:18 }}>Campaign Progress</div>
          <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
            {causes.map((c, i) => (
              <div key={i}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <div style={{ display:"flex", alignItems:"center", gap:7 }}>
                    <span style={{ fontSize:14 }}>{c.icon}</span>
                    <span style={{ fontSize:12, fontFamily:"sans-serif", color:t.textSub }}>{c.name}</span>
                  </div>
                  <span style={{ fontSize:11, color:c.color, fontFamily:"sans-serif", fontWeight:600 }}>{Math.round((c.raised/c.goal)*100)}%</span>
                </div>
                <ProgressBar raised={loaded ? c.raised : 0} goal={c.goal} color={c.color} />
                <div style={{ display:"flex", justifyContent:"space-between", marginTop:2 }}>
                  <span style={{ fontSize:9, color:t.textMuted, fontFamily:"sans-serif" }}>${c.raised.toLocaleString()}</span>
                  <span style={{ fontSize:9, color:t.textMuted, fontFamily:"sans-serif" }}>of ${c.goal.toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
