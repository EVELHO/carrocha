// After `expo export`: put the real site address into the share tags of dist/index.html.
// Uses EXPO_PUBLIC_SITE_URL if set, otherwise Vercel's production domain.
const fs = require('fs');
const path = require('path');
const site = (process.env.EXPO_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '')).replace(/\/$/, '');
const file = path.join(__dirname, '..', 'dist', 'index.html');
const html = fs.readFileSync(file, 'utf8').replace(/__SITE_URL__/g, site);
fs.writeFileSync(file, html);
console.log(`Share tags point to ${site || '(relative paths: set EXPO_PUBLIC_SITE_URL)'}`);
