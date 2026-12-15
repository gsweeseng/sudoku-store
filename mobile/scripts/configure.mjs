// Reads app.config.json, checks it, and writes capacitor.config.json and www/index.html.
// Run:  npm run configure     (or:  node scripts/configure.mjs [path-to-config.json])
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const cfgPath = resolve(process.argv[2] || resolve(root, 'app.config.json'));
const outDir = process.env.CONFIGURE_OUT ? resolve(process.env.CONFIGURE_OUT) : root;
const fail = msg => { console.error('\nSTOP: ' + msg + '\n'); process.exit(1); };

let cfg;
try { cfg = JSON.parse(readFileSync(cfgPath, 'utf8')); } catch (e) { fail(`Cannot read ${cfgPath}. Is it valid JSON?`); }

const appName = String(cfg.appName || '').trim();
if (appName.length < 2 || appName.length > 30) fail('appName must be 2 to 30 characters (store listings cut longer names).');
if (/[<>"'&\\]/.test(appName)) fail('appName must not contain < > " \' & or backslash characters.');

const appId = String(cfg.appId || '').trim();
if (!/^[a-z][a-z0-9]*(\.[a-z][a-z0-9]*){2,}$/.test(appId)) fail('appId must look like com.yourcompany.storename: lowercase letters and digits only, at least 3 parts separated by dots, each part starting with a letter. Example: com.sihatlestari.store');
if (/^com\.yourcompany\./.test(appId) || appId === 'com.example.app') fail('Please change appId from the example to your own (it cannot be changed after you publish).');

let url;
try { url = new URL(String(cfg.storeUrl || '').trim()); } catch (e) { fail('storeUrl must be your website address, for example https://www.mystore.com.my'); }
if (url.protocol !== 'https:') fail('storeUrl must start with https:// (both stores require a secure connection).');
if ((url.pathname !== '/' && url.pathname !== '') || url.search || url.hash || url.username || url.password) fail('storeUrl must be just the website address with no path, for example https://www.mystore.com.my');
if (/YOUR-DOMAIN|example\.(com|org|net)$|localhost$/i.test(url.hostname) || !url.hostname.includes('.')) fail('Please put your real website address in storeUrl.');
const storeUrl = url.origin;

const extra = Array.isArray(cfg.extraAllowedHosts) ? cfg.extraAllowedHosts : [];
for (const h of extra) if (typeof h !== 'string' || !/^(\*\.)?[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/i.test(h)) fail(`extraAllowedHosts entry "${h}" is not a valid host name (example: pay.mybank.com or *.mybank.com).`);

// Pages the app may open inside itself. Everything else (WhatsApp, Booking.com, other sites) opens in the phone's own browser or app.
const allowNavigation = [...new Set([url.hostname, 'hit-pay.com', '*.hit-pay.com', 'paypal.com', '*.paypal.com', 'paypalobjects.com', '*.paypalobjects.com', ...extra])];

const capacitor = {
  appId, appName, webDir: 'www',
  server: { url: storeUrl, cleartext: false, allowNavigation },
  ios: { contentInset: 'always' },
  android: { allowMixedContent: false },
  plugins: {
    SocialLogin: { providers: { google: true, apple: true, facebook: false, twitter: false } },
    PushNotifications: { presentationOptions: ['badge', 'sound', 'alert'] }   // show order alerts even while the app is open
  }
};
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const offline = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>${esc(appName)}</title>
<style>html,body{height:100%;margin:0}body{display:flex;align-items:center;justify-content:center;text-align:center;font:17px/1.5 system-ui,sans-serif;background:#0f3a24;color:#fff;padding:24px}a,button{display:inline-block;margin-top:18px;padding:12px 22px;border-radius:12px;border:0;background:#f2c14e;color:#2a1f00;font:inherit;font-weight:700;text-decoration:none}</style></head>
<body><div><h1 style="font-size:24px;margin:0 0 8px">${esc(appName)}</h1><p>Connecting to the store…<br>If this stays on screen, check your internet connection.</p><a href="${esc(storeUrl)}">Try again</a></div></body></html>
`;
mkdirSync(resolve(outDir, 'www'), { recursive: true });
writeFileSync(resolve(outDir, 'capacitor.config.json'), JSON.stringify(capacitor, null, 2) + '\n');
writeFileSync(resolve(outDir, 'www', 'index.html'), offline);
console.log(`OK. Wrote capacitor.config.json and www/index.html\n  App name : ${appName}\n  App ID   : ${appId}\n  Store URL: ${storeUrl}\n  Opens inside the app: ${allowNavigation.join(', ')}\n\nNext: npx cap add android   and/or   npx cap add ios   (first time only), then: npm run sync\nSee APP.md for every step.`);
