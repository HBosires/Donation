# TBOF Dashboard — File Structure

The dashboard has been split from one 1,661-line file into focused modules.
Open only the file you need to edit.

```
dashboard/
│
├── App.jsx                        ← Entry point. Auth state + screen router.
│                                    Edit here to add new top-level screens.
│
├── theme/
│   └── index.js                   ← All colours, shadows, spacing tokens.
│                                    Edit here to restyle the entire app.
│
├── data/
│   └── index.js                   ← Static seed data + timeAgo() helper.
│                                    Edit here to change fallback donor/cause data.
│
├── components/
│   └── index.jsx                  ← Shared UI pieces used everywhere:
│                                      TBOFMark, ThemeToggle, AnimatedNumber,
│                                      ProgressBar, UserMenu
│
├── pages/
│   ├── LoginForm.jsx              ← Sign-in screen (Firebase Auth)
│   ├── LogoutPage.jsx             ← Confirm logout + countdown redirect
│   └── Dashboard.jsx              ← Sidebar layout + page-level routing.
│                                    Edit here to add sidebar nav items.
│
└── panels/
    ├── OverviewPanel.jsx          ← Stat cards, monthly chart, campaign bars
    ├── LiveFeedPanel.jsx          ← Real-time donation feed (Firestore)
    ├── CausesPanel.jsx            ← 2×2 campaign progress cards
    ├── DonorSearchPanel.jsx       ← Debounced donor search (Firestore)
    ├── ProfilePanel.jsx           ← Edit name/phone/bio (saves to Firestore)
    ├── SettingsPanel.jsx          ← Theme, language, notifications, password
    └── ReportsPanel.jsx           ← 3-step report builder, CSV/Excel/PDF export
```

## Quick-edit guide

| I want to…                          | Open this file                    |
|-------------------------------------|-----------------------------------|
| Change a colour or font             | `theme/index.js`                  |
| Edit donor/campaign seed data       | `data/index.js`                   |
| Tweak the logo or progress bar      | `components/index.jsx`            |
| Change the login screen             | `pages/LoginForm.jsx`             |
| Change the logout screen            | `pages/LogoutPage.jsx`            |
| Add a sidebar nav item              | `pages/Dashboard.jsx`             |
| Edit the stats / chart panel        | `panels/OverviewPanel.jsx`        |
| Edit the live donation feed         | `panels/LiveFeedPanel.jsx`        |
| Edit the campaign cards             | `panels/CausesPanel.jsx`          |
| Edit donor search                   | `panels/DonorSearchPanel.jsx`     |
| Edit my profile form                | `panels/ProfilePanel.jsx`         |
| Edit settings / password change     | `panels/SettingsPanel.jsx`        |
| Edit report builder / export        | `panels/ReportsPanel.jsx`         |
| Add a completely new panel          | Create `panels/YourPanel.jsx`,    |
|                                     | then import it in `Dashboard.jsx` |

## Firebase

All Firebase imports come from `../../firebase` (i.e. `firebase.js` in the
parent folder, one level above `dashboard/`). Make sure that file has your
real `firebaseConfig` values filled in before running.

## Usage

Point your app entry at `dashboard/App.jsx` instead of the old monolithic file:

```jsx
// main.jsx  (or index.jsx)
import App from "./dashboard/App";
```
