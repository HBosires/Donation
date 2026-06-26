import { useState } from "react";
import { useTheme } from "../theme";
import { ALL_DONORS, CAUSES, MONTH_DATA } from "../data";

export default function ReportsPanel() {
  const t = useTheme();
  const [selectedReport, setSelectedReport] = useState("donations");
  const [selectedFormat, setSelectedFormat] = useState("csv");
  const [dateFrom,    setDateFrom]    = useState("2025-08-01");
  const [dateTo,      setDateTo]      = useState("2026-03-12");
  const [cause,       setCause]       = useState("All Causes");
  const [method,      setMethod]      = useState("All Methods");
  const [generating,  setGenerating]  = useState(false);
  const [toast,       setToast]       = useState(null);

  const REPORT_TYPES = [
    { id:"donations", label:"Donation Transactions", icon:"💳", desc:"Full ledger of all donations with donor, amount, cause and method" },
    { id:"donors",    label:"Donor Directory",       icon:"👥", desc:"Complete donor list with contact info and giving history" },
    { id:"campaigns", label:"Campaign Performance",  icon:"🎯", desc:"Progress, raised amounts and completion rates per campaign" },
    { id:"summary",   label:"Monthly Summary",       icon:"📅", desc:"Aggregated monthly totals, trends and key metrics" },
  ];

  const FORMATS = [
    { id:"csv",  label:"CSV",   icon:"📄", color:"#4CC764", desc:"Comma-separated, opens in any spreadsheet app" },
    { id:"xlsx", label:"Excel", icon:"📊", color:"#1E7BAA", desc:"Native Excel format with styled columns" },
    { id:"pdf",  label:"PDF",   icon:"📕", color:"#E74C3C", desc:"Formatted, print-ready document" },
  ];

  const buildData = () => {
    if (selectedReport === "donations") return ALL_DONORS.map(d => ({ ID:d.id, Donor:d.name, Email:d.email, Amount:`$${d.amount}`, Cause:d.cause, Method:d.method, Time:d.time }));
    if (selectedReport === "donors")    return ALL_DONORS.map(d => ({ ID:d.id, Name:d.name, Email:d.email, Initials:d.avatar, "Total Donated":`$${d.amount}`, Cause:d.cause, "Payment Method":d.method }));
    if (selectedReport === "campaigns") return CAUSES.map((c,i) => ({ ID:i+1, Campaign:c.name, Raised:`$${c.raised.toLocaleString()}`, Goal:`$${c.goal.toLocaleString()}`, Progress:`${Math.round((c.raised/c.goal)*100)}%`, Remaining:`$${(c.goal-c.raised).toLocaleString()}` }));
    if (selectedReport === "summary")   return MONTH_DATA.map((m,i) => ({ ID:i+1, Month:m.month, "Donations ($)":m.amount.toLocaleString(), "vs Prior":"N/A", Donors:Math.round(m.amount/85) }));
    return [];
  };

  const toCSV = rows => {
    if (!rows.length) return "";
    const h = Object.keys(rows[0]);
    return [h.join(","), ...rows.map(r => h.map(k => `"${r[k]}"`).join(","))].join("\n");
  };

  const toXLSXLike = rows => {
    if (!rows.length) return "";
    const h = Object.keys(rows[0]);
    const headerRow = h.map(k => `<th style="background:#1E7BAA;color:white;padding:6px 10px;border:1px solid #145E82">${k}</th>`).join("");
    const dataRows  = rows.map((r,i) => `<tr>${h.map(k => `<td style="padding:5px 10px;border:1px solid #D4EAF5;background:${i%2===0?"#f0f8ff":"#fff"}">${r[k]}</td>`).join("")}</tr>`).join("");
    return `<html><body><table style="border-collapse:collapse;font-family:sans-serif;font-size:12px"><thead><tr>${headerRow}</tr></thead><tbody>${dataRows}</tbody></table></body></html>`;
  };

  const toPDF = (rows, reportLabel) => {
    if (!rows.length) return "";
    const h = Object.keys(rows[0]);
    const tableRows = rows.map((r,i) => `<tr style="background:${i%2===0?"#f0f8ff":"white"}">${h.map(k => `<td style="padding:6px 10px;border:1px solid #ddd">${r[k]}</td>`).join("")}</tr>`).join("");
    return `<!DOCTYPE html><html><head><style>body{font-family:Georgia,serif;margin:32px;color:#0D2233}h1{font-size:22px;color:#1E7BAA;margin-bottom:4px}p{font-size:12px;color:#4A7A95;margin:0 0 20px}table{width:100%;border-collapse:collapse;font-family:sans-serif;font-size:12px}th{background:#1E7BAA;color:white;padding:8px 10px;text-align:left;border:1px solid #145E82}td{padding:6px 10px;border:1px solid #ddd}@media print{button{display:none}}</style></head><body><h1>Donation Platform — ${reportLabel}</h1><p>Generated: ${new Date().toLocaleDateString()} · Date range: ${dateFrom} to ${dateTo}</p><table><thead><tr>${h.map(k=>`<th>${k}</th>`).join("")}</tr></thead><tbody>${tableRows}</tbody></table><p style="margin-top:20px;font-size:11px;color:#999">Donation Platform · Confidential</p></body></html>`;
  };

  const handleGenerate = () => {
    setGenerating(true);
    setTimeout(() => {
      const rows        = buildData();
      const reportLabel = REPORT_TYPES.find(r => r.id === selectedReport)?.label || selectedReport;

      if (selectedFormat === "pdf") {
        const win = window.open("", "_blank");
        if (win) { win.document.write(toPDF(rows, reportLabel)); win.document.close(); }
        setGenerating(false);
        setToast({ ok:true, msg:`${reportLabel} opened in new tab. Use Ctrl+P to save as PDF.` });
        setTimeout(() => setToast(null), 5000);
        return;
      }

      const [content, mimeType, ext] = selectedFormat === "csv"
        ? [toCSV(rows), "text/csv", "csv"]
        : [toXLSXLike(rows), "application/vnd.ms-excel", "xls"];

      const blob = new Blob([content], { type: mimeType });
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement("a");
      a.href = url; a.download = `Report_${reportLabel.replace(/\s+/g,"_")}_${dateFrom}_to_${dateTo}.${ext}`;
      a.click(); URL.revokeObjectURL(url);

      setGenerating(false);
      setToast({ ok:true, msg:`${reportLabel} downloaded as ${ext.toUpperCase()}!` });
      setTimeout(() => setToast(null), 4000);
    }, 900);
  };

  const RECENT_EXPORTS = [
    { name:"Donation Transactions", date:"Today, 09:15",  fmt:"CSV",   size:"14 KB"  },
    { name:"Monthly Summary",       date:"Yesterday",      fmt:"Excel", size:"22 KB"  },
    { name:"Campaign Performance",  date:"Mar 10, 2026",   fmt:"PDF",   size:"180 KB" },
    { name:"Donor Directory",       date:"Mar 8, 2026",    fmt:"CSV",   size:"8 KB"   },
  ];
  const fmtColors = { CSV:"#4CC764", Excel:"#1E7BAA", PDF:"#E74C3C" };

  const FilterField = ({ label, value, onChange, options }) => (
    <div style={{ marginBottom:14 }}>
      <label style={{ display:"block", fontSize:10, letterSpacing:"0.22em", textTransform:"uppercase", color:t.textMuted, fontFamily:"sans-serif", marginBottom:6 }}>{label}</label>
      <select value={value} onChange={e => onChange(e.target.value)} style={{ width:"100%", background:t.inputBg, border:`1.5px solid ${t.border}`, borderRadius:9, padding:"10px 14px", color:t.text, fontFamily:"sans-serif", fontSize:13, outline:"none", cursor:"pointer" }}>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );

  const DateField = ({ label, value, onChange }) => (
    <div style={{ marginBottom:14 }}>
      <label style={{ display:"block", fontSize:10, letterSpacing:"0.22em", textTransform:"uppercase", color:t.textMuted, fontFamily:"sans-serif", marginBottom:6 }}>{label}</label>
      <input type="date" value={value} onChange={e => onChange(e.target.value)} style={{ width:"100%", background:t.inputBg, border:`1.5px solid ${t.border}`, borderRadius:9, padding:"10px 14px", color:t.text, fontFamily:"sans-serif", fontSize:13, outline:"none", boxSizing:"border-box" }} />
    </div>
  );

  return (
    <div style={{ animation:"fadeUp 0.3s ease" }}>
      {toast && (
        <div style={{ marginBottom:16, padding:"12px 18px", borderRadius:10, background:toast.ok?"rgba(76,199,100,0.10)":"rgba(255,59,59,0.08)", border:`1px solid ${toast.ok?"rgba(76,199,100,0.25)":"rgba(255,59,59,0.2)"}`, color:toast.ok?"#4CC764":"#FF6B6B", fontFamily:"sans-serif", fontSize:13, display:"flex", alignItems:"center", gap:9 }}>
          {toast.ok?"✓":"⚠️"} {toast.msg}
        </div>
      )}

      <div className="db-reports-grid" style={{ display:"grid", gridTemplateColumns:"1.1fr 0.9fr", gap:16 }}>

        {/* Left: report builder */}
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>

          {/* Step 1 — Report type */}
          <div style={{ background:t.bgCard, border:`1px solid ${t.border}`, borderRadius:16, padding:"22px 22px", boxShadow:t.dark?"none":`0 4px 18px ${t.shadow}` }}>
            <div style={{ fontSize:10, letterSpacing:"0.25em", textTransform:"uppercase", color:t.textMuted, fontFamily:"sans-serif", marginBottom:4 }}>Step 1</div>
            <div style={{ fontSize:16, color:t.text, marginBottom:16 }}>Choose Report Type</div>
            <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
              {REPORT_TYPES.map(r => (
                <div key={r.id} onClick={() => setSelectedReport(r.id)} style={{ display:"flex", alignItems:"center", gap:12, padding:"12px 14px", borderRadius:10, cursor:"pointer", border:`1.5px solid ${selectedReport===r.id?t.primaryLight:t.border}`, background:selectedReport===r.id?(t.dark?"rgba(30,123,170,0.15)":"#D4EAF5"):"transparent", transition:"all 0.18s" }}>
                  <span style={{ fontSize:20, flexShrink:0 }}>{r.icon}</span>
                  <div>
                    <div style={{ fontSize:13, fontFamily:"sans-serif", fontWeight:selectedReport===r.id?600:400, color:selectedReport===r.id?t.primaryLight:t.text }}>{r.label}</div>
                    <div style={{ fontSize:11, fontFamily:"sans-serif", color:t.textMuted }}>{r.desc}</div>
                  </div>
                  {selectedReport===r.id && <span style={{ marginLeft:"auto", color:t.primaryLight, fontSize:14 }}>✓</span>}
                </div>
              ))}
            </div>
          </div>

          {/* Step 2 — Filters */}
          <div style={{ background:t.bgCard, border:`1px solid ${t.border}`, borderRadius:16, padding:"22px 22px", boxShadow:t.dark?"none":`0 4px 18px ${t.shadow}` }}>
            <div style={{ fontSize:10, letterSpacing:"0.25em", textTransform:"uppercase", color:t.textMuted, fontFamily:"sans-serif", marginBottom:4 }}>Step 2</div>
            <div style={{ fontSize:16, color:t.text, marginBottom:16 }}>Apply Filters</div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 16px" }}>
              <DateField label="Date From" value={dateFrom} onChange={setDateFrom} />
              <DateField label="Date To"   value={dateTo}   onChange={setDateTo}   />
            </div>
            <FilterField label="Cause"          value={cause}  onChange={setCause}  options={["All Causes",  ...CAUSES.map(c=>c.name)]} />
            <FilterField label="Payment Method" value={method} onChange={setMethod} options={["All Methods","M-Pesa","Airtel Money","Card"]} />
          </div>

          {/* Step 3 — Format + generate */}
          <div style={{ background:t.bgCard, border:`1px solid ${t.border}`, borderRadius:16, padding:"22px 22px", boxShadow:t.dark?"none":`0 4px 18px ${t.shadow}` }}>
            <div style={{ fontSize:10, letterSpacing:"0.25em", textTransform:"uppercase", color:t.textMuted, fontFamily:"sans-serif", marginBottom:4 }}>Step 3</div>
            <div style={{ fontSize:16, color:t.text, marginBottom:16 }}>Choose Format & Export</div>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:10, marginBottom:18 }}>
              {FORMATS.map(f => (
                <div key={f.id} onClick={() => setSelectedFormat(f.id)} style={{ padding:"14px 10px", borderRadius:11, cursor:"pointer", textAlign:"center", border:`1.5px solid ${selectedFormat===f.id?f.color:t.border}`, background:selectedFormat===f.id?f.color+"18":"transparent", transition:"all 0.18s" }}>
                  <div style={{ fontSize:22, marginBottom:4 }}>{f.icon}</div>
                  <div style={{ fontSize:12, fontFamily:"sans-serif", fontWeight:600, color:selectedFormat===f.id?f.color:t.text }}>{f.label}</div>
                  <div style={{ fontSize:10, fontFamily:"sans-serif", color:t.textMuted, marginTop:3 }}>{f.desc}</div>
                </div>
              ))}
            </div>
            <button onClick={handleGenerate} disabled={generating} style={{ width:"100%", padding:"14px", borderRadius:10, border:"none", background:generating?"#555":`linear-gradient(135deg,${t.primaryDark},${t.primary} 60%,${t.primaryLight})`, color:"#fff", cursor:generating?"not-allowed":"pointer", fontFamily:"sans-serif", fontSize:14, fontWeight:700, letterSpacing:"0.08em", transition:"all 0.2s", boxShadow:generating?"none":`0 4px 20px ${t.primary}44` }}
              onMouseEnter={e => { if(!generating){ e.currentTarget.style.transform="translateY(-1px)"; }}}
              onMouseLeave={e => { e.currentTarget.style.transform="translateY(0)"; }}
            >
              {generating ? (
                <span style={{ display:"inline-flex", alignItems:"center", gap:10 }}>
                  <span style={{ width:14, height:14, border:"2px solid rgba(255,255,255,0.4)", borderTopColor:"#fff", borderRadius:"50%", animation:"spin 0.7s linear infinite", display:"inline-block" }}/>
                  Generating…
                </span>
              ) : `⬇ Export ${FORMATS.find(f=>f.id===selectedFormat)?.label}`}
            </button>
          </div>
        </div>

        {/* Right: recent exports */}
        <div style={{ background:t.bgCard, border:`1px solid ${t.border}`, borderRadius:16, padding:"22px 22px", boxShadow:t.dark?"none":`0 4px 18px ${t.shadow}`, height:"fit-content" }}>
          <div style={{ fontSize:10, letterSpacing:"0.25em", textTransform:"uppercase", color:t.textMuted, fontFamily:"sans-serif", marginBottom:4 }}>History</div>
          <div style={{ fontSize:16, color:t.text, marginBottom:18 }}>Recent Exports</div>
          {RECENT_EXPORTS.map((ex, i) => (
            <div key={i} style={{ display:"flex", alignItems:"center", gap:12, padding:"13px 12px", borderRadius:10, marginBottom:4, transition:"background 0.15s", cursor:"default" }}
              onMouseEnter={e => e.currentTarget.style.background=t.rowHover}
              onMouseLeave={e => e.currentTarget.style.background="transparent"}
            >
              <div style={{ width:34, height:34, borderRadius:8, background:fmtColors[ex.fmt]+"20", border:`1px solid ${fmtColors[ex.fmt]}44`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:14, flexShrink:0 }}>
                {ex.fmt==="CSV"?"📄":ex.fmt==="Excel"?"📊":"📕"}
              </div>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:12, fontFamily:"sans-serif", color:t.text, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{ex.name}</div>
                <div style={{ fontSize:10, fontFamily:"sans-serif", color:t.textMuted }}>{ex.date} · {ex.size}</div>
              </div>
              <span style={{ fontSize:9, padding:"2px 7px", borderRadius:99, background:fmtColors[ex.fmt]+"22", color:fmtColors[ex.fmt], fontFamily:"sans-serif", fontWeight:700, flexShrink:0 }}>{ex.fmt}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
