# MindMetric

Online IQ quiz at [mindmetric.app](https://mindmetric.app). The browser is a static site in `site/`. Scores, the answer key, and both forms are handled by the Express app in `src/server.js`, which is what runs on Railway at `https://mindmetric.up.railway.app`.

The number is a fixed lookup from percent correct. It is an online estimate, not a clinical IQ score.

## Layout

```
site/                 static site (Netlify publish directory)
  index.html          home page and quiz
  about/  faq/  blog/  contact/  how-it-works/  world-map/  privacy/  terms/
  css/  js/  fonts/  vendor/
  robots.txt  sitemap.xml  favicon.svg
src/server.js         API + static files for local running
src/questions.js      question banks and answer keys (server only)
src/scoring.js        fixed lookup table
src/leads.js          Mailchimp and webhook delivery
netlify.toml          publish directory and route redirects
```

`iq-test.html` was an older page. The live Netlify file was snapshotted into `site/index.html` and then rebuilt. `server.js` at the repo root was a duplicate of `src/server.js` and has been removed. Start the app with `npm start` (`node src/server.js`).

## Run locally

```bash
npm install
cp .env.example .env   # optional until you take a payment or send a form
npm start
```

Open http://localhost:3001 . On localhost the pages call that same server. On any other host they call `apiBase` in `site/js/config.js`, which is `https://mindmetric.up.railway.app`.

```bash
npm test
curl http://localhost:3001/api/health
curl -H 'Accept: text/html' http://localhost:3001/
```

`GET /` still returns the JSON health body for clients that do not ask for HTML, so a Railway health check that uses curl keeps working. Browsers receive the site.

## API

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/health` | Health JSON |
| GET | `/api/questions?tier=quick\|professional\|elite` | Questions without answers |
| POST | `/api/score` | `{ tier, answers: [{ id, choice }] }` → fixed estimate |
| POST | `/api/check-answer` | `{ id, choice }` → used only if the reveal switch is on |
| POST | `/api/leads` | `{ kind: "results" \| "contact", ... }` |
| POST | `/create-payment-intent` | `{ testType: "professional" \| "elite" }` |
| GET | `/verify-payment?paymentIntentId=pi_…` | Payment check |
| POST | `/webhook` | Stripe webhook |

Prices: Professional $3 (300 cents), Elite $5 (500 cents). Quick Screen is free and does not create a payment.

### Scoring

Each tier serves the first 10, 20, or 25 questions from its bank, in the original order. There is no shuffle and no random addition.

| Percent correct | Estimate |
|---|---|
| 96–100 | 145, Very high |
| 90–95 | 135, High |
| 80–89 | 125, Above average |
| 70–79 | 115, Above average |
| 55–69 | 105, Average |
| 40–54 | 95, Average |
| 0–39 | 80, Developing |

These are the floors of the bands the old page used before it added a random 0–4 or 0–7. The percentile is the normal-curve position of that lookup (mean 100, SD 15), not a ranking of people who took the quiz.

The score response includes the correct option for the questions just attempted, so the review panel can render. The key is not in the HTML or the JavaScript.

## Environment variables

Copy `.env.example` to `.env` locally, and set the same names on Railway. Do not commit `.env`.

| Variable | Required | Used for |
|---|---|---|
| `STRIPE_SECRET_KEY` | For payments | Stripe secret key, `sk_test_…` or `sk_live_…` |
| `STRIPE_WEBHOOK_SECRET` | For `POST /webhook` | Signing secret, `whsec_…` |
| `PORT` | No | Defaults to 3001. Railway sets this. |
| `FRONTEND_URL` | No | Extra CORS origins, comma-separated. `https://mindmetric.app` and localhost are already allowed. |
| `MAILCHIMP_API_KEY` | For the results email via Mailchimp | Mailchimp API key |
| `MAILCHIMP_SERVER_PREFIX` | With the key | The `us21` style prefix from the API key |
| `MAILCHIMP_AUDIENCE_ID` | With the key | Audience / list id |
| `LEADS_WEBHOOK_URL` | Alternative for results, and the contact fallback | Any URL that accepts a JSON POST |
| `LEADS_WEBHOOK_SECRET` | No | Sent as `Authorization: Bearer …` |
| `CONTACT_WEBHOOK_URL` | For the contact form | Preferred inbox for contact messages |
| `CONTACT_WEBHOOK_SECRET` | No | Bearer token for the contact webhook |

The results form uses Mailchimp when all three Mailchimp variables are set. Otherwise it POSTs to `LEADS_WEBHOOK_URL`. The contact form POSTs to `CONTACT_WEBHOOK_URL`, or to `LEADS_WEBHOOK_URL` if that is the one you set. If neither destination is configured, the form shows the server's error and does not pretend the message was sent.

The publishable key (`pk_…`) is not a secret. It lives in `site/js/config.js` because the browser has to have it. Swap it there if you rotate the Stripe account.

Stripe test cards, while `STRIPE_SECRET_KEY` is a test key:

| Card | Number |
|---|---|
| Success | `4242 4242 4242 4242` |
| Declined | `4000 0000 0000 0002` |

Any future expiry, any 3-digit CVC.

## Deploy

Nothing in this repo deploys itself. Merging the pull request does not update Netlify or Railway.

### Website (Netlify)

The live site is a manual publish today. Two ways to publish this folder:

**Drag and drop.** In Netlify: Deploys → Deploy manually, and drop the `site/` folder (the folder itself, so `index.html` is at the site root). `netlify.toml` is not included in that upload, so the redirects for `/how` and `/worldmap` will not exist unless you also connect the repo. Add the custom domain `mindmetric.app` if it is not already on that site.

**Connect the repo.** In Netlify: Add site → Import from Git → this repository. The build command is empty and the publish directory is `site`, from `netlify.toml`. Netlify will publish on every push to the production branch you choose. Point `mindmetric.app` at that site when you are ready to replace the current upload.

After either publish, confirm `site/js/config.js` still has `apiBase` set to `https://mindmetric.up.railway.app` and the Stripe publishable key you intend to charge with.

### API (Railway)

The running API is https://mindmetric.up.railway.app . Redeploy only when you want these server changes in production:

1. Railway project → the MindMetric service → deploy this repository (or push the branch Railway is tracking).
2. Start command: `npm start`. Do not use `node server.js`; that file is gone.
3. Variables: set everything in the table above that you actually use. At minimum `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` if payments should keep working.
4. Stripe webhook endpoint: `https://mindmetric.up.railway.app/webhook`, events `payment_intent.succeeded` and `payment_intent.payment_failed`.

`https://mindmetric-backend.up.railway.app` is not the live service. It returns Railway's "Application not found".

## Legal text

The live page had two privacy policies and two terms. The second terms page was cut off mid-word (`font-siz`) in section 8. The pages now in `site/privacy/` and `site/terms/` are one copy of each.

- Privacy keeps the longer draft and states what the new server actually does: answers are sent for scoring and not stored, and Stripe is not loaded until a pay click.
- Terms keep the complete sentences from both drafts. Neither draft named a governing country, so none was added.
- The contact addresses `privacy@mindmetric.app` and `support@mindmetric.app` were already on the live page, hidden by Cloudflare's email obfuscation.
- The footer legal name and address are a TODO. They were not on the live page.
