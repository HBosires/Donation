import { createContext, useContext } from "react";

export const ThemeContext = createContext();
export const useTheme = () => useContext(ThemeContext);

export function getTheme(dark) {
  const primary = "#1E7BAA", primaryDark = "#145E82", primaryLight = "#3A9EC8", teal = "#1AA8A0";
  if (dark) return {
    dark, primary, primaryDark, primaryLight, teal,
    bg:"#060F14", bgCard:"rgba(30,123,170,0.07)", bgCardHover:"rgba(30,123,170,0.12)",
    border:"rgba(30,123,170,0.18)", borderFocus:primaryLight,
    text:"#F0F7FB", textSub:"#C0D8E8", textMuted:"#4A7A95", textFaint:"#1A3040",
    inputBg:"rgba(30,123,170,0.08)", barBg:"rgba(255,255,255,0.08)",
    rowHover:"rgba(255,255,255,0.04)", divider:"#1A3040",
    gridLine:"rgba(30,123,170,0.06)", glowA:"#1E7BAA18", glowB:"#0D3F5820",
    shadow:"rgba(0,0,0,0.5)", footerC:"#1A3040", badgeBg:"rgba(30,123,170,0.15)",
    overlay:"rgba(0,0,0,0.75)", modalBg:"#0A1E2C",
  };
  return {
    dark, primary, primaryDark, primaryLight, teal,
    bg:"#EEF5FA", bgCard:"#FFFFFF", bgCardHover:"#F0F8FF",
    border:"rgba(30,123,170,0.18)", borderFocus:primary,
    text:"#0D2233", textSub:"#2A5570", textMuted:"#4A7A95", textFaint:"#A8C8DA",
    inputBg:"#F6FBFF", barBg:"rgba(30,123,170,0.10)",
    rowHover:"rgba(30,123,170,0.04)", divider:"#D4EAF5",
    gridLine:"rgba(30,123,170,0.04)", glowA:"rgba(30,123,170,0.06)", glowB:"rgba(30,123,170,0.04)",
    shadow:"rgba(30,123,170,0.10)", footerC:"#A8C8DA", badgeBg:"#D4EAF5",
    overlay:"rgba(0,30,50,0.6)", modalBg:"#FFFFFF",
  };
}
