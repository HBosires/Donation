import { useTheme } from "../theme";
import { ProgressBar } from "../components";
import { CAUSES } from "../data";

export default function CausesPanel({ loaded }) {
  const t = useTheme();
  const totalRaised = CAUSES.reduce((s, c) => s + c.raised, 0);
  const totalGoal   = CAUSES.reduce((s, c) => s + c.goal,   0);

  return (
    <div style={{ animation:"fadeUp 0.3s ease" }}>

      {/* 2×2 cause cards */}
      <div className="db-causes-grid" style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
        {CAUSES.map((c, i) => (
          <div key={i} style={{ background:t.bgCard, border:`1px solid ${t.border}`, borderRadius:16, padding:"24px 22px", boxShadow:t.dark?"none":`0 4px 18px ${t.shadow}`, transition:"background 0.4s, border-color 0.4s" }}>
            <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:16 }}>
              <div style={{ width:44, height:44, borderRadius:11, background:c.color+"22", border:`1.5px solid ${c.color}44`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:20 }}>{c.icon}</div>
              <div>
                <div style={{ fontSize:14, fontFamily:"sans-serif", fontWeight:600, color:t.text }}>{c.name}</div>
                <div style={{ fontSize:11, fontFamily:"sans-serif", color:t.textMuted, marginTop:1 }}>{Math.round((c.raised/c.goal)*100)}% of goal</div>
              </div>
            </div>
            <div style={{ fontSize:28, color:c.color, letterSpacing:"-0.03em", marginBottom:4 }}>${c.raised.toLocaleString()}</div>
            <div style={{ fontSize:11, color:t.textMuted, fontFamily:"sans-serif", marginBottom:12 }}>of ${c.goal.toLocaleString()} goal</div>
            <ProgressBar raised={loaded ? c.raised : 0} goal={c.goal} color={c.color} />
          </div>
        ))}
      </div>

      {/* Overall footer */}
      <div style={{ marginTop:14, background:t.bgCard, border:`1px solid ${t.border}`, borderRadius:14, padding:"18px 22px", display:"flex", justifyContent:"space-between", alignItems:"center", boxShadow:t.dark?"none":`0 2px 12px ${t.shadow}` }}>
        <span style={{ fontSize:13, fontFamily:"sans-serif", color:t.textMuted }}>Overall progress across all campaigns</span>
        <div style={{ display:"flex", alignItems:"center", gap:14 }}>
          <span style={{ fontSize:13, fontFamily:"sans-serif", color:t.text }}>${totalRaised.toLocaleString()} raised</span>
          <span style={{ fontSize:13, color:t.primaryLight, fontFamily:"Georgia, serif", fontWeight:600 }}>{Math.round((totalRaised/totalGoal)*100)}%</span>
        </div>
      </div>
    </div>
  );
}
