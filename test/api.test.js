const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const http = require("http");
const path = require("path");
const questions = require("../src/questions");
const { scoreAttempt, percentileFromIq } = require("../src/scoring");
const { createApp } = require("../src/server");

function answersFor(tier, correct) {
  return questions[tier].questions.map((question) => ({
    id: question.id,
    choice: correct ? question.answer : 99,
  }));
}

test("lookup is deterministic and has no random band", () => {
  const perfect = scoreAttempt(questions.quick.questions, answersFor("quick", true));
  const again = scoreAttempt(questions.quick.questions, answersFor("quick", true));
  assert.deepEqual(perfect, again);
  assert.equal(perfect.correct, 10);
  assert.equal(perfect.percent, 100);
  assert.equal(perfect.iq, 145);
  assert.equal(perfect.category, "Very high");
  assert.equal(scoreAttempt(questions.quick.questions, answersFor("quick", false)).iq, 80);
  assert.equal(percentileFromIq(100), 50);
  assert.equal(percentileFromIq(145), 99);
  const source = fs.readFileSync(path.join(__dirname, "../src/scoring.js"), "utf8");
  assert.equal(source.includes("Math.random"), false);
  assert.doesNotMatch(perfect.category, /Mensa|Genius/);
});

test("static site does not ship answer keys, Stripe, or Google Fonts", () => {
  const root = path.join(__dirname, "../site");
  const files = [];
  (function walk(dir) {
    for (const name of fs.readdirSync(dir)) {
      const full = path.join(dir, name);
      if (fs.statSync(full).isDirectory()) walk(full);
      else if (/\.(html|js|css)$/.test(name)) files.push(full);
    }
  })(root);
  const html = files
    .filter((file) => file.endsWith(".html"))
    .map((file) => fs.readFileSync(file, "utf8"))
    .join("\n");
  const blob = files.map((file) => fs.readFileSync(file, "utf8")).join("\n");
  assert.equal(blob.includes("If all Bloops are Razzles"), false);
  assert.equal(html.includes("js.stripe.com"), false);
  assert.equal(html.includes("fonts.googleapis.com"), false);
  assert.equal(blob.includes("fonts.gstatic.com"), false);
  assert.equal(blob.includes("Mensa Eligible"), false);
  assert.equal(blob.includes("Mensa-grade"), false);
  assert.equal(blob.includes("98%"), false);
  assert.match(fs.readFileSync(path.join(root, "js/quiz.js"), "utf8"), /js\.stripe\.com\/v3/);
  assert.match(html, /Start Free IQ Test/);
  for (const file of files.filter((item) => item.endsWith(".html"))) {
    const html = fs.readFileSync(file, "utf8");
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, file);
    assert.ok(html.trimEnd().endsWith("</html>"), file);
    assert.match(html, /<title>[^<]+<\/title>/);
    assert.match(html, /rel="canonical"/);
  }
});

async function listen(app) {
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  return server;
}

test("questions, scoring, and forms over HTTP", async () => {
  delete process.env.MAILCHIMP_API_KEY;
  delete process.env.MAILCHIMP_SERVER_PREFIX;
  delete process.env.MAILCHIMP_AUDIENCE_ID;
  delete process.env.LEADS_WEBHOOK_URL;
  delete process.env.CONTACT_WEBHOOK_URL;

  const received = [];
  const hook = http.createServer((req, res) => {
    const chunks = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => {
      received.push(JSON.parse(Buffer.concat(chunks).toString()));
      res.writeHead(204);
      res.end();
    });
  });
  await new Promise((resolve) => hook.listen(0, "127.0.0.1", resolve));
  const hookPort = hook.address().port;

  const server = await listen(createApp());
  const base = `http://127.0.0.1:${server.address().port}`;

  const health = await fetch(base + "/api/health");
  assert.equal((await health.json()).status.includes("MindMetric"), true);

  const page = await fetch(base + "/", { headers: { Accept: "text/html" } });
  assert.match(await page.text(), /Start Free IQ Test/);

  const listed = await (await fetch(base + "/api/questions?tier=quick")).json();
  assert.equal(listed.questions.length, 10);
  assert.equal(Object.hasOwn(listed.questions[0], "answer"), false);
  assert.equal(listed.questions[0].prompt.includes("?"), true);

  const scored = await (
    await fetch(base + "/api/score", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tier: "quick", answers: answersFor("quick", true) }),
    })
  ).json();
  assert.equal(scored.iq, 145);
  assert.equal(scored.review.length, 10);
  assert.equal(scored.review[0].correct, true);

  const first = questions.quick.questions[0];
  const check = await (
    await fetch(base + "/api/check-answer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: first.id, choice: first.answer }),
    })
  ).json();
  assert.equal(check.correct, true);
  assert.equal(check.correctIndex, first.answer);

  const unconfigured = await fetch(base + "/api/leads", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kind: "results", email: "a@b.co", consent: true }),
  });
  assert.equal(unconfigured.status, 503);

  process.env.LEADS_WEBHOOK_URL = `http://127.0.0.1:${hookPort}/lead`;
  process.env.CONTACT_WEBHOOK_URL = `http://127.0.0.1:${hookPort}/contact`;

  const lead = await fetch(base + "/api/leads", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kind: "results", email: "a@b.co", consent: true, tier: "quick", iq: 145 }),
  });
  assert.equal(lead.status, 200);

  const contact = await fetch(base + "/api/leads", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      kind: "contact",
      name: "Ada",
      email: "ada@b.co",
      message: "Hello",
    }),
  });
  assert.equal(contact.status, 200);
  assert.equal(received.length, 2);
  assert.equal(received[0].kind, "results");
  assert.equal(received[1].kind, "contact");

  const badPay = await fetch(base + "/create-payment-intent", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ testType: "nope" }),
  });
  assert.equal(badPay.status, 400);

  server.close();
  hook.close();
  delete process.env.LEADS_WEBHOOK_URL;
  delete process.env.CONTACT_WEBHOOK_URL;
});
