import { createContext, useContext } from "react";

export const ThemeContext = createContext();
export const useTheme = () => useContext(ThemeContext);

export function getTheme(dark) {
  const primary      = "#1E7BAA";
  const primaryDark  = "#145E82";
  const primaryLight = "#3A9EC8";
  const teal         = "#1AA8A0";

  if (dark) return {
    dark,
    primary, primaryDark, primaryLight, teal,
    bg:            "#060F14",
    bgPage:        "#060F14",
    bgCard:        "rgba(30,123,170,0.06)",
    bgCardHover:   "rgba(30,123,170,0.10)",
    border:        "rgba(30,123,170,0.18)",
    borderFocus:   primaryLight,
    text:          "#F0F7FB",
    textMuted:     "#4A7A95",
    textFaint:     "#1A3040",
    inputBg:       "rgba(30,123,170,0.05)",
    dropdownBg:    "#0A1E2C",
    dropdownBorder:"rgba(30,123,170,0.18)",
    summaryBg:     "rgba(30,123,170,0.06)",
    divider:       "#1A3040",
    gridLine:      "rgba(30,123,170,0.06)",
    glowA:         "rgba(30,123,170,0.10)",
    glowB:         "rgba(13,63,88,0.20)",
    toggleOff:     "rgba(255,255,255,0.10)",
    scrollThumb:   "#1A3040",
    placeholderC:  "#1A3040",
    footerC:       "#1A3040",
    shadow:        "rgba(0,0,0,0.5)",
  };

  return {
    dark,
    primary, primaryDark, primaryLight, teal,
    bg:            "#EEF5FA",
    bgPage:        "#EEF5FA",
    bgCard:        "#FFFFFF",
    bgCardHover:   "#F0F8FF",
    border:        "rgba(30,123,170,0.20)",
    borderFocus:   primary,
    text:          "#0D2233",
    textMuted:     "#4A7A95",
    textFaint:     "#A8C8DA",
    inputBg:       "#F6FBFF",
    dropdownBg:    "#FFFFFF",
    dropdownBorder:"rgba(30,123,170,0.20)",
    summaryBg:     "#F0F8FF",
    divider:       "#D4EAF5",
    gridLine:      "rgba(30,123,170,0.04)",
    glowA:         "rgba(30,123,170,0.06)",
    glowB:         "rgba(30,123,170,0.04)",
    toggleOff:     "rgba(0,0,0,0.12)",
    scrollThumb:   "#A8C8DA",
    placeholderC:  "#A8C8DA",
    footerC:       "#A8C8DA",
    shadow:        "rgba(30,123,170,0.12)",
  };
}
