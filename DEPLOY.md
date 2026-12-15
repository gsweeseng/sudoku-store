# Putting the SUDOKU® store online (Exabytes NVMe VPS, Ubuntu)

These steps work on any Ubuntu or Debian VPS, and were written for **Exabytes NVMe C1 (self-managed)**.
Copy each grey command box into the server's terminal, one box at a time, in order.

> **Honest note:** the website, the database and the backup tool were tested before packaging.
> The server commands below are standard Ubuntu steps, but I could not try them on a real Exabytes server.
> If any step shows an error, stop and send the exact error text to get help. Do not skip ahead.

Words to replace everywhere: **YOUR_DOMAIN** (for example `mystore.com.my`) and **SERVER_IP** (the number Exabytes gives you).

---

## 0. What you need
1. The zip file `SUDOKU_Store_with_Database.zip` on your computer.
2. A domain name (you can buy one at Exabytes too).
3. A VPS. When you order, choose **NVMe C1, self-managed**, and for the operating system choose **Ubuntu** (a long-term-support version).
   Do **not** choose AlmaLinux: these steps use `apt`, which is for Ubuntu and Debian.
4. Check the price for the billing period you pick in the cart. The "as low as" price is a promotion for new customers and renewals cost more.

## 1. Find your server's address and password
In your Exabytes client area (or the email they send after the server is ready) you will find the server's **IP address** and the **root password**.
Keep the Exabytes "console" page open too: it lets you log in from the browser if SSH ever fails.

## 2. Point your domain to the server
In your domain's DNS settings add two **A records**, both pointing to SERVER_IP:
- name `@` (the plain domain, `YOUR_DOMAIN`)
- name `www`

DNS can take from a few minutes to a few hours. Step 9 only works after this has taken effect.

## 3. Log in to the server
On **Windows**, open *PowerShell*. On **Mac**, open *Terminal*. Then:
```
ssh root@SERVER_IP
```
Type `yes` the first time, then the root password (nothing shows while you type; that is normal).

## 4. Update the server and turn on the firewall
```
apt update && apt upgrade -y
apt install -y ufw unzip curl
ufw allow OpenSSH
ufw allow 80
ufw allow 443
ufw --force enable
```
(Always allow `OpenSSH` **before** enabling the firewall, or you lock yourself out.)

## 5. Install Node.js
```
curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
apt install -y nodejs
node -v
```
The last command must show **v22.13 or higher** (for example `v22.15.0`). If it shows something older, stop here.

