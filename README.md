# SUDOKU® Wellness Store: website + customer database

The website now saves every order, customer and free-sample/demo request into a database file
(`data/store.db`, SQLite). You view and export it on a password-protected admin page.

## What you need
- Node.js **22.13 or newer** (https://nodejs.org). Nothing else to install: no npm packages.

## Run it
1. Copy `.env.example` to `.env` and set `ADMIN_PASSWORD` to a long, unique password.
2. In this folder run: `npm start`  (or `node server.js`)
3. Website: http://localhost:3000   Admin: http://localhost:3000/admin (user `admin`)

## What gets saved
| Where on the site | Saved to | What |
|---|---|---|
| Checkout ("Pay" button) | `customers`, `orders`, `order_items` | name, email, phone, address, items, totals, payment preference, notes, WhatsApp follow-up choice, consent time |
| Free sample / demo form | `sample_requests` | name, phone, city, state, request type, preferred time, consent time |

- Prices are **recalculated on the server** from the product catalog in the database, so a customer cannot change a price.
  Shipping fees and the free-shipping amount are still set in `public/index.html` (search for `freeShipFrom`); restart the server after changing them.
- A returning customer (same email) updates their record instead of creating a duplicate.
- Orders start as **pending**. Payment is not connected yet: the customer sees "Order received", and you contact them on
  WhatsApp/email to send a payment link, then set the order to **paid** on the admin page.

## Admin page (`/admin`)
Orders, customers, sample requests and **Products**, with search, status changes (pending / paid / shipped / cancelled),
one-click WhatsApp links, **CSV download** (opens in Excel) and **Erase data** for a customer
(removes their personal details, keeps the sale as an anonymous record).

## Bulk discount (Admin, "Discounts" tab)
When a customer buys **X or more items**, they get **Y% off the total price of the items** and/or a **free gift**. It starts switched on with **10 items = 10% off**. In Admin, open the **Discounts** tab to change the number of items, the percent, turn it off, or choose "A free gift" or "Percent off and a free gift" (type the gift wording in the languages you use; English is saved on the order so you know what to pack).
- The website shows a banner above the product list and a note in each product window ("Buy 10 or more and get 10% off the total price"). The cart shows "Add N more to get ..." until the customer qualifies, then a Discount row and the new total.
- All products added together count. Yuanqi Therapy bookings are not counted and are not discounted. Delivery and the therapy travel charge are not discounted; free delivery (RM300) is worked out after the discount.
- The server works out the discount again when the order is saved, so it cannot be changed from the browser. The discount (and the gift) shows on the order in Admin, on the customer's order tracking and in their order history, and the payment amount (FPX, card, PayPal) is the discounted total.

## Auto slide in the product catalog (Admin, Products)
In Admin, open **Products**. At the top there is a tick box **Auto slide product pictures on the website**. Tick it and click **Save** to make the pictures and the video on every product card change by themselves every 4 seconds. Untick it and Save to stop that. The customer cannot switch it on the website itself, but they can still use the arrows and the play/stop button on the pictures. The setting applies to the whole shop and shows straight away. In the product popup the slideshow also plays the video by itself and moves on to the next picture when the video ends. On the product cards in the list the video also plays by itself, without sound, and the card moves on when it ends. In the product popup the video starts with sound when the browser allows it (it usually does after the customer has tapped a product); if the browser does not allow sound, it plays without sound and the customer can switch the sound on with the video controls.

## The Yuanqi therapy video
`public/images/yuanqi-massage-2.mp4` (10 seconds) is the last item in the Yuanqi therapy picture gallery. It has the original sound and a small **"AI illustration"** label on the picture, because the video was made with AI and is only an example of the service, not a real client. Please keep that label. The video was cropped at the top and bottom to take the AI maker's corner marks out of the frame. It also shows three short captions in the customer's language ("At-home Yuanqi therapy", "Relaxation for neck, shoulders and back", "Wellness and relaxation service, not medical"). To change the order of the video, use **Display priority** in Admin, Products, Edit.

## Managing products and pictures (Products tab)
- **Edit** a product to change its prices, pack sizes, category, names, descriptions and "how to use" lines in all 11 languages
  (an empty language falls back to English), tick or untick **Show on website**, and set the Halal / Vegan tags.
- **Pictures:** choose files under "Add pictures or a video" (pictures: PNG, JPG, WebP or GIF up to 6 MB each; **video: MP4 or WebM up to 40 MB**). The first picture is the main one, and you can put the video anywhere with **Display priority** (it shows a play button on the small thumbnail). Use a short, compressed MP4 (H.264, under about 30 seconds) so it plays quickly on phones;
  use **Make main** to change it. Photos are not resized, so shrink very large photos first (about 1600 px wide is plenty).
- **Add product** creates a hidden product; fill it in, then tick "Show on website".
- **Owner link (only you see it):** each product has an *Owner link* panel for a shortcut that appears in **Admin > Orders** next to orders containing that product.
  The trip starts with `https://admin.booking.com/` so you can open your Booking.com admin page to book a customer's stay. Paste your own property's address there
  (open your property in the Booking.com admin and copy the address from the browser) and it will take you straight to it. It is never shown on the website or to the chat assistant.
- **Currency by language:** when a customer switches language, product prices are shown in that language's currency (for example
  Korean in won, Japanese in yen), marked with ≈, with the RM price underneath. **Customers always pay in RM**; the cart and checkout stay in RM.
  Click **Currency rates** on the Products tab to change a rate, symbol or currency, or to set a language to MYR (ringgit only).
  Exchange rates change, so update them every few weeks. The starting rates are indicative rates from mid to late November 2026.
