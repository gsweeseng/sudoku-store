# Phone app and customer sign-in: step by step

This guide takes you from "the store works on my server" to "customers can install the app from Google Play and the Apple App Store and sign in".
Read **Part 0** first. Do the parts in order.

---

## Part 0. What you have, what is tested, what is not

**What the app is.** A small phone app (built with a tool called Capacitor) that opens **your live store website** inside the app, plus native
"Continue with Google" and "Continue with Apple" buttons. Because the app shows your live website, **every change you make to the store
(products, prices, text, languages) appears in the app straight away, with no new app release.**

**What customers can do.** They can still order as a guest. If they want, they tap **Sign in** and choose:

| Way to sign in | What proves who they are |
|---|---|
| Email | a 6-digit code emailed to them (expires in 10 minutes) |
| Mobile number | a 6-digit code by SMS or WhatsApp (sent by Twilio Verify) |
| Google | their Google account (Google's own 2-step verification applies) |
| Apple (iPhone app) | their Apple ID (Apple's own two-factor applies) |

"Two-way verification" here means: nobody gets in with just a typed email address or number; they must also prove they own it with a one-time code,
or use Google/Apple, which verify them with their own 2-step checks. Codes allow 5 tries, then are burned; sending is rate-limited.

**Order notifications (new).** Signed-in customers can tap **Turn on notifications** in their account inside the app. From then on their phone gets a short message, in
their own language, when an order is **paid**, **shipped** or **cancelled** (for example "Your order has shipped: Order SDK-... is on its way to you"). Tapping it opens their orders.
Nothing is sent to guests or to anyone who has not turned it on. Android messages go through Google's Firebase service; iPhone messages go straight to Apple.

**Order tracking.** Each order shows a timeline (placed, paid, shipped, delivered) with the courier, the tracking number (with a copy button) and a **Track parcel** link, in the customer's account and, for guests, through the **Track order** button (order number plus the email or phone they used). When you ship from your admin with a tracking number, the customer's phone notification includes it. See README.md, "Order tracking".

**What you see.** In your admin page: the **Accounts** tab (every customer account: name, email, verified phone with a WhatsApp link, how they signed in,
when they joined, number of orders, money paid), a page for each account with all their orders and how many phones have notifications on (with a **Send a test notification** button), buttons to **Sign out everywhere** or **Delete account and personal
data**, a CSV download, and an "Account #" link on every order that came from a signed-in customer.

**Tested here (with pretend email, SMS, Google and Apple services, and real signed tokens):** the whole server side of sign-in (about 140 checks),
the sign-in screens (about 70 checks), the app setup script (34 checks), the privacy and account-deletion pages, and your admin screens.

**Also tested here:** the notification server (about 70 checks with pretend Firebase and Apple servers that verify our signed login tokens and message contents) and the notification switch in the app (about 30 checks).

**NOT tested here (I cannot build or run phone apps in my workspace):** the Android and iPhone builds themselves, the native Google and Apple buttons, **real notifications arriving on a real phone**,
payment pages (HitPay, PayPal, Touch 'n Go, ShopeePay) opening inside the app, and the real Google, Apple, Twilio and Resend services.
**Expect to fix a few small configuration problems the first time you run it on a real phone.** Part 7 lists the usual ones and their fixes.
Test on a real Android phone and a real iPhone before you submit anything.

**Not built:** a separate admin app (your admin is a password-protected web page; open it in the phone's browser),
and two-step verification for the admin login itself (use a long, unique admin password).

**Honest warning about Apple.** Apple's rules (guideline 4.2) say an app must offer more than a repackaged website. This app adds real accounts, order history,
profile, native Google/Apple sign-in, **push notifications for order updates** and account deletion, which helps a lot, but **I cannot promise Apple will approve it.** If Apple still rejects it for being "just a website",
tell me the exact words of the rejection; the next step is more native features (for example a native order-tracking screen or a share button).

---

## Part 1. Costs, accounts and time

| Item | Cost | Notes |
|---|---|---|
| Google Play developer account | US$25, once | Identity checks. **New personal accounts must run a closed test with at least 12 testers for 14 days in a row before production** (accounts made after 13 Nov 2023). Plan 3 to 4 weeks. |
| Apple Developer Program | US$99 per year | You need a **Mac with Xcode 26 or newer** (Apple has required the iOS 26 SDK since 28 April 2026). No Mac? Ask a friend, rent a cloud Mac, or use a cloud build service. |
| Your server and domain | already set up (DEPLOY.md) | The app needs your store on a real **https://** address. |
| Resend (sends email codes) | free tier available | You must own a domain to send from. |
| Twilio Verify (sends SMS / WhatsApp codes) | pay per code | Check Twilio's current prices for Malaysia. A free trial account can only text numbers you have verified yourself, so upgrade before launch. |
| Google Cloud (Google sign-in) | free | |
| Firebase (Android notifications) | free | Notifications themselves are free. |
| Apple sign-in | included in the Apple account | |

Typical time: 1 day to configure, 2 to 3 days of back-and-forth with Apple review, **14+ days** of Google testing.

---

## Part 2. Turn on sign-in on your server

Open your `.env` file on the server (`nano /opt/sudoku-store/.env` if you followed DEPLOY.md). Add the lines below as you finish each step,
then run `sudo systemctl restart sudoku-store` and check `journalctl -u sudoku-store -n 20 --no-pager`. You should see a line like
`Customer sign-in: email code, phone code (sms/whatsapp), Google, Apple`.

### 2.1 Your business details (needed for the privacy pages)
```
BUSINESS_NAME=Sihat Lestari Wellness
CONTACT_EMAIL=you@yourdomain.com
```
Then open `https://YOUR-DOMAIN/privacy` and `https://YOUR-DOMAIN/account-deletion` in a browser. These are **draft templates in English and Bahasa Malaysia**:
read them, correct anything that is not true for your business, and ask your own adviser to check them. **Both stores require these two web addresses.**

### 2.2 Email codes (Resend)
1. Make an account at resend.com. Open **Domains** > **Add Domain**, enter your domain, and add the DNS records it shows (at the company where you bought the domain). Wait until it says *Verified*.
2. **API Keys** > **Create API Key** (sending access). Copy it once.
3. Add to `.env`:
```
RESEND_API_KEY=re_xxxxxxxx
EMAIL_FROM=Sihat Lestari <login@yourdomain.com>
```
The address must use the domain you verified.

### 2.3 Phone codes by SMS and WhatsApp (Twilio Verify)
1. Make an account at twilio.com and **upgrade** it (trial accounts can only message numbers you verify yourself).
2. Console > **Verify** > **Services** > **Create new**. Name it after your shop. Copy the **Service SID** (starts with `VA`).
3. On the Console home page copy your **Account SID** (starts with `AC`) and **Auth Token**.
4. In the Verify service settings turn on the **WhatsApp** channel if you want it (see Twilio's Verify WhatsApp page), and check *Geo permissions* allow Malaysia.
5. Add to `.env`:
```
TWILIO_ACCOUNT_SID=ACxxxxxxxx
TWILIO_AUTH_TOKEN=xxxxxxxx
TWILIO_VERIFY_SID=VAxxxxxxxx
PHONE_CHANNELS=sms,whatsapp
```
(Use `PHONE_CHANNELS=sms` if you do not want WhatsApp.)

### 2.4 Google sign-in
1. Go to console.cloud.google.com, create a **project**.
2. Open **Google Auth Platform** (older name: *APIs & Services > OAuth consent screen*). Choose **External**. Fill in app name, support email, your **website address**, your **privacy policy address** (`https://YOUR-DOMAIN/privacy`), authorised domain, developer email.
3. **Publish the app** ("In production"). If you leave it in *Testing*, only a few test users can sign in.
4. **Clients** (older name: *Credentials*) > **Create client**:
   - **Web application.** Authorised JavaScript origin: `https://YOUR-DOMAIN` (and `https://www.YOUR-DOMAIN` if you use it). Copy the **Client ID**. This one is used for the website and is also what the apps send to your server.
   - **Android.** Package name = your `appId` (from Part 3). SHA-1 fingerprint: see Part 4.2. (Add one for your debug key and one for the Play App Signing key.)
   - **iOS.** Bundle ID = your `appId`. Copy this **Client ID** too.
5. Add to `.env`:
```
GOOGLE_CLIENT_IDS=1234-web.apps.googleusercontent.com
GOOGLE_IOS_CLIENT_ID=1234-ios.apps.googleusercontent.com
```
(`GOOGLE_CLIENT_IDS` may list several IDs separated by commas.)

### 2.5 Apple sign-in (iPhone app)
1. developer.apple.com > **Certificates, Identifiers & Profiles** > **Identifiers** > **+** > **App IDs** > App. Bundle ID = your `appId` (Part 3). Tick **Sign in with Apple**. Register.
2. Add to `.env`:
```
APPLE_CLIENT_IDS=com.yourcompany.yourstore
```
(the same bundle ID). Apple's button appears only inside the iPhone app, which is where Apple's rules need it.

### 2.6 A demo login for the store reviewers
Apple and Google reviewers cannot receive your SMS or email, so give them a fixed login that works for **one** email address only:
```
APP_REVIEW_EMAIL=review@yourdomain.com
APP_REVIEW_CODE=482915
```
(any 6 digits you choose). Real customers never get this code accepted. **Remove these two lines after your app is approved.**

### 2.7 Order notifications on phones (optional but recommended)
Do the Android half, the iPhone half, or both. The server needs a **secret file** for each; keep them in a folder that is **not** inside `public` (for example `/opt/sudoku-store/secrets/`) and never email or post them.

**Android (Firebase):**
1. console.firebase.google.com > **Add project** (you can switch Google Analytics off).
2. **Project settings** (gear) > **General** > **Your apps** > Android icon. *Android package name* = your `appId`. Register, and **download `google-services.json`** (you will put it in the app in Part 4.1).
3. **Project settings** > **Service accounts** > **Generate new private key**. A `.json` file downloads. Upload it to the server (for example `scp firebase-service-account.json you@server:/opt/sudoku-store/secrets/`) and run `chmod 600` on it.
4. Add to `.env`:
```
FCM_SERVICE_ACCOUNT_FILE=/opt/sudoku-store/secrets/firebase-service-account.json
```

**iPhone (Apple, no Firebase needed):**
1. developer.apple.com > **Certificates, Identifiers & Profiles** > **Keys** > **+**. Name it, tick **Apple Push Notifications service (APNs)**, Continue, Register, and **download the `.p8` file (Apple lets you download it only once)**. Note its **Key ID** (10 characters).
2. Your **Team ID** (10 characters) is under *Membership details* on the same site.
3. Upload the `.p8` to the server's secrets folder and `chmod 600` it.
4. Add to `.env`:
```
APNS_KEY_FILE=/opt/sudoku-store/secrets/AuthKey_ABC123DEFG.p8
APNS_KEY_ID=ABC123DEFG
APNS_TEAM_ID=TEAM123456
APNS_TOPIC=com.yourcompany.yourstore
APNS_ENV=production
```
`APNS_TOPIC` is your app's bundle ID (your `appId`). **`APNS_ENV` matters:** App Store and TestFlight builds use `production`. An app you run straight from Xcode onto your own iPhone uses Apple's *sandbox*, so set `APNS_ENV=sandbox` while testing that way, and switch back to `production` before real customers install it.

After restarting you should see `Push notifications: ON (Android via Firebase, iPhone via Apple)` in the server log.

### 2.8 Check it in a browser first
Open your store, tap **Sign in**, and try email and phone. Sign in, place a test order, and check **Admin > Accounts**. Fix everything here before touching the phone apps.

---

## Part 3. Prepare the app project (on your own computer)

1. Install **Node.js 22 or newer** from nodejs.org.
2. Open a terminal in the `mobile` folder of this project. Edit `app.config.json`:
```
{
  "appName": "Sihat Lestari Wellness",
  "appId": "com.sihatlestari.store",
  "storeUrl": "https://www.your-real-domain.com.my",
  "extraAllowedHosts": []
}
```
   - `appName`: the name under the app icon (2 to 30 characters).
   - `appId`: **your permanent ID, you cannot change it after publishing.** Lowercase letters and digits, parts separated by dots (example `com.sihatlestari.store`).
   - `storeUrl`: your store's address, `https://` and no path.
3. Run:
```
npm install
npm run configure
```
   The script refuses placeholders and mistakes and tells you what to fix.
4. Artwork: put `icon.png` (1024 x 1024, no transparency) and `splash.png` (2732 x 2732) in `mobile/resources/`, then:
```
npm run assets
```
5. Create the native projects:
```
npx cap add android
npx cap add ios        # only on a Mac
npm run sync
```
Run `npm run sync` again any time you change `app.config.json` (after `npm run configure`) or update the plugins.

---

## Part 4. Android and Google Play

### 4.1 Install tools and run on your phone
1. Install **Android Studio** (developer.android.com/studio).
2. `npm run open:android` opens the project. Wait for the first "Gradle sync" to finish (it downloads for a few minutes).
3. **Google sign-in needs one small code change** in `android/app/src/main/java/.../MainActivity.java`. Follow the plugin's own page exactly, because it changes between versions:
   capgo.app > Docs > Plugins > Social Login > Google > **Android** ("Configure Android MainActivity"). It is about 15 lines.
4. **Notifications need one file:** copy the `google-services.json` you downloaded from Firebase (Part 2.7) into the folder `android/app/` (next to `build.gradle`). Without it the Android app cannot receive notifications. Android 13 and newer will ask the customer for permission when they tap **Turn on notifications**; that is automatic.
5. Phone: Settings > About phone > tap *Build number* 7 times > Developer options > turn on **USB debugging**. Plug it in, choose it at the top of Android Studio, press the green **Run** button.
6. The store should open. Try sign-in, an order, and each payment method. Then sign in, tap **Account > Turn on notifications**, and in your admin open **Accounts**, open that account, and press **Send a test notification**. Your phone should buzz within seconds.

### 4.2 Get the SHA-1 fingerprint (for Google sign-in)
- Debug key: in a terminal, `cd android` then `./gradlew signingReport` (Windows: `gradlew signingReport`). Copy the **SHA1** under `Variant: debug`.
- Release key: after you upload to Google Play, Play Console > your app > **Setup > App signing** shows the SHA-1 of the key Google uses. Add that one to the Android OAuth client too.
Put each SHA-1 into Google Cloud > Clients > your Android client (add more clients if needed).

### 4.3 Build the release file
1. In `android/app/build.gradle` raise `versionCode` by 1 for every upload (first upload: 1). `versionName` is the number customers see (for example `1.0.0`).
2. Android Studio: **Build > Generate Signed App Bundle / APK > Android App Bundle**. Create a **new keystore**, choose a strong password, and **back up the file and passwords somewhere safe** (a password manager and a USB stick). Finish. You get an `.aab` file.

### 4.4 Google Play Console
1. play.google.com/console: pay the US$25 and finish identity verification.
2. **Create app**: name, default language, App, Free, accept the declarations.
3. **Dashboard > Set up your app**, finish every task:
   - *Privacy policy*: `https://YOUR-DOMAIN/privacy`
   - *App access*: "All or some functionality is restricted" and give the **demo login** from step 2.6 (email, code and "enter the email, tap Send code, type the code").
   - *Ads*: No.  *Content rating*: answer the questionnaire honestly (no violence etc.).  *Target audience*: 18 and over is simplest.
   - *Data safety*: use the answers in Part 6.
   - *Account deletion*: in the data safety form, state that users can delete their account in the app and give `https://YOUR-DOMAIN/account-deletion`.
   - *Store listing*: short description (80 characters), full description, icon 512 x 512, feature graphic 1024 x 500, at least 2 phone screenshots. Ready-to-edit text is in Part 6.
4. **Testing > Closed testing > Create track**. Upload the `.aab`. Add testers (email list or a Google Group) and share the opt-in link. **At least 12 testers must stay opted in for 14 days in a row**, so recruit 15 or more (friends, family, customers). Keep using the app and send feedback.
5. After 14 days: **Dashboard > Apply for production**, answer the questions about your testing, then **Production > Create release**, upload the same `.aab` (or a newer one), and submit. Google reviews it (can take several days).

Google also requires new apps and updates to target a recent Android version (API 36 from 31 August 2026). The project made by `npx cap add android` with Capacitor 8 does this; if Play rejects an upload for "target API level", update Capacitor (`npm update`) and run `npm run sync`.

---

## Part 5. iPhone and the App Store (needs a Mac)

### 5.1 Set up
1. Join the **Apple Developer Program** (developer.apple.com/programs, US$99 a year). Approval can take a day or two.
2. Install **Xcode** (latest, 26 or newer) from the Mac App Store. Open it once and accept the licence.
3. `npm run open:ios` opens the project in Xcode. Click **App** (blue icon, top left) > **Signing & Capabilities**:
   - Tick *Automatically manage signing* and choose your **Team**.
   - Check the **Bundle Identifier** equals your `appId`.
   - **+ Capability > Sign in with Apple.**
4. **Google sign-in on iPhone** needs a URL scheme: Xcode > App > **Info > URL Types > +**. *URL Schemes* = your iOS client ID written backwards (for `1234-abc.apps.googleusercontent.com` it is `com.googleusercontent.apps.1234-abc`). Plugin page: capgo.app > Docs > Plugins > Social Login > Google > **iOS**.
5. **Notifications:** **+ Capability > Push Notifications**. Then open `ios/App/App/AppDelegate.swift` and add the two short functions shown on Capacitor's page (capacitorjs.com > Docs > APIs > **Push Notifications**, section *iOS*). They pass the phone's notification token to the app. Copy them exactly from that page, because they can change between versions.
6. In **Info**, add the key `ITSAppUsesNonExemptEncryption` (Boolean) = **NO** (the app only uses standard https).
7. Plug in your iPhone, choose it at the top, press **Run**. Test sign-in (Google and Apple), an order, and each payment method. Then **Account > Turn on notifications** (allow when the iPhone asks) and use **Send a test notification** in your admin. Remember `APNS_ENV=sandbox` for apps run from Xcode (Part 2.7).

### 5.2 Upload
1. Raise the **Build** number by 1 for every upload (General tab). **Version** is what customers see.
2. Choose **Any iOS Device (arm64)** at the top, then **Product > Archive**. When the Organizer opens: **Distribute App > App Store Connect > Upload**.

### 5.3 App Store Connect
1. appstoreconnect.apple.com > **My Apps > +  New App**: name, language, bundle ID (your `appId`), SKU (any unique text).
2. **TestFlight**: after processing (about 10 to 30 minutes), install it on your own iPhone via the TestFlight app and test once more.
3. **App Store** tab, fill in: description, keywords, support URL (your website), **privacy policy URL** (`https://YOUR-DOMAIN/privacy`), screenshots (App Store Connect shows the sizes it needs), price Free, categories (Shopping), **Age Rating** questionnaire, **App Privacy** (Part 6), copyright.
4. **App Review Information**: tick *Sign-in required* is **not** needed because guests can order, but give the demo login anyway. Paste this note (edit it):
```
Signing in is optional; guests can browse and order. Demo login for review: tap Sign in > Email, enter review@yourdomain.com, tap Send code,
then type 482915 (a fixed demo code for reviewers).
The app sells physical products delivered in Malaysia. Payments are made on our payment partners' secure pages (HitPay and PayPal), which is allowed
for physical goods (guideline 3.1.3(e)). Users can delete their account in the app: Sign in > Account > Delete my account.
The app also sends push notifications about order status (paid, shipped, delivered, cancelled). To see the setting: Sign in > Account > Turn on notifications. Order tracking (timeline, courier and tracking number) is under Sign in > Account > My orders > Track order, or the Track order button at the top for guests.
```
5. Choose the build you uploaded and press **Add for Review > Submit**. Review often takes 1 to 3 days. Read any reply carefully; most rejections are about missing demo login, missing privacy policy, or "too much like a website".

---

## Part 6. Answers for the store forms and listing text

### Data you collect (Google "Data safety" and Apple "App Privacy")
| Data | Why | Linked to the person | Shared |
|---|---|---|---|
| Name | account, orders, delivery | yes | delivery courier |
| Email address | sign-in code, order contact | yes | email sender (Resend) |
| Phone number | sign-in code, delivery contact | yes | SMS/WhatsApp sender (Twilio), courier |
| Physical address | delivery | yes | courier |
| Purchase history | orders, account | yes | payment partner (HitPay / PayPal) |
| User content (chat messages) | answers questions | yes (kept 90 days) | AI provider (Anthropic) |
| User IDs (Google / Apple account ID) | sign-in | yes | Google / Apple |
| Device or other IDs (the phone's notification token, only if the customer turns notifications on) | order notifications | yes | Google Firebase (Android), Apple (iPhone) |
Not collected: location, contacts, photos, health data, browsing history, advertising IDs. Data is **encrypted in transit**, users **can request deletion** (in the app and at `/account-deletion`). You do **not** sell data and do **not** use it for advertising or tracking. (If any of these stop being true, change your answers.)
Payments: card numbers and bank logins are entered on the payment partner's page, never stored by you.

### Short description (80 characters)
`Sihat Lestari Wellness: shop SUDOKU products, order tracking and easy checkout.`

### Long description (edit freely)
```
Shop SUDOKU maize germ and collagen products in English, Bahasa Malaysia, Chinese, Tamil and more.
- Browse products with photos and clear prices
- Pay with FPX, Touch 'n Go eWallet, ShopeePay, card or PayPal
- Sign in with email, phone, Google or Apple to see your orders and save your delivery details (guests can order too)
- Track your order with a timeline, courier and tracking number
- Get a notification when your order is paid or shipped
- Free trip offer with selected products
- Chat with our assistant, or message us on WhatsApp
Delivery within Malaysia.
```

---

## Part 7. If something goes wrong

| Problem | Likely cause and fix |
|---|---|
| App opens a white or error page | `storeUrl` is wrong, or your site is not on https with a valid certificate. Open the same address in the phone's browser. Fix, then `npm run configure` and `npm run sync`. |
| Google button does nothing, or shows "DEVELOPER_ERROR" / code 10 / 12500 | The Android OAuth client's **package name or SHA-1 does not match** the build you are running. Add the SHA-1 (Part 4.2) and wait a few minutes. |
| Google works in the app but your server says "could not sign you in" | `GOOGLE_CLIENT_IDS` on the server must contain the **Web** client ID (the one you passed to the plugin). Restart the server after editing `.env`. |
| Google works in a browser but nothing happens on the website | The website address is not in the Web client's *Authorised JavaScript origins*. |
| "Access blocked: app not verified" | The Google consent screen is still in *Testing*. Publish it to *In production*. |
| Apple button missing | It only appears inside the iPhone app, and `APPLE_CLIENT_IDS` must be set on the server. |
| Apple sign-in fails on the server | `APPLE_CLIENT_IDS` must equal the app's bundle ID exactly. |
| Email code never arrives | Resend domain not *Verified*, or `EMAIL_FROM` uses another domain. Look in `journalctl -u sudoku-store` for "email provider refused". Check spam. |
| SMS/WhatsApp code never arrives | Twilio trial account, Malaysia not allowed in *Geo permissions*, or the WhatsApp channel is off. Log line: "Twilio could not send the code". |
| A payment page does not open the Touch 'n Go or ShopeePay app from inside the app | Some wallet hand-offs do not work inside an app's web view. The customer can still scan the QR code. If this is a problem tell me; the fix is to open payment pages in the phone's browser. |
| Play rejects the upload: target API level | Update Capacitor (`npm update`), `npm run sync`, rebuild. |
| Play: "production access locked" | Finish the 12 testers x 14 days closed test (personal accounts). |
| Xcode: "No signing certificate" | Choose your Team under Signing & Capabilities and let Xcode manage signing. |
| Apple rejects: minimum functionality (4.2) | The app looks like a website. Ask me to add native features (push notifications for order updates, a native order list). |
| Apple rejects: needs account deletion / demo account | Re-check the review note in Part 5.3 and that the demo login works (`APP_REVIEW_*` set and the server restarted). |
| Test notification says "sent to 0 of 1 phones" | Read the server log (`journalctl -u sudoku-store -n 30 --no-pager`) for the reason: `HTTP 403`/`InvalidProviderToken` = wrong Key ID, Team ID or `.p8`; `BadDeviceToken` = wrong `APNS_ENV` (sandbox vs production) or the token is from another app; `HTTP 403`/`SENDER_ID_MISMATCH` or `could not get a Google access token` = wrong Firebase service-account file; the phone's token is also removed automatically when Apple/Google say it is no longer valid. |
| Android: build fails with "google-services.json is missing" | Put the file in `android/app/` (Part 4.1), then run `npm run sync` again. |
| iPhone: "Turn on notifications" shows an error right away | The **Push Notifications** capability or the two `AppDelegate.swift` functions are missing (Part 5.1). |
| Notifications worked, then stopped on one phone | The customer turned them off in the phone's Settings, signed out, or reinstalled. They can turn them on again in Account. |
| Customers say "too many tries" | Codes allow 5 tries and 5 requests per address per hour. Wait and try again. |

## Part 8. After launch
- Change products, prices, text and languages in the admin: the app shows them immediately.
- A new app version is needed only when you change the app name/icon, update the plugins, or the stores raise their minimum requirements (Apple and Google both do this about once a year). Keep the keystore, passwords and `app.config.json` safe.
- Notifications go out automatically whenever you set an order to *paid*, *shipped* or *cancelled* in **Admin > Orders**, and when HitPay or PayPal confirms a payment. Only customers who signed in and turned them on get them.
- Read **Admin > Accounts** and **Admin > Orders** regularly. Delete an account on request from the account's page.
- Once approved, remove `APP_REVIEW_EMAIL` and `APP_REVIEW_CODE` from `.env`.
