require("dotenv").config();
const path = require("path");
const express = require("express");
const cors = require("cors");
const questions = require("./questions");
const { scoreAttempt } = require("./scoring");
const { sendResultsLead, sendContactLead } = require("./leads");

const PRICES = {
  professional: 300,
  elite: 500,
};

const TEST_NAMES = {
  professional: "MindMetric Professional IQ Test",
  elite: "MindMetric Elite IQ Test",
};

const SITE_DIR = path.join(__dirname, "..", "site");

let stripeClient = null;
function getStripe() {
  if (!process.env.STRIPE_SECRET_KEY) {
    const error = new Error("Stripe is not configured. Set STRIPE_SECRET_KEY.");
    error.status = 503;
    throw error;
  }
  if (!stripeClient) {
    stripeClient = require("stripe")(process.env.STRIPE_SECRET_KEY);
  }
  return stripeClient;
}

function allowedOrigins() {
  const extra = (process.env.FRONTEND_URL || "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  if (extra.includes("*")) return "*";
  return new Set([
    "https://mindmetric.app",
    "https://www.mindmetric.app",
    "http://localhost:3001",
    "http://127.0.0.1:3001",
    ...extra,
  ]);
}

function corsOrigin(origin, callback) {
  if (!origin) return callback(null, true);
  const allowed = allowedOrigins();
  if (allowed === "*") return callback(null, true);
  callback(null, allowed.has(origin));
}

function publicQuestion(question) {
  return {
    id: question.id,
    type: question.type,
    prompt: question.prompt,
    options: question.options,
    grid: question.grid,
  };
}

function findQuestion(id) {
  for (const tier of Object.values(questions)) {
    const found = tier.questions.find((question) => question.id === id);
    if (found) return found;
  }
  return null;
}

const hits = new Map();
function rateLimit(bucket, limit, windowMs) {
  return function limitRequest(req, res, next) {
    const now = Date.now();
    const key = `${bucket}:${req.ip}`;
    const recent = (hits.get(key) || []).filter((time) => now - time < windowMs);
    if (recent.length >= limit) {
      return res.status(429).json({ error: "Too many requests. Try again in a few minutes." });
    }
    recent.push(now);
    hits.set(key, recent);
    next();
  };
}

function health(req, res) {
  res.json({ status: "MindMetric backend is running ✅" });
}

function createApp() {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", 1);

  app.use(
    cors({
      origin: corsOrigin,
      methods: ["GET", "POST"],
    })
  );

  app.post("/webhook", express.raw({ type: "application/json" }), (req, res) => {
    const secret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!secret || !process.env.STRIPE_SECRET_KEY) {
      return res.status(503).send("Webhook is not configured.");
    }
    const signature = req.headers["stripe-signature"];
    let event;
    try {
      event = getStripe().webhooks.constructEvent(req.body, signature, secret);
    } catch (err) {
      console.error("Webhook signature verification failed:", err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }
    if (event.type === "payment_intent.succeeded") {
      const intent = event.data.object;
      console.log(`Payment succeeded — ${intent.metadata.testType || "unknown"} — $${intent.amount / 100}`);
    } else if (event.type === "payment_intent.payment_failed") {
      console.log(`Payment failed — ${event.data.object.metadata.testType || "unknown"}`);
    } else {
      console.log(`Unhandled event type: ${event.type}`);
    }
    res.json({ received: true });
  });

  app.use(express.json({ limit: "32kb" }));

  app.use((req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'self'; script-src 'self' https://js.stripe.com; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self' https://mindmetric.up.railway.app https://api.stripe.com https://r.stripe.com; frame-src https://js.stripe.com https://hooks.stripe.com https://m.stripe.network; base-uri 'self'; object-src 'none'"
    );
    next();
  });

  app.get("/api/health", health);

  // Browsers ask for text/html and receive the site. Uptime checks and curl keep the JSON body.
  app.get("/", (req, res, next) => {
    const accept = req.get("accept") || "";
    if (accept.includes("text/html")) return next();
    return health(req, res);
  });

  app.get("/api/questions", (req, res) => {
    const tier = questions[req.query.tier];
    if (!tier) {
      return res.status(400).json({ error: 'Invalid tier. Use "quick", "professional", or "elite".' });
    }
    res.setHeader("Cache-Control", "no-store");
    res.json({
      tier: tier.id,
      name: tier.name,
      seconds: tier.seconds,
      questions: tier.questions.map(publicQuestion),
    });
  });

  app.post("/api/score", (req, res) => {
    const tier = questions[req.body && req.body.tier];
    if (!tier) {
      return res.status(400).json({ error: 'Invalid tier. Use "quick", "professional", or "elite".' });
    }
    const answers = Array.isArray(req.body.answers) ? req.body.answers.slice(0, 100) : [];
    res.setHeader("Cache-Control", "no-store");
    res.json({
      tier: tier.id,
      name: tier.name,
      ...scoreAttempt(tier.questions, answers),
    });
  });

  app.post("/api/check-answer", rateLimit("check", 180, 10 * 60 * 1000), (req, res) => {
    const id = req.body && req.body.id;
    const choice = req.body && req.body.choice;
    const question = findQuestion(id);
    if (!question || !Number.isInteger(choice)) {
      return res.status(400).json({ error: "Unknown question." });
    }
    res.setHeader("Cache-Control", "no-store");
    res.json({
      correct: choice === question.answer,
      correctIndex: question.answer,
    });
  });

  app.post("/api/leads", rateLimit("leads", 8, 10 * 60 * 1000), async (req, res) => {
    const body = req.body || {};
    if (body.website) return res.json({ ok: true });
    try {
      if (body.kind === "results") {
        const result = await sendResultsLead({
          email: String(body.email || "").trim(),
          consent: body.consent === true,
          tier: body.tier,
          iq: body.iq,
        });
        return res.json({ ok: true, via: result.via });
      }
      if (body.kind === "contact") {
        const result = await sendContactLead({
          name: body.name,
          email: body.email,
          message: body.message,
        });
        return res.json({ ok: true, via: result.via });
      }
      return res.status(400).json({ error: 'kind must be "results" or "contact".' });
    } catch (err) {
      const status = err.status || 502;
      console.error(`Lead error (${status}): ${err.message}`);
      return res.status(status).json({ error: err.message });
    }
  });

  app.post("/create-payment-intent", async (req, res) => {
    const { testType, email } = req.body || {};
    if (!testType || !PRICES[testType]) {
      return res.status(400).json({
        error: 'Invalid testType. Must be "professional" or "elite".',
      });
    }
    try {
      const paymentIntent = await getStripe().paymentIntents.create({
        amount: PRICES[testType],
        currency: "usd",
        automatic_payment_methods: { enabled: true },
        description: TEST_NAMES[testType],
        metadata: {
          testType,
          email: email || "",
        },
      });
      res.json({
        clientSecret: paymentIntent.client_secret,
        amount: PRICES[testType],
        testType,
      });
    } catch (err) {
      const status = err.status || 500;
      console.error("Stripe error:", err.message);
      res.status(status).json({ error: err.message });
    }
  });

  app.get("/verify-payment", async (req, res) => {
    const { paymentIntentId } = req.query;
    if (!paymentIntentId) {
      return res.status(400).json({ error: "Missing paymentIntentId" });
    }
    try {
      const intent = await getStripe().paymentIntents.retrieve(paymentIntentId);
      res.json({
        status: intent.status,
        testType: intent.metadata.testType,
        paid: intent.status === "succeeded",
      });
    } catch (err) {
      const status = err.status || 500;
      console.error("Verify error:", err.message);
      res.status(status).json({ error: err.message });
    }
  });

  app.use(
    express.static(SITE_DIR, {
      extensions: ["html"],
      setHeaders(res, filePath) {
        if (filePath.endsWith(".html")) {
          res.setHeader("Cache-Control", "public, max-age=0, must-revalidate");
        }
      },
    })
  );

  return app;
}

if (require.main === module) {
  const port = process.env.PORT || 3001;
  createApp().listen(port, () => {
    const mode = process.env.STRIPE_SECRET_KEY
      ? process.env.STRIPE_SECRET_KEY.startsWith("sk_live")
        ? "LIVE"
        : "TEST"
      : "NOT CONFIGURED";
    console.log(`MindMetric listening on port ${port} (Stripe: ${mode})`);
  });
}

module.exports = { createApp };