- **Links on a product:** the **Link** panel adds a link customers see under the description (the free trip uses it to open the hotel's Booking.com page so
  they can check the availability calendar, with link text in all 11 languages). The **Owner link** panel is a shortcut only **you** see: it appears in
  **Admin > Orders** next to orders containing that product (the trip's one opens `admin.booking.com`; paste your own property's page there). Addresses must start with `https://`.
- **Categories:** click **Manage categories** on the Products tab to add a category (short code + English name), translate its name,
  change the order of the filter buttons, or delete an unused one. A category appears as a filter button on the website only while
  it has at least one visible product. A category that still has products cannot be deleted; move its products first.
- Changes appear on the website straight away. Old orders keep the price they were placed at.
- A pack size can be priced at **0** (free). An empty price field is still refused. Delivery is still charged on an order unless it
  reaches the free-shipping amount, so an order that contains only a free item still pays the shipping fee.
- **Important:** the product list written inside `public/index.html` is only used the very first time the server starts (it fills the
  database) and as a fallback. After that, change products in the admin page, not in the file.
- Halal tag: only tick it for products that really have halal certification.
- At least one product must always stay visible.

## Online payments: Touch 'n Go eWallet, ShopeePay, FPX and cards (HitPay)
At checkout customers choose **FPX online banking**, **Touch 'n Go eWallet**, **ShopeePay** or **card**. They are then sent to HitPay's secure payment page
(Touch 'n Go and ShopeePay users pay in their app or by scanning a QR code) and come back to your site. **An order becomes "paid" only when HitPay confirms it
with a signed message to your server**; the address the customer returns to is never trusted. The amount, currency and payment reference must all match.
If payments are switched off, or HitPay cannot be reached, the order is still saved as pending, the customer sees "Order received",
and you send the payment link yourself, exactly as before.

**Turn it on**
1. Open a HitPay business account for Malaysia at hitpayapp.com and finish their verification. In the HitPay dashboard make sure
   **Touch 'n Go**, **ShopeePay**, FPX and cards are switched on for your account.
2. In the HitPay dashboard find your **API key** and the **Salt** (a secret used to sign messages to you).
3. Put them in `.env`: `HITPAY_API_KEY=...`, `HITPAY_SALT=...`, `HITPAY_ENV=production`, and `PUBLIC_URL=https://your-domain` (https, no path). Restart the server.
   The startup log and **Admin > Orders** then show: *Online payments: ON*, with the webhook address.
4. In the HitPay dashboard (Developers > Webhook Endpoints) add that address, which looks like `https://your-domain/api/pay/hitpay`,
   and subscribe it to the payment request completed event.
5. **Test.** HitPay's practice (sandbox) mode supports **ShopeePay and cards**, so try those first for free: use the sandbox keys with `HITPAY_ENV=sandbox`, choose ShopeePay at checkout, and scan the QR code with your phone camera to simulate a payment. Touch 'n Go and FPX are **not** in sandbox, so they can only be tested with one real small payment.
   Add a temporary RM1 product in the admin, order it (with delivery the total is about RM9), pay with Touch 'n Go, and check that
   the order turns **paid** in Admin > Orders within a minute. Then refund the payment in HitPay, mark the order cancelled, and hide the test product.

**Good to know**
- Money goes to your HitPay account and is paid out to your bank by HitPay. HitPay sets the fees; check their current pricing.
  Refunds are done in the HitPay dashboard.
- HitPay emails the customer a receipt; no SMS is sent.
- Customer name, email and phone number are sent to HitPay to create the payment, so **mention HitPay in your privacy notice**.
- On your own computer HitPay cannot reach your webhook. The site also asks HitPay directly when the customer returns, so a payment
  still shows as paid, usually within a few seconds. For real use, put the store online first (see DEPLOY.md).
- If a payment arrives for an order you cancelled, or the amount does not match, the order is **not** marked paid and a warning is shown on it in Admin > Orders.

## Order tracking
**When you ship an order:** in **Admin > Orders**, open **Ship with tracking** on that order, choose the courier, type the tracking number, and press **Mark shipped**.
The order becomes *shipped*, the customer's timeline updates, and if they use the app they get a notification that includes the courier and number. Later set the order to **delivered**
with the status list. You can fix a typo in the number at any time (**Edit tracking**); that does not send another notification.

**What customers see:** a simple timeline (*Order placed, Payment received, Shipped, Delivered*, or *Cancelled*) with dates, plus the courier, the tracking number with a **Copy number** button,
and a **Track parcel** link. Signed-in customers find it under **Account > My orders > Track order**. Guests tap **Track order** at the top of the page (or on the "Order received" screen) and enter
their order number and the email address or phone number they ordered with. That lookup shows only the order's progress, never an address, phone number, email or payment detail, and 10 wrong guesses lock an order number for an hour.

**Couriers and links:** **Admin > Orders > Couriers and tracking links**. I could not confirm each courier's own tracking address, so every link starts as the universal tracker **17TRACK**, which accepts most couriers' numbers.
To send customers to a courier's own page instead: open that courier's tracking page, track a real number, copy the address from your browser, replace the number in it with `{no}`, and paste it as that courier's link.
You can add couriers, switch some off, or remove them; old orders keep their courier name.

**What it does not do:** it does not fetch live parcel status from the couriers. The customer's **Track parcel** link opens the courier's (or 17TRACK's) page for that. *Delivered* is something you set by hand.
Orders from before tracking existed get a history built from what is known (placed, paid, shipped...).

## Customer accounts and the phone app
Customers can optionally **sign in** (email code, phone code by SMS or WhatsApp, Google, or Apple in the iPhone app) to see their orders and save their delivery details; guests can still order.
Signed-in customers can turn on **order notifications** in the app (Android via Firebase, iPhone via Apple): paid, shipped and cancelled messages in their own language. In your admin, the **Accounts** tab lists every account with its orders, and lets you sign an account out everywhere, delete it, or download a CSV. Public pages `/privacy` and `/account-deletion`
(draft templates in English and Bahasa Malaysia) are generated from your settings, as the app stores require.
The `mobile` folder is an Android and iPhone app that opens your live store. **APP.md explains, step by step, how to set up sign-in and how to publish to Google Play and the App Store.**

## PayPal
When PayPal is switched on, checkout shows a **PayPal** option (PayPal balance or card through PayPal). Customers are sent to PayPal, approve the payment,
and come back to your site. Your server then **captures the payment itself** and checks the amount, currency, order number and PayPal order before marking the order **paid**.
If a customer approves but never returns to your site, the site's own check captures it (a PayPal order must be completed within about 3 hours of checkout).

**Customers are charged in US dollars, not ringgit.** PayPal's own rules allow Malaysian ringgit only between Malaysian PayPal accounts, so a customer abroad could not pay in RM.
The charge is the RM total converted with the rate in **Admin > Products > Currency rates > PayPal charges** (starting rate: 1 RM = US$0.2415, from 1 December 2026; update it every few weeks).
Checkout shows "about US$68.59" before they pay and PayPal shows the exact amount. The RM price on the product does not change.
You can pick another two-decimal currency there (EUR, GBP, SGD and others), or MYR if you only want Malaysian PayPal accounts to pay.

**Turn it on**
1. Use a verified **PayPal Business** account for Malaysia.
2. At developer.paypal.com > Apps & Credentials, create an app and copy its **Client ID** and **Secret**. Start with the *Sandbox* ones.
3. Put them in `.env`: `PAYPAL_CLIENT_ID=...`, `PAYPAL_CLIENT_SECRET=...`, `PAYPAL_ENV=sandbox`, and `PUBLIC_URL=https://your-domain` (for testing on your own computer `PUBLIC_URL=http://localhost:3000` works). Restart.
   The startup log and **Admin > Orders** show *PayPal: ON*. With PayPal off, the option is hidden.
4. **Important:** in your PayPal account open *Account settings > Payment preferences* (payment receiving preferences) and choose to accept and convert payments in currencies you do not hold.
   Otherwise dollar payments stay **pending** until you accept them by hand. The store never marks a pending PayPal payment as paid; the order shows a warning and you mark it paid after accepting it in PayPal.
5. Test the whole flow with PayPal's sandbox buyer and seller accounts. Then switch to `PAYPAL_ENV=live` with the live keys and make one small real payment, then refund it in PayPal and cancel that order.

**Good to know**
- Fees and the currency conversion margin are set by PayPal and are usually higher than local methods (one 2026 review reports about 3.9% + RM2 for domestic and 4.4% + a fixed fee for international payments, plus a 2.5% conversion fee). Check PayPal's current fees.
- Refunds are made in PayPal. The order shows the PayPal transaction number; mark the order cancelled in the admin afterwards.
- The customer's name and delivery address are sent to PayPal (this helps PayPal's seller protection), so **mention PayPal in your privacy notice**.
- If PayPal rejects the delivery address, the store retries without it, so the customer can still pay.
- If a payment arrives for an order you cancelled, or the amount does not match, the order is not marked paid and a warning is shown on it.

## Live chat and AI assistant
A **"Chat with us"** button sits in the corner of every page. An AI assistant answers customers' questions first: products, prices,
delivery, the free trip, halal/vegan, pack-label facts, ordering and the FAQ. It only uses your live catalog and the site's own text,
it says it is an AI, and it never gives medical advice or health claims. Whenever it cannot help (order status, payment problems,
refunds, complaints, or the customer asks for a person) it points to the **WhatsApp** and **Email** buttons under the chat. Those buttons
open WhatsApp or the email app with the conversation already written in, so you see the context. There is no separate agent screen:
real people are reached only on your WhatsApp number and email address.

**Turn the AI on**
1. Make an account at https://platform.claude.com, add billing, and create an API key. In the Console also set a **monthly spend limit**.
2. Put the key in your `.env` file: `ANTHROPIC_API_KEY=your-key`, then restart the server.
3. Test it yourself on the site, and read the result in **Admin > Chats**. Without a key the chat window still works, but only shows WhatsApp and email.

**Cost.** It uses the small, cheap model `claude-haiku-5-5`. Each reply sends the catalog and FAQ (a few thousand tokens), so a reply costs a small
fraction of a sen (my estimate: roughly US$0.001 or less; check current prices in the Console). `AI_DAILY_LIMIT` (default 300 replies a day) and
`CHAT_RATE` (default 25 messages per visitor per 10 minutes) stop runaway use, and each chat is limited to 30 customer messages.

**Settings** (all optional, in `.env`): `AI_MODEL`, `AI_DAILY_LIMIT`, `CHAT_RATE`, `CHAT_RETENTION_DAYS`, `CHAT_ENABLED`.
Your WhatsApp number and email address for the buttons are in the `CFG` block of `public/index.html` (`whatsapp` and `email`).

**Chats and privacy.** The visitor sees a notice and must press "Start chat" before the first message (their consent time is saved).
Messages are saved in the database so you can read them under **Admin > Chats** and delete them; they are deleted automatically after
90 days (`CHAT_RETENTION_DAYS`). The text of a chat is sent to Anthropic's API to write the answers, so **say this in your privacy notice**.
The assistant asks customers not to share card numbers or health details. The visitor's own browser also keeps a copy of their chat.

**If your packaging or policies change:** the assistant reads prices and product text live from the database. The pack-label facts
(ingredients, serving sizes, usage) are in `LABEL_FACTS` near the top of the chat section of `server.js`; update them when labels change.
The FAQ, shipping and about text come from `public/index.html`.

## Putting it online
**Step-by-step instructions for an Exabytes VPS (or any Ubuntu server): see `DEPLOY.md`.** It also includes the files in the `deploy` folder:
the service file, the Caddy HTTPS config, the daily-backup tool (`deploy/backup.js`) and a production settings example.

- Use a host that gives you a **persistent disk** and **HTTPS** (a small VPS with Caddy or nginx, Render, Fly.io, Railway with a volume).
  Customer details must always travel over HTTPS.
- Set `TRUST_PROXY=1` when the host/proxy terminates HTTPS, and point `DATA_DIR` at the persistent disk.
- Do not host the database on a free plan that wipes its disk on restart.

## Backups (important)
`deploy/backup.js` makes one safe `.tar.gz` (database + pictures) while the site is running; `DEPLOY.md` shows how to run it every day.
Download a copy to another computer regularly. The manual method is:

Copy the whole `data` folder (it holds `store.db`, `store.db-wal` if present, and the `uploads` folder with your product pictures)
somewhere safe regularly, ideally while the server is stopped, or use `sqlite3 data/store.db ".backup backup.db"` plus a copy of `data/uploads`. Also download the CSVs from the admin page now and then.

## Privacy (Malaysia PDPA)
Both forms have a required consent tick-box and the time of consent is stored. Customers can ask you to erase their data:
use **Erase data** on the Customers tab. Add a short privacy notice page (what you collect, why, who sees it,
how to contact you) and link it from the footer. This is general information, not legal advice.

## Notes
- Uploaded pictures are checked by their content (not their file name); only PNG, JPG, WebP, GIF, MP4 and WebM are accepted.
- The server limits request sizes and the number of orders/requests per visitor, escapes everything shown in the admin page,
  and protects admin actions against cross-site requests.
- To add an online payment gateway later, create the payment in `POST /api/checkout` in `server.js` after the order is saved
  and return `{ url }`; the website already redirects to an `https://` `url` when one is returned.

## At-home Yuanqi therapy (service product)

The store sells an at-home Yuanqi therapy appointment (id `massage`, three programmes at RM150 a visit).
- It is a service: no delivery fee applies to it. Checkout shows a booking calendar: the customer picks a day and one of the open start times.
- Inside the Klang Valley (Kuala Lumpur, Putrajaya, Selangor) there is no travel charge. Elsewhere in Peninsular Malaysia the charge is RM1 per km. The website works it out from the customer's state using one distance per state, which you set in the admin: Orders, then "Yuanqi Therapy travel distances".
- Sabah, Sarawak and Labuan are not served. The server checks every rule again when the order is saved.
- The visit date, time and travel charge show on each order in the admin.

### Booking calendar (you approve every appointment)
- **Orders, then "Yuanqi Therapy times"**: set which times are open each weekday, how many therapists work at once (how many bookings one time slot can take), the minimum notice in hours and how many days ahead customers can book. Any single date can be closed or given its own times, and reset back to the weekly pattern. The first install opens every day 10:00 to 19:00, one therapist, 24 hours' notice, 60 days ahead.
- **Orders, then "Yuanqi Therapy bookings"**: every request appears as "TO CONFIRM". Press Confirm or Decline (a reason is optional). The customer is told by push message and email, and their order tracking shows Waiting, Confirmed or Declined. A month calendar shows the busy days.
- A confirmed booking, and a paid request, keeps its time slot. An unpaid request holds it for 30 minutes only.
- Declining (or cancelling) a booking cancels the order. Payment is taken at checkout, so if the customer already paid, refund them in the HitPay or PayPal dashboard yourself: the website does not refund automatically.
- The server re-checks the time when the order is saved, so two customers can never take the same last slot.

## Changing the order of product pictures
In Admin, Products, Edit: under each picture click **← Earlier** or **Later →** to move it. The first picture is the main picture. Each item also has a **Display priority** box (1 = shown first): type a number and click **Set** to put a picture or the video in that place. Pictures and the video follow this order on the website. Keep a picture first, because the first item is the main picture on the product card.

## Home page video
Removed on request: there is no video at the top of the home page any more (the SOD video under "What is SOD" stays).

## Slide buttons are per product
On each product card and in each product window, the ◀ ▶ arrows and the play/stop button control **only that product's** pictures. Stopping one product does not stop the others. (The admin "Auto slide" tick box is still the shop-wide default: when it is off, nothing slides by itself.)

## SOD video (under "What is SOD")
`images/sod-video.mp4` plays under the "What is SOD" text (block `sodVid` in `public/index.html`): muted, repeating, with the "AI illustration" label because it is an AI-made video. Subtitles in all 11 languages are written below it and change with the video (`SDT` times and `SDCAP` lines in the SOD video script). The video's own Chinese text is burned in, and some of it is garbled by the AI that made it.

## Only one video makes sound
When one video plays or is unmuted (for example when a product video is opened), every other video on the page is muted. They keep playing, silently.
Safety net: a check runs every 0.3 seconds and on every play/volume event, so at most ONE video on the page can ever be heard. The video that started last keeps its sound; all others are muted.
When a product window or the zoom view is open, the home video and the SOD video are paused and muted; they come back muted when it is closed.
Full screen: when a video goes full screen, all other videos are paused and muted. The home and SOD videos can only get sound when the customer presses their own sound button; anything else that tries to unmute them is undone.

## Sound button on the SOD video
The SOD video has a "Sound on / Mute" button (top right of the video, in the customer's language) as well as the player's own volume control. Customers can switch the sound on and off. Only one video can be heard at a time.

## Product videos
Videos you add to a product in the admin (Pictures list) show on the website in the product card and the product window. There is no video on the home page. To hide all videos, change `const SHOW_VIDEO=true` to `false` in `public/index.html`.

## Auto slide plays videos (muted)
When "Auto slide product pictures on the website" is ticked in Admin, Products, the slideshow also plays the product videos by itself, always **muted**, in the product card and in the product window, and moves on when the video ends. When it is off, videos only play when the customer presses play. Customers can switch the sound on with the player's own volume button (only one video is heard at a time).
Product cards that have a video start with that video playing (muted) as soon as the page loads, when Auto slide is ticked in the admin; after the video the slideshow shows the other pictures.
Opening a product window with Auto slide on jumps straight to the product's video and plays it muted.
The product-window video also carries the browser's own autoplay + muted + playsinline attributes (when Auto slide is on), so it starts by itself on phones too.

## Fade-in between slides
Slide pictures and videos fade in (about half a second) in both the product card and the product window. This is turned off for customers whose device asks for reduced motion. The CSS is the block "fade-in when a slide picture or video appears" in `public/index.html`.

## Site logo
The logo in the top-left of the site and the browser-tab icon is `public/sudoku-logo.png` (the round green SUDOKU badge). To change it, replace that file with another square PNG of the same name. The "About" section still shows the company logo (`future-biotech-logo.png`).
The round SUDOKU badge (`public/sudoku-logo.png`) is also shown behind the product box in the top picture of the home page (it replaces the old moon shape; look for `sudoku-logo.png` inside `function heroArt()`).
The plants behind the product box in the home page picture are now corn plants with golden cobs (drawn in code inside `function heroArt()`).
The round badge was brightened, and in the home page picture it now sits beside the product box (not hidden behind it) so its wording can be read.

## Second therapy video
`images/yuanqi-massage-3.mp4` (a therapist using the device on a client's back, 10 s) is the last item in the massage product's pictures. The "豆包 AI" watermark was cropped out of the video (960×598). It plays in the slideshow like the first video and carries the same "AI illustration" label and captions. Reorder or remove it in Admin, Products, Pictures.

## Testimonials (customer photo + feedback)
Admin → **Testimonials** tab: add a customer's name, place, product, stars, and up to 10 photos and videos (photos PNG/JPG/WebP max 6 MB each; MP4/WebM video max 40 MB each; choose several files at once, remove or move them in the editor) and their words (English required, other languages optional). Entries slide like the product pictures (arrows, dots, play/stop, swipe; auto-advance follows the "Auto slide" setting). The **Testimonials** menu item and section appear on the website only when at least one entry is switched on. The shop ships with NO testimonials.
Only add real feedback from real customers who agreed to show their photo and words. Do not write quotes for them, and do not use claims about curing, treating or preventing disease, or promises such as "younger skin / whiter face / darker hair" (not allowed for food supplements). Before/after photo collages count as results claims; get written consent and check the rules (KKM/MDA) first.
Upgrade: overwrite server.js and public; do not touch data. The table is created automatically.

Slides: every photo or video of every testimonial is one slide. With auto-advance on, photos stay about 6 seconds; videos play muted and the slider moves on when the video ends. Viewers can press play/stop, arrows, dots or swipe.

## Trip product name
The trip product is now called "Mixed Maize Germ with Maize Oligopeptide + Free 3D2N Trip in KL City" (the shop adds SUDOKU® in front of every product name by itself), in all 11 languages. Existing shops get the new name once automatically, only for languages whose name you have not edited. You can still change it in Admin, Products.

## KL + Penang trip (separate product, RM1000)
A separate product "Mixed Maize Germ with Maize Oligopeptide + Free 3D2N Trip in KL + Penang" at RM1000, including 6 free samples of SUDOKU® corn germ drinks, with the Penang Hill highlights, in all 11 languages. It sits right after the KL trip (RM499, unchanged). It uses the product-box pictures for now: add your own Penang photos in Admin, Products. Existing shops get it once automatically; if you delete it, it is not added back.
Penang trip pictures and videos: 2 photos (Penang Hill railway, beach sunset) and 3 short videos (Penang Hill view, sunset, beach) were added to the KL + Penang product, followed by the product-box pictures. The product is now the first one shown on the shop and at the top of the admin product list (change its "popularity"/position in Admin, Products if you want another order).
Replaced: the beach clip in the Penang product (images/penang-beach.mp4) is the new silent version.

## Product display order (Admin, Products)
The product list now has a **Display order** column (1 = shown first on the website) with Up / Down buttons. The website's default order follows it. The "Display priority" number inside a product's Edit page still works too (higher shows first).

## Sound on / Mute button on product videos
Product videos (in the product card and in the product window) start muted, because browsers do not allow sound before a tap. A **Sound on** button (top right of the video) turns the sound on, **Mute** turns it off again. Only one video is audible at a time. The Penang beach clip has its original beach sound again, so it has the button too.

The home-page picture (green maize germ box next to the sphere logo) and the free-sample picture always use the maize germ product's first picture, so putting another product first does not change them.

KL + Penang box size: the description and the option label say 6 sachets of 10 g (net 60 g) in all 11 languages (earlier wording said 30 sachets / 300 g). Existing shops are updated once, only where the earlier wording is unchanged. Edit in Admin, Products if the real pack differs.

## Long menu fix
The top menu is now one row that scrolls sideways when the labels are long (for example Tamil or Vietnamese, or with the Testimonials item), so the header no longer grows tall and covers the page. The language menu, Track order, Sign in and Cart buttons wrap below the logo when space is short.
Testimonial videos also have the Sound on / Mute button (top right of the video).

## Testimonial video for each language
In Admin, Testimonials, Add/Edit there is a "Video for each language" section: one optional MP4/WebM (max 40 MB) per language. A visitor who chose that language sees that video instead of the testimonial's shared videos; languages without their own video show the shared videos; photos are the same for every language. The slider switches automatically when the visitor changes language.

KL + Penang description opening line: now "Free 3-day, 2-night KL City + Penang Private Car Tour." (11 languages; updated once on existing shops where unchanged).

## KL + Malacca package tour (separate product, RM700)
A new product "Mixed Maize Germ with Maize Oligopeptide + Free 3D2N Trip in KL + Malacca" at RM700, in all 11 languages (name, description, order steps, option label). Pictures: Malacca photos (A Famosa fortress, Stadthuys / Christ Church, Malacca River at dusk), a short river video (no sound, so no Sound button) and the product box pictures. It is shown right after the KL + Penang product. Existing shops get it once automatically; if you delete it, it is not added back. Please make sure you have the right to use the Malacca photos.

Malacca product pictures: the video comes first, then the 3 photos; the product-box pictures were removed (existing shops are updated once, only if the pictures were not changed).

## Product order
The shop now opens with this order: Yuanqi therapy, Trip KL City, Trip KL + Malacca, Trip KL + Penang, Mixed Maize Germ, Collagen with Berries, Collagen. It is set once on upgrade; change it any time in Admin, Products, with the Up / Down buttons.

## Back-to-top button
On phones and small screens a round up-arrow button appears above the chat button after scrolling down; tap it to scroll to the top.

## Facebook, Apple and WeChat sign-in
Three more ways to sign in. Each button appears only when its settings are in `.env` (see `.env.example`): `FACEBOOK_APP_ID` + `FACEBOOK_APP_SECRET`; `APPLE_WEB_CLIENT_ID` (Apple Services ID, for the website; the iPhone app still uses `APPLE_CLIENT_IDS`); `WECHAT_APP_ID` + `WECHAT_APP_SECRET`.
Facebook: the page gets a token from Facebook and the server checks with Facebook that it is valid and was issued for your own app. Apple: the website pop-up returns a signed token that the server verifies against Apple's keys. WeChat: shows WeChat's QR code; after scanning, the server swaps the code for the person's ID and signs them in (WeChat gives no email).
You must create the apps at Facebook, Apple and WeChat yourself; they check your business and domain, and WeChat's Website App needs a verified WeChat Open Platform account.

## "What happens when you eat it?" text
The section now explains the three enzymes (SOD, CAT, GSH-Px) in all 11 languages, ending with "food drink, not a treatment".

## Sales notes
Removed the line "We do not publish health testimonials or before-and-after stories" from the "How we sell on this site" box (all 11 languages).

## SOD video
A short cartoon video sits under the "What is SOD" heading. It plays muted on a loop; the subtitle under it follows the customer language (11 languages). The original file is cropped to a square (the middle of the picture) so its misspelled burned-in English subtitles are not shown. File: `public/images/sod-video.mp4`.

## Price before discount (strike-through)
In Admin > Products > Edit, each pack size has a new box "Price before discount (RM, optional)". When filled in (and higher than the selling price) the website shows the old price struck through, a red "-xx
## Price before discount (strike-through)
In Admin > Products > Edit, each pack size has a new box "Price before discount (RM, optional)". When filled in (and higher than the selling price) the website shows the old price struck through, a red "-xx%" badge, and the selling price, on the product card and in the product window. Customers always pay the selling price. Leave the box empty for no discount display. This is separate from the quantity discount.

## Box picture
images/germ-1.png is the original photo with only the plain green on the right side (top-right corner and down the right of the droplet) colour-matched so there is no lighter band or step. Everything else, including the LOT/EXP print, is as in the original photo.

The whole right edge of the droplet on the box photo (from just under the sphere logo down to the bottom) was rebuilt as a mirror of the left edge so the outline is a smooth arc like the left.

The box photo images/germ-1.png is now the latest version (smooth droplet edge, even green on the right), taken from the screenshot you sent, cropped to the box and larger (782 x 788 px).

The right side of the droplet on the box photo was rebuilt again at double resolution (exact mirror of the left side, then lightly sharpened) so it is as crisp as the left.

The right edge of the droplet on the box photo is now a flipped copy of the left edge strip, as requested.

The right edge of the droplet (under the sphere logo down to the bottom) is a flipped copy of the left edge, with the outer ring of dots kept at full strength.

Box photo note: the dark shadow band beside the right edge of the droplet (just under the sphere) was blended into the plain green, so the edge is smooth. The dots were not touched.

Box photo note: the printed EXP date on the box picture now reads 23/09/2030 (was 2027).

Box photos: the three product pictures (germ-1.png green, coll-1.png pink, coll2-1.png blue) are now clean, straightened photos of each box, cut out from the background. On the green and pink boxes the printed EXP year was changed from 2027 to 2030 (blue box left at 2028). Only change dates to match the real stock.

Box photo note: on the pink box picture the printed LOT now reads 202709001 and EXP 23/09/2030. Only use these if they match the real stock.

Free sample section: the picture beside the sample form is now a pile of the three boxes (green, pink, blue), file public/images/sample-pile.png. Replace that file to change it.

New product: "7-Day Harbin + Shenyang Tour Package" (id tripharbin, category "Travel Package", RM3,800 per person, flights not included, 6 nights hotel, guide and transport, train Harbin to Shenyang). It is shown after the KL + Penang trip. The text is written in English, Chinese, Traditional Chinese and Malay; other languages show English. The two pictures (public/images/harbin-1.jpg and harbin-2.jpg) are drawn cards, not photos. Change the price, text or pictures in Admin, Products. Check that what it says is included matches what you really sell.

New product: "8D7N Liaoning Company Visit + Harbin Fairy-Tale Winter Trip (4 to 11 Jan 2027)" (id tripliaoning, category "Travel Package", RM3,700 per person, flights not included). Part 1 (Shenyang, 4D3N): Future Biotech company and plant visit, free 4-star hotel, three meals, hot spring and indoor mini water park. Part 2 (Harbin, 5D4N). The group-size terms (20 or more; fewer than 20 add RM200, fewer than 16 add RM400, fewer than 10 new quotation) are in the text. Text in English, Chinese, Traditional Chinese and Malay (other languages show English). The three pictures (liaoning-1/2/3.jpg) are drawn cards. Edit or delete it in Admin, Products. After the trip dates pass, switch the product off in Admin.

KL + Penang product: the two green-box pictures were removed from it (on new shops they are not added; on existing shops they are removed once). The pictures can be added back in Admin, Products.

The "7-Day Harbin + Shenyang Tour Package" was removed (on shops that already had it, it is removed once at start-up; new shops do not get it). The Liaoning company visit + Harbin trip stays.

Liaoning trip pictures: the first picture is your poster with every date hidden (public/images/liaoning-poster.jpg). The next three are drawn cards in all 11 languages (public/images/liaoning-1-xx.jpg, -2-xx.jpg, -3-xx.jpg, where xx is the language code) and the page shows the one for the visitor's language. The cards have no dates. The Tamil, Thai, Vietnamese, Indonesian, Filipino, Japanese and Korean wording is mine and should be checked by a native speaker. The poster itself is Chinese and English only.

Liaoning product pictures: two winter photos (public/images/liaoning-ice.jpg and liaoning-snow.jpg) were added after the poster, and the price card now says "Shenyang + Harbin package" in every language. Add more photos in Admin, Products.

Liaoning title card: the background is now a real snow-mountain photo with people in red jackets (supplied by the owner). The mountain in that photo looks like Jade Dragon Snow Mountain in Yunnan, not Harbin or Liaoning; replace it with a Harbin or Snow Town photo if you want the picture to match the destination (the cards are made again from a photo; ask for a new version).

Liaoning product: the title and price card is now its first picture.

Liaoning company-visit card: the Day 1 row now has the Future Biotech building picture as its background (all 11 languages).

Liaoning company-visit card: the free hotel, meals and hot spring are one sentence in one box.

Liaoning company-visit card: Day 2 now also has a background picture (the production plant).

Liaoning company-visit card: the free hotel / meals / hot spring box now has a hotel room picture as its background.

Liaoning company-visit card: Day 3 now also has a background picture (the hot spring). Day 4 stays a plain line.

Liaoning company-visit card: Day 4 now also has a background picture (the train); all four days are picture rows.

Liaoning company-visit card: the red header now has a photo of a wooden building and rice terraces behind the title (supplied by the owner; it does not show Liaoning, so replace it if you want a local picture).

Liaoning Harbin card: the Day 1 row now has the Ice and Snow World and Saint Sophia Cathedral pictures as its background.

Liaoning Harbin card: the Day 2 row now has the tiger park and Snow Town pictures as its background.

Liaoning Harbin card: the blue header now has the Harbin Ice and Snow World sunset panorama behind the title.

- Harbin card: Day 3 (Snow Town) and Day 4 (snowman and Central Street) now have picture backgrounds in all 11 languages.
- Harbin card: Day 5 (airport and plane) picture background added.
- Liaoning/Harbin product: winter video added as 3rd picture (images/liaoning-winter.mp4, subtitles removed; migration trip-liaoning-video).
- Liaoning/Harbin product: the big poster picture (liaoning-poster.jpg) removed (migration trip-liaoning-noposter).
- Large picture viewer (zoom) now has previous/next arrows (also keyboard left/right and swipe); videos are skipped.
- Product gallery video: a zoom button (bottom right of the video) opens it in the large viewer, with previous/next arrows to every picture and video; the gallery auto-slide pauses while the large viewer is open.
