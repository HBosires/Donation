// ─────────────────────────────────────────────
//  All static data and pure helper functions
//  for the donation form.
// ─────────────────────────────────────────────

export const CURRENCIES = [
  { code:"USD", symbol:"$",   name:"US Dollar",          flag:"🇺🇸", countries:["US"] },
  { code:"EUR", symbol:"€",   name:"Euro",               flag:"🇪🇺", countries:["DE","FR","IT","ES","PT","NL","BE","AT","IE","FI","GR","LU","SK","SI","EE","LV","LT","MT","CY"] },
  { code:"GBP", symbol:"£",   name:"British Pound",      flag:"🇬🇧", countries:["GB"] },
  { code:"KES", symbol:"KSh", name:"Kenyan Shilling",    flag:"🇰🇪", countries:["KE"] },
  { code:"NGN", symbol:"₦",   name:"Nigerian Naira",     flag:"🇳🇬", countries:["NG"] },
  { code:"GHS", symbol:"₵",   name:"Ghanaian Cedi",      flag:"🇬🇭", countries:["GH"] },
  { code:"ZAR", symbol:"R",   name:"South African Rand", flag:"🇿🇦", countries:["ZA"] },
  { code:"INR", symbol:"₹",   name:"Indian Rupee",       flag:"🇮🇳", countries:["IN"] },
  { code:"CAD", symbol:"CA$", name:"Canadian Dollar",    flag:"🇨🇦", countries:["CA"] },
  { code:"AUD", symbol:"A$",  name:"Australian Dollar",  flag:"🇦🇺", countries:["AU"] },
  { code:"JPY", symbol:"¥",   name:"Japanese Yen",       flag:"🇯🇵", countries:["JP"] },
  { code:"CNY", symbol:"¥",   name:"Chinese Yuan",       flag:"🇨🇳", countries:["CN"] },
  { code:"BRL", symbol:"R$",  name:"Brazilian Real",     flag:"🇧🇷", countries:["BR"] },
  { code:"MXN", symbol:"MX$", name:"Mexican Peso",       flag:"🇲🇽", countries:["MX"] },
  { code:"AED", symbol:"د.إ", name:"UAE Dirham",         flag:"🇦🇪", countries:["AE"] },
  { code:"SGD", symbol:"S$",  name:"Singapore Dollar",   flag:"🇸🇬", countries:["SG"] },
  { code:"CHF", symbol:"Fr",  name:"Swiss Franc",        flag:"🇨🇭", countries:["CH"] },
  { code:"SEK", symbol:"kr",  name:"Swedish Krona",      flag:"🇸🇪", countries:["SE"] },
  { code:"NOK", symbol:"kr",  name:"Norwegian Krone",    flag:"🇳🇴", countries:["NO"] },
  { code:"DKK", symbol:"kr",  name:"Danish Krone",       flag:"🇩🇰", countries:["DK"] },
];

/** Suggested preset amounts keyed by currency code. */
export const PRESET_MAP = {
  USD:[25,50,100,250,500,1000],   EUR:[25,50,100,250,500,1000],   GBP:[20,40,80,200,400,800],
  KES:[3000,6500,13000,32000,65000,130000], NGN:[10000,25000,50000,125000,250000,500000],
  GHS:[150,300,600,1500,3000,6000], ZAR:[450,900,1800,4500,9000,18000],
  INR:[2000,4000,8000,20000,40000,80000], CAD:[35,70,135,340,680,1350],
  AUD:[40,80,150,380,760,1520],   JPY:[3500,7000,14000,35000,70000,140000],
  CNY:[180,360,720,1800,3600,7200], BRL:[130,260,520,1300,2600,5200],
  MXN:[430,850,1700,4300,8500,17000], AED:[90,180,370,920,1840,3680],
  SGD:[35,70,135,340,680,1350],   CHF:[22,45,90,225,450,900],
  SEK:[270,540,1080,2700,5400,10800], NOK:[270,540,1080,2700,5400,10800],
  DKK:[175,350,700,1750,3500,7000],
};

export const CAUSES = [
  { id:"education", name:"Education Fund",    icon:"🎓", desc:"Scholarships & learning programs" },
  { id:"community", name:"Community Dev",     icon:"🏘️", desc:"Building stronger communities" },
  { id:"youth",     name:"Youth Empowerment", icon:"✊", desc:"Skills & mentorship for youth" },
  { id:"health",    name:"Health & Welfare",  icon:"❤️", desc:"Care for vulnerable families" },
];

export const FREQUENCIES = ["One-time", "Monthly", "Annually"];

/** Return the best-matching currency for a given ISO 3166-1 alpha-2 country code. */
export function getCurrencyByCountry(code) {
  return CURRENCIES.find(c => c.countries.includes(code)) || CURRENCIES[0];
}

/**
 * Format a numeric amount with the given currency's symbol.
 * Currencies that don't use decimal places (JPY, KES, etc.) are rounded.
 */
export function formatAmount(amount, currency) {
  if (!amount) return `${currency.symbol}0`;
  const num = parseFloat(amount);
  if (isNaN(num)) return `${currency.symbol}0`;
  const noDecimals = ["JPY", "KES", "NGN", "GHS", "INR"];
  const fmt = noDecimals.includes(currency.code)
    ? Math.round(num).toLocaleString()
    : num.toLocaleString(undefined, { minimumFractionDigits:0, maximumFractionDigits:0 });
  return `${currency.symbol}${fmt}`;
}
