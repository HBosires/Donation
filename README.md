# Donation Platform

A full-featured donation management system with a public-facing donation form and a private admin dashboard.

## Structure

```
src/
├── firebase.js              ← Firebase config & service layer
├── donation-form/           ← Donor-facing form (3-step, multi-currency)
│   ├── DonationForm.jsx
│   ├── AuthModal.jsx        ← Login / signup / reset password
│   ├── UserDashboard.jsx    ← Donor portal (history + reminders)
│   ├── components/
│   ├── data/
│   ├── steps/
│   └── theme/
└── dashboard/               ← Admin dashboard (login protected)
    ├── App.jsx
    ├── components/
    ├── data/
    ├── pages/
    ├── panels/
    └── theme/
```

## URLs

| Page             | Path                              |
|------------------|-----------------------------------|
| Landing page     | `/`                               |
| Donation form    | `/give/`                          |
| Admin dashboard  | `/tbof-admin-d1MSGv3foDE/`        |

> ⚠️ Keep the admin URL private. Anyone with the URL can reach the login page.

## Local Development

```bash
npm install
npm run dev         # starts dev server at http://localhost:5173
```

## Building

```bash
npm run build:all   # builds all three apps into dist/
```

Or build individually:

```bash
npm run build:landing
npm run build:give
npm run build:admin
```

## Deployment

### Option 1 — Netlify (recommended)

1. Push this repo to GitHub
2. Go to [netlify.com](https://netlify.com) → **Add new site** → **Import from Git**
3. Select your repository
4. Netlify auto-detects `netlify.toml` — no manual config needed
5. Click **Deploy**

Every push to `main` deploys automatically.

### Option 2 — GitHub Pages

1. Push this repo to GitHub
2. Go to **Settings → Pages → Source** → select **GitHub Actions**
3. The workflow in `.github/workflows/deploy.yml` runs automatically on every push to `main`
4. Your site will be live at `https://yourusername.github.io/your-repo-name/`

### Option 3 — cPanel / DirectAdmin

Run `npm run build:all` locally, then upload the contents of `dist/` to `public_html/`.

## Firebase Setup

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Create a project → Add a Web App → copy the config
3. Paste your config into `src/firebase.js`
4. Enable **Authentication → Email/Password**
5. Enable **Firestore Database**

## Tech Stack

- React 19 + Vite
- Firebase (Auth + Firestore)
- React Router v7
- No UI library — all styles are inline with theme tokens