## 6. Upload and set up the store
**On your own computer** (not the server), in the folder that holds the zip, run:
```
scp SUDOKU_Store_with_Database.zip root@SERVER_IP:/root/
```
Back **on the server**:
```
useradd --system --user-group --home-dir /opt/sudoku-store --shell /usr/sbin/nologin sudoku
mkdir -p /opt/sudoku-store
unzip -q /root/SUDOKU_Store_with_Database.zip -d /root/
cp -r /root/sudoku-store/. /opt/sudoku-store/
mkdir -p /opt/sudoku-store/data /opt/sudoku-store/backups
cp /opt/sudoku-store/deploy/env.production.example /opt/sudoku-store/.env
nano /opt/sudoku-store/.env
```
In the editor, change `ADMIN_PASSWORD=` to a **long, unique password**.
For online payments (Touch 'n Go, FPX, cards) also fill `HITPAY_API_KEY`, `HITPAY_SALT`, `HITPAY_ENV=production` and `PUBLIC_URL=https://YOUR_DOMAIN`, then register the webhook address in HitPay (README.md, "Online payments").
For customer sign-in and the phone app see APP.md (Part 2), which lists the extra `.env` lines.
For PayPal also fill `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET` and `PAYPAL_ENV=live` (README.md, "PayPal"); it uses the same `PUBLIC_URL`.
To turn on the AI chat assistant, also paste your key after `ANTHROPIC_API_KEY=` (see README.md, "Live chat and AI assistant"). You can leave it empty and add it later. Save with **Ctrl+O**, **Enter**, then exit with **Ctrl+X**. Then:
```
chown -R sudoku:sudoku /opt/sudoku-store
chmod 600 /opt/sudoku-store/.env
```

## 7. Start the store and keep it running
```
cp /opt/sudoku-store/deploy/sudoku-store.service /etc/systemd/system/
systemctl daemon-reload
systemctl enable --now sudoku-store
systemctl status sudoku-store --no-pager
curl -s http://127.0.0.1:3000 | head -c 200
```
You should see `active (running)` and the start of the web page. From now on the store starts by itself after a reboot and restarts if it crashes.

## 8. Install Caddy (it gives you HTTPS automatically)
```
apt install -y debian-keyring debian-archive-keyring apt-transport-https
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | tee /etc/apt/sources.list.d/caddy-stable.list
chmod o+r /usr/share/keyrings/caddy-stable-archive-keyring.gpg /etc/apt/sources.list.d/caddy-stable.list
apt update
apt install -y caddy
```

## 9. Connect your domain
```
cp /opt/sudoku-store/deploy/Caddyfile /etc/caddy/Caddyfile
nano /etc/caddy/Caddyfile
```
Replace both `example.com` words with **YOUR_DOMAIN** (keep the `www.` on the first line). Save and exit as before, then:
```
systemctl reload caddy
```
Wait a minute, then open **https://YOUR_DOMAIN** in your browser. You should see the store with a padlock.
The admin page is **https://YOUR_DOMAIN/admin** (user `admin`, and the password from step 6).

## 10. Turn on daily backups
```
cp /opt/sudoku-store/deploy/cron-backup /etc/cron.d/sudoku-backup
sudo -u sudoku bash -c 'cd /opt/sudoku-store && node --disable-warning=ExperimentalWarning deploy/backup.js'
ls -la /opt/sudoku-store/backups
```
You should see a file like `sudoku-2026-12-04-0330.tar.gz` and `latest.tar.gz`. A backup now runs every day at 03:30 and the newest 14 are kept.
It is safe to run while customers are ordering.

**Important: keep a copy somewhere other than this server.** A backup stored on the same server is lost if the server is lost.
At least once a week, on **your own computer**, run:
```
scp root@SERVER_IP:/opt/sudoku-store/backups/latest.tar.gz .
```
(Exabytes also makes a weekly backup of the whole VPS, but a daily one of your own orders is much safer.)

---

## Everyday tasks

**See what the store is doing / why something failed**
```
systemctl status sudoku-store --no-pager
journalctl -u sudoku-store -n 50 --no-pager
journalctl -u caddy -n 50 --no-pager
```

**Change the admin password or other settings:** edit `/opt/sudoku-store/.env`, then `systemctl restart sudoku-store`.

**Update the website with a new zip**
```
# on your computer:  scp SUDOKU_Store_with_Database.zip root@SERVER_IP:/root/
sudo -u sudoku bash -c 'cd /opt/sudoku-store && node --disable-warning=ExperimentalWarning deploy/backup.js'
systemctl stop sudoku-store
rm -rf /root/sudoku-store && unzip -q /root/SUDOKU_Store_with_Database.zip -d /root/
rm -rf /opt/sudoku-store/public && cp -r /root/sudoku-store/public /opt/sudoku-store/public
cp /root/sudoku-store/server.js /opt/sudoku-store/server.js
cp -r /root/sudoku-store/deploy/. /opt/sudoku-store/deploy/
chown -R sudoku:sudoku /opt/sudoku-store
systemctl start sudoku-store
```
This never touches `.env` or the `data` folder, so your orders, customers, products and uploaded pictures stay.
Remember: products you changed in the admin page live in the database, so an updated zip does not overwrite them.

**Restore from a backup** (only if something went wrong)
```
systemctl stop sudoku-store
rm -rf /tmp/restore && mkdir /tmp/restore
tar -xzf /opt/sudoku-store/backups/latest.tar.gz -C /tmp/restore
mv /opt/sudoku-store/data /opt/sudoku-store/data.old-$(date +%F)
mkdir /opt/sudoku-store/data
cp /tmp/restore/store.db /opt/sudoku-store/data/
cp -r /tmp/restore/uploads /opt/sudoku-store/data/ 2>/dev/null || true
chown -R sudoku:sudoku /opt/sudoku-store/data
systemctl start sudoku-store
```
To restore a backup you downloaded to your computer, `scp` it to the server first, and use its path instead of `latest.tar.gz`.

## If something does not work

| Problem | What to check |
|---|---|
| The site does not open at all | DNS from step 2 has not spread yet; or ports 80 and 443 are closed. Run `ufw status`, and also check for a firewall in your Exabytes client area. |
| Browser shows a certificate / "not secure" error | Caddy can only get the certificate after DNS points to the server and ports 80/443 are open. Look at `journalctl -u caddy -n 50 --no-pager`, fix the cause, then `systemctl reload caddy`. |
| `systemctl status sudoku-store` shows `failed` | Run `journalctl -u sudoku-store -n 50 --no-pager`. Common causes: Node older than 22.13 (`node -v`), a typo in `.env`, or wrong ownership (repeat the `chown` in step 6). |
| Admin login refused | The password is the one in `/opt/sudoku-store/.env`. After editing it you must run `systemctl restart sudoku-store`. After 10 wrong tries the sign-in is blocked for 15 minutes. |
| The PayPal option is missing at checkout | The startup log must say "PayPal: ON". It says OFF unless `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET` and an https `PUBLIC_URL` are all set. A wrong client id or secret logs "check PAYPAL_CLIENT_ID". |
| A PayPal order shows a "PENDING" warning | PayPal is holding the payment because your account does not accept that currency automatically. Accept it in PayPal, set your Payment receiving preferences to convert and accept, then mark the order paid in the admin. |
| Customers pay but the order stays "pending" | The webhook is not reaching the store. In HitPay check the webhook address is exactly `https://YOUR_DOMAIN/api/pay/hitpay`, the event is subscribed, and `HITPAY_SALT` in `.env` is the Salt from the same HitPay account. Look at `journalctl -u sudoku-store -n 50 --no-pager` for "webhook rejected: bad signature". |
| Checkout never goes to HitPay | Check the startup log says "Online payments: ON". It says OFF unless `HITPAY_API_KEY`, `HITPAY_SALT` and an https `PUBLIC_URL` are all set. A wrong key logs "check HITPAY_API_KEY". |
| The chat window says the assistant is not available | `ANTHROPIC_API_KEY` is empty or wrong in `/opt/sudoku-store/.env`. Fix it, run `systemctl restart sudoku-store`, and check `journalctl -u sudoku-store -n 50 --no-pager` (a wrong key logs "check ANTHROPIC_API_KEY"). Also check the server can reach the internet (`curl -sI https://api.anthropic.com`). |
| Orders from different customers seem to share one limit | `TRUST_PROXY=1` must be set in `.env` (it is in the example file), then restart. |

## Security checklist
- Use a long, unique `ADMIN_PASSWORD`, and never share the `.env` file.
- `HOST=127.0.0.1` (already in the example) means the store is only reachable through Caddy and HTTPS.
- Every month run `apt update && apt upgrade -y`, and reboot the server when it asks for it.
- Optional but wise: log in with an SSH key instead of the root password. Ask for help setting this up.
- Customers' details are personal data: keep the privacy notice page linked in your website footer (see README.md).
