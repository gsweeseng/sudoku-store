'use strict';
/* SUDOKU store backup: makes one .tar.gz with a consistent copy of the database and the uploaded pictures.
   Safe to run while the website is running. Run it as the same user as the website (see DEPLOY.md).
   Settings (optional, in .env or the environment): DATA_DIR, BACKUP_DIR, BACKUP_KEEP (how many to keep, default 14). */
const fs = require('node:fs'), path = require('node:path'), { execFileSync } = require('node:child_process');
let DatabaseSync;
try { ({ DatabaseSync } = require('node:sqlite')); } catch (e) { console.error('Needs Node.js 22.13 or newer.'); process.exit(1); }
const root = path.join(__dirname, '..');
try {
  for (const line of fs.readFileSync(path.join(root, '.env'), 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
  }
} catch (e) { /* no .env */ }
const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(root, 'data'));
const BACKUP_DIR = path.resolve(process.env.BACKUP_DIR || path.join(root, 'backups'));
const KEEP = Math.max(1, Number.parseInt(process.env.BACKUP_KEEP, 10) || 14);
const dbFile = path.join(DATA_DIR, 'store.db');
if (!fs.existsSync(dbFile)) { console.error('Database not found: ' + dbFile); process.exit(1); }

fs.mkdirSync(BACKUP_DIR, { recursive: true, mode: 0o700 });
const stamp = new Date().toISOString().slice(0, 16).replace('T', '-').replace(':', '');   // 2026-12-04-0330 (UTC)
const tmp = path.join(BACKUP_DIR, '.tmp-' + stamp + '-' + process.pid);
const out = path.join(BACKUP_DIR, `sudoku-${stamp}.tar.gz`);
fs.mkdirSync(tmp, { recursive: true, mode: 0o700 });
try {
  const db = new DatabaseSync(dbFile);
  db.exec('PRAGMA busy_timeout=10000');
  db.exec(`VACUUM INTO '${path.join(tmp, 'store.db').replace(/'/g, "''")}'`);   // consistent snapshot, even while orders are coming in
  db.close();
  const parts = ['-czf', out, '-C', tmp, 'store.db'];
  if (fs.existsSync(path.join(DATA_DIR, 'uploads'))) parts.push('-C', DATA_DIR, 'uploads');
  execFileSync('tar', parts);
  fs.chmodSync(out, 0o600);
  fs.copyFileSync(out, path.join(BACKUP_DIR, 'latest.tar.gz'));          // fixed name, handy for downloading
  fs.chmodSync(path.join(BACKUP_DIR, 'latest.tar.gz'), 0o600);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
const old = fs.readdirSync(BACKUP_DIR).filter(f => /^sudoku-\d{4}-\d{2}-\d{2}-\d{4}\.tar\.gz$/.test(f)).sort();
for (const f of old.slice(0, Math.max(0, old.length - KEEP))) fs.unlinkSync(path.join(BACKUP_DIR, f));
console.log(`${new Date().toISOString()} backup ok: ${out} (${(fs.statSync(out).size / 1024).toFixed(0)} KB), keeping the newest ${Math.min(KEEP, old.length)}`);
