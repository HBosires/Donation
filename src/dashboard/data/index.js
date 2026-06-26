// ─────────────────────────────────────────────
//  Static seed data (fallback while Firestore loads)
//  and shared lookup constants.
// ─────────────────────────────────────────────

export const ALL_DONORS = [
  { id:1,  name:"Eleanor Voss",     amount:250,  cause:"Education Fund",    time:"2m ago",   avatar:"EV", color:"#E8845A", method:"Card",         email:"eleanor@example.com" },
  { id:2,  name:"James Okafor",     amount:1000, cause:"Community Dev",     time:"14m ago",  avatar:"JO", color:"#5A9BE8", method:"M-Pesa",       email:"james@example.com" },
  { id:3,  name:"Priya Mehta",      amount:75,   cause:"Youth Empowerment", time:"31m ago",  avatar:"PM", color:"#7BE85A", method:"Card",         email:"priya@example.com" },
  { id:4,  name:"Thomas Blanc",     amount:500,  cause:"Education Fund",    time:"1h ago",   avatar:"TB", color:"#E85AB0", method:"Airtel Money", email:"thomas@example.com" },
  { id:5,  name:"Aisha Kamara",     amount:150,  cause:"Health & Welfare",  time:"2h ago",   avatar:"AK", color:"#E8D45A", method:"M-Pesa",       email:"aisha@example.com" },
  { id:6,  name:"Lucas Ferreira",   amount:300,  cause:"Community Dev",     time:"3h ago",   avatar:"LF", color:"#5AE8D4", method:"Card",         email:"lucas@example.com" },
  { id:7,  name:"Sophie Laurent",   amount:50,   cause:"Youth Empowerment", time:"5h ago",   avatar:"SL", color:"#C45AE8", method:"M-Pesa",       email:"sophie@example.com" },
  { id:8,  name:"Kwame Asante",     amount:800,  cause:"Education Fund",    time:"6h ago",   avatar:"KA", color:"#E87A5A", method:"M-Pesa",       email:"kwame@example.com" },
  { id:9,  name:"Fatima Al-Rashid", amount:200,  cause:"Health & Welfare",  time:"8h ago",   avatar:"FA", color:"#5AE88A", method:"Card",         email:"fatima@example.com" },
  { id:10, name:"David Mwangi",     amount:450,  cause:"Community Dev",     time:"10h ago",  avatar:"DM", color:"#8A5AE8", method:"Airtel Money", email:"david@example.com" },
  { id:11, name:"Amara Diallo",     amount:120,  cause:"Youth Empowerment", time:"12h ago",  avatar:"AD", color:"#E8BA5A", method:"M-Pesa",       email:"amara@example.com" },
  { id:12, name:"Chen Wei",         amount:600,  cause:"Education Fund",    time:"15h ago",  avatar:"CW", color:"#5AB4E8", method:"Card",         email:"chen@example.com" },
];

export const CAUSES = [
  { name:"Education Fund",    raised:42800, goal:60000, color:"#1E7BAA", icon:"🎓" },
  { name:"Community Dev",     raised:31200, goal:40000, color:"#3A9EC8", icon:"🏘️" },
  { name:"Youth Empowerment", raised:18500, goal:25000, color:"#1AA8A0", icon:"✊" },
  { name:"Health & Welfare",  raised:27900, goal:35000, color:"#2ABCB4", icon:"❤️" },
];

export const MONTH_DATA = [
  { month:"Aug", amount:8200  },
  { month:"Sep", amount:11400 },
  { month:"Oct", amount:9800  },
  { month:"Nov", amount:15600 },
  { month:"Dec", amount:21200 },
  { month:"Jan", amount:18900 },
  { month:"Feb", amount:24500 },
  { month:"Mar", amount:28100 },
];

export const METHOD_COLORS = {
  "M-Pesa":       "#4CC764",
  "Airtel Money": "#FF3B3B",
  "Card":         "#3A9EC8",
};

export const AVATAR_COLORS = [
  "#E8845A","#5A9BE8","#7BE85A","#E85AB0","#E8D45A","#5AE8D4",
  "#C45AE8","#E87A5A","#5AE88A","#8A5AE8","#E8BA5A","#5AB4E8",
];

/** Convert a JS Date to a human-readable "X ago" string. */
export function timeAgo(date) {
  const secs = Math.floor((Date.now() - date.getTime()) / 1000);
  if (secs < 60)    return `${secs}s ago`;
  if (secs < 3600)  return `${Math.floor(secs / 60)}m ago`;
  if (secs < 86400) return `${Math.floor(secs / 3600)}h ago`;
  return `${Math.floor(secs / 86400)}d ago`;
}
