/**
 * assemble.mjs
 * Runs after all three Vite builds to assemble the final
 * dist/ folder structure ready for deployment:
 *
 *   dist/
 *   ├── index.html          ← landing page
 *   ├── assets/
 *   ├── give/               ← donation form
 *   │   ├── index.html
 *   │   └── assets/
 *   └── tbof-admin-d1MSGv3foDE/   ← admin dashboard
 *       ├── index.html
 *       └── assets/
 */

import fs   from "fs";
import path from "path";

const ADMIN_SLUG = "tbof-admin-d1MSGv3foDE";
const ROOT       = process.cwd();
const OUT        = path.join(ROOT, "dist");

// ── Helpers ──────────────────────────────────
function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

function writeHtaccess(folder, base) {
  fs.writeFileSync(path.join(folder, ".htaccess"), [
    "Options -MultiViews",
    "RewriteEngine On",
    `RewriteBase ${base}`,
    "RewriteCond %{REQUEST_FILENAME} !-f",
    "RewriteCond %{REQUEST_FILENAME} !-d",
    `RewriteRule . ${base}index.html [L]`,
    `ErrorDocument 404 ${base}index.html`,
  ].join("\n") + "\n");
}

function renameIfExists(src, dest) {
  if (fs.existsSync(src)) fs.renameSync(src, dest);
}

// ── Clean dist/ ───────────────────────────────
if (fs.existsSync(OUT)) fs.rmSync(OUT, { recursive: true });
fs.mkdirSync(OUT);

// ── Landing page → dist/ ─────────────────────
copyDir(path.join(ROOT, "dist-landing"), OUT);
renameIfExists(
  path.join(OUT, "index-landing.html"),
  path.join(OUT, "index.html")
);
writeHtaccess(OUT, "/");

// ── Donation form → dist/give/ ───────────────
const giveOut = path.join(OUT, "give");
copyDir(path.join(ROOT, "dist-give"), giveOut);
renameIfExists(
  path.join(giveOut, "index-give.html"),
  path.join(giveOut, "index.html")
);
writeHtaccess(giveOut, "/give/");

// ── Admin dashboard → dist/ADMIN_SLUG/ ───────
const adminOut = path.join(OUT, ADMIN_SLUG);
copyDir(path.join(ROOT, "dist-admin"), adminOut);
renameIfExists(
  path.join(adminOut, "index-admin.html"),
  path.join(adminOut, "index.html")
);
writeHtaccess(adminOut, `/${ADMIN_SLUG}/`);

// ── Remove logo image if present ─────────────
for (const folder of [OUT, giveOut, adminOut]) {
  const logo = path.join(folder, "tbof-logo.jpg");
  if (fs.existsSync(logo)) fs.unlinkSync(logo);
}

console.log("✅ dist/ assembled:");
function list(dir, indent = "") {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === "assets") { console.log(`${indent}  assets/`); continue; }
    if (e.name === "node_modules") continue;
    console.log(`${indent}  ${e.name}${e.isDirectory() ? "/" : ""}`);
    if (e.isDirectory()) list(path.join(dir, e.name), indent + "  ");
  }
}
list(OUT);
