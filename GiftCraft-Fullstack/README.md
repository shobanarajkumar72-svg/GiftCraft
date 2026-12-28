# GiftCraft — Personalized Gift Store (frontend + backend)

## Epdi run pannradhu (How to run)

1. Node.js **22.13 or newer** install pannunga (https://nodejs.org).
2. Indha folder-la terminal open pannunga:
   ```
   node server/server.js
   ```
3. Browser-la http://localhost:3000 open pannunga.

`npm install` thevai illa. `index.html`-ah double-click pannaadheenga; server vazhiyaa thaan velai seiyum.

## Real AI (ChatGPT maari) on panna

1. https://aistudio.google.com/apikey -la Google account-la login panni "Create API key" (free tier, limit undu).
2. Indha folder-la:
   ```
   node server/setup.js
   ```
   key-ah paste pannunga. Adhu test panni `.env`-la save pannum.
3. `node server/server.js` run pannunga. Chat-la "AI powered" nu kaattum.

Claude API key (paid) irundhaalum adhaye paste pannalaam. Key-ah yaarukkum anuppaadheenga, GitHub-la podaadheenga.

AI mode-la: enna kettaalum badhil, type aagitte varum, Stop button, pazhaya 20 messages nyabagam, full screen (⛶), Copy.
Key illaama "Smart mode" (gift, order, delivery kelvigal mattum) velai seiyum.
User type pannradhu andha AI company-ku pogum; order details anuppadhu. AI-ku live internet illa.

## Admin login

```
node server/admin.js
```
Email, password kudunga. Server restart panni, andha email-la login pannaa `#/admin` open aagum.

- **Products:** add / edit / delete, photo upload, price, stock
- **Orders:** customer details, message, photo download, status maathalaam (customer-ku udane theriyum)
- **Coupons:** pudhu coupon create / delete
- Customers, contact messages, sales summary

Sample products-ah admin-la delete panni unga products add pannunga. (`catalog.js` first run-la database-ku copy panna mattum.)

## Online payment (Razorpay)

Illaati Cash on Delivery mattum kaattum. Test panna: razorpay.com-la account → Test Mode → API Keys. `notepad .env` open panni add pannunga, apram restart:
```
RAZORPAY_KEY_ID=rzp_test_...
RAZORPAY_KEY_SECRET=...
```
Nijamaana panam vaanga Razorpay KYC mudichu live keys podanum.

## Multi-seller marketplace

1. Seller: signup → "Sell on GiftCraft" → shop name, phone → Apply.
2. Admin: `#/admin` → Sellers → **Approve**.
3. Seller: Seller Hub-la products add, avanga orders paakalaam, status maathalaam.

Commission default 10%; `.env`-la `COMMISSION_PERCENT=15` maadhiri maathalaam. Seller-ku panam anuppradhu automatic illa; dashboard kaattura earnings-ah neengale anuppanum.

## Phone app (installable)

- Computer Chrome/Edge-la `http://localhost:3000` open pannaa "Install app" varum.
- Phone-la install panna website internet-la HTTPS-oda host aagi irukkanum. Apram Chrome menu → "Add to Home screen" / "Install app". iPhone: Safari → Share → "Add to Home Screen".
- Play Store-la poda: host pannina apram https://www.pwabuilder.com -la URL kuduthu Android package edukkalaam (Google Play developer account venum).

## Internet-la host pannumbodhu

- HTTPS venum; `.env`-la `COOKIE_SECURE=1`. Proxy pinnaadi irundhaa `TRUST_PROXY=1`.
- `data/` folder (database + photos) permanent disk-la irukkanum, adikkadi backup edunga. Restart-la files azhiyura free hosting-la orders poidum.

## Email setup (forgot password, order mails)

1. brevo.com-la free account create pannunga; sender email-ah verify pannunga.
2. "SMTP & API" page-la API key edunga.
3. `.env`-la `BREVO_API_KEY=...` and `MAIL_FROM=unga-verified-email` podunga, server restart pannunga.

Setup pannalana, password code server terminal-la print aagum (testing-kku mattum; live site-la kandippa setup pannunga).

## Puthusa serndhadhu

- Forgot password, order placed / shipped / delivered / cancelled mails
- Dark mode, recently viewed, pincode delivery date, receipt print
- Delivered order-kku "Report a problem" (7 naal); admin "Problems" tab-la approve / reject. Refund-ah neenga thaan manual-ah pannanum
- Chat: "add to cart", "cancel my order" (button confirm), photo anuppi gift idea (AI key venum; photo AI provider-kku pogum)

## Gifty (AI agent)

Chat-la sonna site-la adhuve seyyum: cart-la add / remove, coupon apply, search, page open, wishlist, dark mode. Order place panradhu, pay panradhu, cancel panradhu neenga button press panna thaan. AI key irundha free-ah pesalaam (cart items AI provider-kku pogum); illana "add to cart", "open checkout", "apply FESTIVE10" maari nera commands mattum.

## Innum illaadhadhu

- SMS notification
- Razorpay refund automatic illa: "REFUND DUE" order-ku dashboard-la neenga refund pannanum
- Privacy policy, terms, refund policy pages; GST invoice
- Contact page-la irukkura phone/email sample thaan, maathunga (`public/js/app.js`, `server/chat.js`)

## Test

```
node --test
```
## Website Screenshots

### Screenshot 1
![GiftCraft Screenshot 1](Screenshot%202026-12-28%20120526.png)

### Screenshot 2
![GiftCraft Screenshot 2](Screenshot%202026-12-28%20120630.png)

### Screenshot 3
![GiftCraft Screenshot 3](Screenshot%202026-12-28%20120745.png)
