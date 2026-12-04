// Lists what is still missing before going live. Run: npm run check-live
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'src/constants/business.ts'), 'utf8');
const field = (k) => (src.match(new RegExp(`${k}: '([^']*)'`)) || [])[1] || '';
const env = { ...process.env };
try {
  for (const line of fs.readFileSync(path.join(root, '.env'), 'utf8').split('\n')) {
    const m = line.match(/^([A-Z_]+)=(.*)$/);
    if (m && !env[m[1]]) env[m[1]] = m[2];
  }
} catch {}

const todo = [];
for (const k of ['empresa', 'nif', 'morada', 'email']) if (!field(k)) todo.push(`src/constants/business.ts: fill in "${k}"`);
if (!field('intermediarioCredito')) todo.push('src/constants/business.ts: no credit intermediary number, so the loan request button stays hidden (the simulator still shows)');
for (const k of ['EXPO_PUBLIC_SUPABASE_URL', 'EXPO_PUBLIC_SUPABASE_ANON_KEY'])
  if (!env[k] || /YOUR-PROJECT|your-anon-key/.test(env[k])) todo.push(`environment variable ${k} is not set`);

// Hard stop: a secret key in EXPO_PUBLIC_* would be published inside the website's code.
const k = (env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '').trim().replace(/^['"]|['"]$/g, '');
let role = '';
try { role = JSON.parse(Buffer.from(k.split('.')[1], 'base64url').toString()).role; } catch {}
if (k.startsWith('sb_secret_') || role === 'service_role') {
  console.error('STOP: EXPO_PUBLIC_SUPABASE_ANON_KEY holds a SECRET key. Use the publishable (sb_publishable_...) or anon public key. Build cancelled so the secret is not published.');
  process.exit(1);
}

if (!todo.length) console.log('Ready to go live.');
else {
  console.log('Before going live:\n' + todo.map((t) => '  - ' + t).join('\n'));
  if (process.argv.includes('--strict')) process.exit(1);
}
