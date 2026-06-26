// ─────────────────────────────────────────────
//  App.jsx  —  Entry point
//
//  This file manages authentication state and
//  routes between the three top-level screens:
//    "login"     → LoginForm
//    "dashboard" → Dashboard
//    "logout"    → LogoutPage
//
//  To add a new screen, just:
//    1. Create a component in /pages/
//    2. Import it here
//    3. Add a condition below
// ─────────────────────────────────────────────
import { useState, useEffect } from "react";
import { ThemeContext, getTheme } from "./theme";
import LoginForm  from "./pages/LoginForm";
import LogoutPage from "./pages/LogoutPage";
import Dashboard  from "./pages/Dashboard";
import { onAuthChange, getUserProfile } from "../firebase";

export default function App() {
  const [isDark,      setIsDark]      = useState(false);
  const [user,        setUser]        = useState(null);
  const [screen,      setScreen]      = useState("login");
  const [authChecked, setAuthChecked] = useState(false);

  const theme = getTheme(isDark);

  // Restore session on page refresh (Firebase persists auth)
  useEffect(() => {
    const unsub = onAuthChange(async (firebaseUser) => {
      if (firebaseUser) {
        const profile = await getUserProfile(firebaseUser.uid);
        if (profile) {
          setUser({ ...profile, uid: firebaseUser.uid });
          setScreen("dashboard");
        }
      } else {
        setUser(null);
        setScreen("login");
      }
      setAuthChecked(true);
    });
    return () => unsub();
  }, []);

  const handleLogin         = (u) => { setUser(u);   setScreen("dashboard"); };
  const handleLogout        = ()  => {               setScreen("logout");    };
  const handleConfirmLogout = ()  => { setUser(null); setScreen("login");    };
  const handleCancelLogout  = ()  => {               setScreen("dashboard"); };
  const toggleTheme         = ()  => setIsDark(d => !d);

  // Show spinner while Firebase checks stored auth state
  if (!authChecked) {
    return (
      <ThemeContext.Provider value={theme}>
        <div style={{ minHeight:"100vh", background:theme.bg, display:"flex", alignItems:"center", justifyContent:"center" }}>
          <div style={{ width:36, height:36, border:`3px solid ${theme.primary}44`, borderTopColor:theme.primary, borderRadius:"50%", animation:"spin 0.8s linear infinite" }} />
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </ThemeContext.Provider>
    );
  }

  return (
    <ThemeContext.Provider value={theme}>
      {screen === "login" && (
        <LoginForm
          isDark={isDark}
          onToggleTheme={toggleTheme}
          onLogin={handleLogin}
        />
      )}
      {screen === "dashboard" && (
        <Dashboard
          user={user}
          isDark={isDark}
          onToggleTheme={toggleTheme}
          onLogout={handleLogout}
        />
      )}
      {screen === "logout" && (
        <LogoutPage
          user={user}
          isDark={isDark}
          onToggleTheme={toggleTheme}
          onConfirm={handleConfirmLogout}
          onCancel={handleCancelLogout}
        />
      )}
    </ThemeContext.Provider>
  );
}
