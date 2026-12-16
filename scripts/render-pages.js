const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..", "site");
const NAV = [
  ["/", "Home", "home"],
  ["/about/", "About", "about"],
  ["/how-it-works/", "How It Works", "how"],
  ["/faq/", "FAQ", "faq"],
  ["/blog/", "Blog", "blog"],
  ["/contact/", "Contact", "contact"],
  ["/world-map/", "IQ World Map", "map"],
];

const FAQS = [
  ["Is MindMetric a certified IQ test?", "No. It is a short online quiz that turns your percent correct into a number with a fixed lookup table. It is not a clinical, educational, or employment test."],
  ["How is the score calculated?", "The server counts how many answers match the key and looks that percent up in a fixed table. The same answers always produce the same number. Nothing is added at random."],
  ["Can I retake a quiz?", "Yes. Each tier uses one fixed set of questions, so a retake is the same quiz. The free quiz can be started again from the home page. Each paid quiz is a separate one-time charge."],
  ["Why do the longer quizzes cost money?", "Professional is 20 questions and costs $3. Elite is 25 questions and costs $5. Both are one-time payments, not a subscription. The 10-question Quick Screen is free."],
  ["Is payment secure?", "Paid quizzes are charged by Stripe. MindMetric does not receive or store your card number. Stripe's script loads only after you click a pay button."],
  ["Does a high score mean I qualify for Mensa?", "No. Mensa is a separate organization with its own supervised tests. This site does not measure or indicate eligibility for Mensa or any other program."],
  ["How long does each quiz take?", "The Quick Screen timer is 8 minutes, Professional is 20 minutes, and Elite is 30 minutes. One timer covers the whole quiz."],
  ["What does the answer toggle do?", "It is off by default. If you turn it on, the server tells the page whether your choice was right after you select it. The answer key is not included in the page."],
];

function nav(active) {
  const links = NAV.map(([href, label, id]) => {
    const cls = id === active ? "nav-link active" : "nav-link";
    return `<a class="${cls}" href="${href}">${label}</a>`;
  }).join("\n      ");
  return `<nav>
  <a class="nav-logo" href="/">Mind<span>Metric</span></a>
  <div class="nav-pill">Online IQ estimate</div>
  <button class="nav-toggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="nav-links"><span></span><span></span><span></span></button>
  <div class="nav-links" id="nav-links">
      ${links}
  </div>
</nav>`;
}

function footer() {
  return `<footer>
  <p>© <span id="copyright-year">2026</span> MindMetric · <a href="/privacy/">Privacy Policy</a> · <a href="/terms/">Terms of Service</a></p>
  <p class="imprint">
    <!-- TODO(owner): replace the two lines below with the operator's legal name and postal address. -->
    <strong>TODO:</strong> Operator legal name<br>
    <strong>TODO:</strong> Operator postal address
  </p>
  <small class="fine">MindMetric is an online estimate for education and entertainment. It is not a clinical, educational, or employment IQ test, and it does not indicate eligibility for any society or program.</small>
</footer>`;
}

function layout({ title, description, canonicalPath, active, body, scripts, jsonLd }) {
  const canonical = "https://mindmetric.app" + canonicalPath;
  const ld = jsonLd
    ? `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`
    : "";
  const scriptTags = scripts
    .map((src) => `<script src="${src}" defer></script>`)
    .join("\n");
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${canonical}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="MindMetric">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${canonical}">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}">
<meta name="theme-color" content="#3d5af1">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/outfit-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/plus-jakarta-sans-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/css/styles.css">
${ld}
</head>
<body>
${nav(active)}
${body}
${footer()}
<script src="/js/site.js" defer></script>
${scriptTags}
</body>
</html>
`;
}

function write(rel, html) {
  const file = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
  console.log(rel);
}

const homeLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      name: "MindMetric",
      url: "https://mindmetric.app/",
      description: "Free online IQ estimate with an instant score. Not a clinical test.",
    },
    {
      "@type": "Organization",
      name: "MindMetric",
      url: "https://mindmetric.app/",
      email: "privacy@mindmetric.app",
    },
  ],
};

const homeTitle = "Free IQ Test Online – Instant IQ Score | MindMetric";
const homeDesc = "Take a free 10-question IQ quiz and get an instant estimate. Longer quizzes are $3 or $5, paid once. An online estimate, not a clinical test.";

write("index.html", layout({
  title: homeTitle,
  description: homeDesc,
  canonicalPath: "/",
  active: "home",
  jsonLd: homeLd,
  scripts: ["/js/config.js", "/js/quiz.js"],
  body: `
<main>
  <section class="hero">
    <div class="hero-bg"></div>
    <div class="hero-grid"></div>
    <div class="hero-badge"><span class="hero-badge-dot"></span> Online estimate</div>
    <h1>Discover Your<br><em>True IQ Score</em></h1>
    <p class="hero-sub">Three online quizzes, from a free 10-question screen to a longer paid set. You get a number from a fixed table, not a clinical result.</p>
    <button class="hero-cta" type="button" data-start="quick">Start Free IQ Test →</button>
    <p class="disclaimer">MindMetric is an online estimate. It is not a clinical IQ test and it does not indicate eligibility for Mensa or any other program.</p>
    <div class="hero-stats">
      <div class="stat"><div class="stat-num">10</div><div class="stat-label">Free questions</div></div>
      <div class="stat"><div class="stat-num">3</div><div class="stat-label">Quiz lengths</div></div>
      <div class="stat"><div class="stat-num">$0</div><div class="stat-label">To start</div></div>
    </div>
  </section>

  <section class="section-wrap" id="tests">
    <p class="section-label">Choose a quiz</p>
    <h2 class="section-title">Three lengths</h2>
    <p class="section-sub">Start with the free screen, or pay once for a longer set. Every score uses the same fixed lookup.</p>
    <p id="quiz-error" hidden></p>
    <div class="plans">
      <article class="plan-card">
        <p class="plan-tier">Tier 1</p>
        <h3 class="plan-name">Quick Screen</h3>
        <p class="plan-price">Free</p>
        <p class="plan-desc">Ten questions and an 8-minute timer. A first look, scored on the server.</p>
        <ul class="plan-features">
          <li>10 questions</li>
          <li>8-minute timer</li>
          <li>Instant estimate</li>
          <li>Short breakdown by question type</li>
        </ul>
        <button class="plan-btn free" type="button" data-start="quick">Start Free IQ Test →</button>
      </article>
      <article class="plan-card featured">
        <p class="plan-badge">Most popular</p>
        <p class="plan-tier">Tier 2</p>
        <h3 class="plan-name">Professional</h3>
        <p class="plan-price"><sup>$</sup>3<sub>/quiz</sub></p>
        <p class="plan-desc">Twenty questions and a 20-minute timer. One payment, then the quiz starts.</p>
        <ul class="plan-features">
          <li>20 questions</li>
          <li>20-minute timer</li>
          <li>Same fixed scoring table</li>
          <li>Breakdown by question type</li>
        </ul>
        <button class="plan-btn pay" type="button" data-pay="professional">Unlock for $3 →</button>
        <p class="one-time">One-time payment – no subscription</p>
      </article>
      <article class="plan-card premium">
        <p class="plan-badge">Longest</p>
        <p class="plan-tier">Tier 3</p>
        <h3 class="plan-name">Elite</h3>
        <p class="plan-price"><sup>$</sup>5<sub>/quiz</sub></p>
        <p class="plan-desc">Twenty-five questions and a 30-minute timer. Harder items, same kind of estimate.</p>
        <ul class="plan-features">
          <li>25 questions</li>
          <li>30-minute timer</li>
          <li>Same fixed scoring table</li>
          <li>Breakdown by question type</li>
        </ul>
        <button class="plan-btn gold" type="button" data-pay="elite">Unlock for $5 →</button>
        <p class="one-time">One-time payment – no subscription</p>
      </article>
    </div>
  </section>

  <section class="section-wrap" style="padding-top:0">
    <p class="section-label">The process</p>
    <h2 class="section-title">How it works</h2>
    <div class="steps">
      <article class="step"><p class="step-num">01</p><h3 class="step-title">Pick a length</h3><p class="step-desc">Free, $3, or $5. The paid options are charged once.</p></article>
      <article class="step"><p class="step-num">02</p><h3 class="step-title">Answer the questions</h3><p class="step-desc">One timer covers the quiz. The answer key stays on the server.</p></article>
      <article class="step"><p class="step-num">03</p><h3 class="step-title">See the estimate</h3><p class="step-desc">Your percent correct is looked up in a fixed table. The number does not change if you submit the same answers again.</p></article>
    </div>
  </section>

  <section class="section-wrap" style="padding-top:0">
    <p class="section-label">What people say</p>
    <h2 class="section-title">Example feedback</h2>
    <p class="illustrative">Illustrative examples, not verified reviews. TODO(owner): replace these with reviews you can verify, or remove this section.</p>
    <div class="card-grid">
      <article class="quote-card">
        <div class="stars" aria-label="5 stars">★★★★★</div>
        <p>"I scored 131 on the Elite test and got accepted to Mensa the following month. MindMetric was the best way to know if I was even close before paying for the official test."</p>
        <div class="who">James K.</div>
        <div class="role">Software Engineer, Berlin</div>
      </article>
      <article class="quote-card">
        <div class="stars" aria-label="5 stars">★★★★★</div>
        <p>"The cognitive breakdown is genuinely insightful. I discovered I'm strong at pattern recognition but weaker at verbal reasoning — something I never knew about myself."</p>
        <div class="who">Priya M.</div>
        <div class="role">Medical Student, London</div>
      </article>
      <article class="quote-card">
        <div class="stars" aria-label="4 stars">★★★★☆</div>
        <p>"I took the free test first, then the Professional. My score went up 8 points on the retake after practicing the question types. The variety keeps it fresh."</p>
        <div class="who">Marcus T.</div>
        <div class="role">Finance Analyst, New York</div>
      </article>
    </div>
  </section>

  <section class="section-wrap" style="padding-top:0">
    <p class="section-label">Learn more</p>
    <h2 class="section-title">From the blog</h2>
    <div class="card-grid">
      <a class="blog-card" href="/blog/what-is-a-good-iq-score/">
        <div class="thumb" style="background:linear-gradient(135deg,var(--accent-light),#dde3ff)">🧠</div>
        <div class="body">
          <p class="kicker" style="color:var(--accent)">Intelligence</p>
          <h3>What Is a Good IQ Score? A Full Breakdown</h3>
          <p>IQ scores range from below 70 to above 145. Here's exactly what each range means and how rare each score is in the population.</p>
        </div>
      </a>
      <a class="blog-card" href="/blog/how-to-get-into-mensa/">
        <div class="thumb" style="background:linear-gradient(135deg,var(--gold-light),#fde9b0)">🏆</div>
        <div class="body">
          <p class="kicker" style="color:var(--gold2)">Mensa</p>
          <h3>How to Get Into Mensa: What Score Do You Need?</h3>
          <p>Mensa requires a score in the top 2% — roughly IQ 130+. We break down the tests, requirements, and how to prepare.</p>
        </div>
      </a>
      <a class="blog-card" href="/blog/can-you-improve-your-iq-score/">
        <div class="thumb" style="background:linear-gradient(135deg,var(--success-light),#bbf7d0)">📈</div>
        <div class="body">
          <p class="kicker" style="color:var(--success)">Improvement</p>
          <h3>Can You Actually Improve Your IQ Score?</h3>
          <p>The science is clear: certain types of practice can meaningfully improve your performance on IQ-style tests. Here's what works.</p>
        </div>
      </a>
    </div>
  </section>
</main>

<div class="modal-overlay" id="paymentOverlay">
  <div class="payment-modal">
    <button class="modal-close" id="closePayment" type="button" aria-label="Close">✕</button>
    <h2 class="modal-title" id="payModalTitle">Unlock Professional quiz</h2>
    <p class="modal-sub">Secure checkout via Stripe. The card form loads only after you open this window.</p>
    <div class="modal-amount"><span class="modal-amount-label">Total charge</span><span class="modal-amount-value" id="modalAmountValue">$3.00</span></div>
    <p class="pay-note">One-time payment – no subscription</p>
    <div id="card-element"></div>
    <div id="card-errors" role="alert"></div>
    <button class="pay-form-btn" id="submitPayBtn" type="button">Pay $3 and begin</button>
    <p class="stripe-trust">Secured by Stripe · card details go to Stripe, not to MindMetric</p>
  </div>
</div>

<div class="modal-overlay" id="testOverlay">
  <div class="test-modal" role="dialog" aria-modal="true" aria-labelledby="testModalName">
    <div class="test-header">
      <div>
        <div class="test-name" id="testModalName">Quick Screen</div>
        <div class="test-progress-label" id="testProgressLabel">Question 1 of 10</div>
      </div>
      <div class="progress-bar-wrap"><div class="progress-bar-fill" id="progressFill" style="width:10%"></div></div>
    </div>
    <div class="answer-toggle-wrap">
      <span class="toggle-label" id="toggleLabel">Show correct answer after selecting</span>
      <label class="toggle-switch">
        <input type="checkbox" id="answerToggle" aria-labelledby="toggleLabel">
        <div class="toggle-track"></div>
        <div class="toggle-thumb"></div>
      </label>
      <span class="toggle-note">Currently: OFF</span>
    </div>
    <div class="test-body" id="testBody"></div>
    <div class="test-footer">
      <div style="display:flex;align-items:center;gap:10px">
        <div class="timer" id="timerDisplay">⏱ 08:00</div>
        <div id="timerBar" style="width:120px;height:6px;background:var(--surface3);border-radius:50px;overflow:hidden"><div id="timerBarFill" style="height:100%;width:100%;background:var(--accent)"></div></div>
      </div>
      <button class="next-btn" id="nextBtn" type="button">Next question →</button>
    </div>
  </div>
</div>

<div class="modal-overlay" id="resultsOverlay">
  <div class="results-modal" role="dialog" aria-modal="true" aria-labelledby="iqCategory">
    <p class="iq-label">Your estimate</p>
    <p class="iq-score" id="iqScoreDisplay">—</p>
    <h2 class="iq-category" id="iqCategory">—</h2>
    <p id="iqBadge" class="result-note"></p>
    <p id="mensaNote" class="result-note"></p>
    <p class="iq-desc" id="iqDesc"></p>
    <div class="result-stats">
      <div class="result-stat"><div class="result-stat-num" id="resCorrect">0</div><div class="result-stat-lbl">Correct</div></div>
      <div class="result-stat"><div class="result-stat-num" id="resPercent">0%</div><div class="result-stat-lbl">Percent correct</div></div>
      <div class="result-stat"><div class="result-stat-num" id="resPercentile">—</div><div class="result-stat-lbl">Est. percentile</div></div>
    </div>
    <p class="result-note" id="percentileNote"></p>
    <div style="margin:16px 0">
      <div style="display:flex;justify-content:space-between;margin-bottom:8px"><span class="result-stat-lbl">Lookup scale</span><span id="scaleLabel"></span></div>
      <div style="position:relative;height:10px;background:linear-gradient(90deg,#bfdbfe,#1d4ed8);border-radius:50px">
        <div id="scaleMarker" style="position:absolute;top:-5px;left:50%;width:20px;height:20px;background:#fff;border:3px solid var(--accent);border-radius:50%;transform:translateX(-50%)"></div>
      </div>
    </div>
    <h3 class="result-stat-lbl">By question type</h3>
    <div id="cogBreakdown"></div>
    <div class="split-2" style="margin:16px 0">
      <div style="background:var(--success-light);border-radius:14px;padding:16px"><strong>Higher on this quiz</strong><div id="strengthsList"></div></div>
      <div style="background:var(--danger-light);border-radius:14px;padding:16px"><strong>Lower on this quiz</strong><div id="improveList"></div></div>
    </div>
    <p>Time used: <span id="timeUsedDisplay">—</span></p>
    <p class="disclaimer" id="scoreDisclaimer" style="margin:16px 0"></p>
    <div class="split-2">
      <button class="result-close-btn" id="shareBtn" type="button">Share score</button>
      <button class="result-close-btn" id="explainBtn" type="button">Review Answers</button>
    </div>
    <div id="explanationsPanel" style="display:none;margin-top:12px;max-height:280px;overflow:auto">
      <h3 class="result-stat-lbl">Question review</h3>
      <div id="explanationsList"></div>
    </div>
    <button class="result-close-btn" id="closeResults" type="button" style="width:100%;margin-top:12px">Close</button>
  </div>
</div>

<div class="modal-overlay" id="emailOverlay">
  <div class="upsell-modal">
    <h2 id="emailTitle">Get your full report</h2>
    <p>Optional. We only send it if this form reaches the server and you have ticked consent.</p>
    <form id="email-form">
      <label class="hp" for="email-website">Company</label>
      <input class="hp" id="email-website" name="website" tabindex="-1" autocomplete="off">
      <input id="emailInput" type="email" name="email" required placeholder="you@example.com" autocomplete="email" style="width:100%;margin:12px 0;padding:14px;border-radius:12px;border:1.5px solid var(--border2)">
      <label class="consent"><input id="consentCheck" type="checkbox"> I agree to receive this result and occasional MindMetric updates. I can unsubscribe. See the <a href="/privacy/">Privacy Policy</a>.</label>
      <p id="email-status" class="form-status" role="status"></p>
      <button id="emailSubmit" class="btn-primary" type="submit" style="width:100%;margin-top:12px">Send me my report →</button>
    </form>
    <button class="link-btn" id="emailSkip" type="button">Skip — just show my results</button>
  </div>
</div>

<div class="modal-overlay" id="upsellOverlay">
  <div class="upsell-modal">
    <h2 id="upsellTitle">Want a longer quiz?</h2>
    <p id="upsellDesc"></p>
    <div class="split-2" id="upsellBtns">
      <button id="upsellLater" type="button" class="result-close-btn">Maybe later</button>
      <button id="upsellPayBtn" type="button" class="plan-btn pay">Unlock</button>
    </div>
    <p class="one-time">One-time payment – no subscription</p>
    <div class="split-2" id="upsellRetakeRow" style="display:none">
      <button id="upsellLater2" type="button" class="result-close-btn">Maybe later</button>
      <button id="retakeBtn" type="button" class="plan-btn pay">Retake</button>
    </div>
  </div>
</div>

<div class="modal-overlay" id="shareOverlay">
  <div class="upsell-modal">
    <h2>Share your estimate</h2>
    <div id="shareCard" style="background:linear-gradient(135deg,#1a1a2e,#3d5af1);border-radius:20px;padding:28px;color:#fff;margin:16px 0">
      <p>MindMetric online estimate</p>
      <p class="iq-score" id="shareScore" style="color:#fff">—</p>
      <p id="shareCategory"></p>
      <p id="sharePercentile"></p>
      <p>mindmetric.app · not a clinical test</p>
    </div>
    <div class="split-2">
      <button id="shareCopy" type="button" class="result-close-btn">Copy</button>
      <button id="shareTwitter" type="button" class="result-close-btn">Post</button>
      <button id="shareClose" type="button" class="result-close-btn">Close</button>
    </div>
  </div>
</div>
`,
}));

function articlePage({ slug, title, kicker, paragraphs, active = "blog" }) {
  const description = paragraphs[0];
  write(`blog/${slug}/index.html`, layout({
    title: `${title} | MindMetric`,
    description,
    canonicalPath: `/blog/${slug}/`,
    active,
    scripts: [],
    body: `<main class="page prose">
      <p class="section-label">${kicker}</p>
      <h1>${title}</h1>
      ${paragraphs.map((p) => `<p>${p}</p>`).join("\n")}
      <p class="owner-todo">TODO(owner): this page only uses the short teaser that was on the home page. Expand it before treating it as a finished article.</p>
      <p><a href="/blog/">All posts</a> · <a href="/">Take the free quiz</a></p>
    </main>`,
  }));
}

articlePage({
  slug: "what-is-a-good-iq-score",
  kicker: "Intelligence",
  title: "What Is a Good IQ Score? A Full Breakdown",
  paragraphs: [
    "IQ scores range from below 70 to above 145. Here's exactly what each range means and how rare each score is in the population.",
    "On a clinical test, 100 is the average and about two thirds of people fall between 85 and 115. MindMetric does not use a clinical norm. Its number is a lookup from how many questions you got right.",
  ],
});

articlePage({
  slug: "how-to-get-into-mensa",
  kicker: "Mensa",
  title: "How to Get Into Mensa: What Score Do You Need?",
  paragraphs: [
    "Mensa requires a score in the top 2% — roughly IQ 130+. We break down the tests, requirements, and how to prepare.",
    "Mensa is a separate organization. It decides which supervised tests it accepts. A score on MindMetric is not one of them, and this site does not say whether you would qualify.",
  ],
});

articlePage({
  slug: "can-you-improve-your-iq-score",
  kicker: "Improvement",
  title: "Can You Actually Improve Your IQ Score?",
  paragraphs: [
    "The science is clear: certain types of practice can meaningfully improve your performance on IQ-style tests. Here's what works.",
    "This stub does not yet list that evidence. Practice on this site mostly makes you familiar with these particular questions. The quiz set for each tier does not change between attempts.",
  ],
});

write("blog/index.html", layout({
  title: "Blog | MindMetric",
  description: "Short notes on IQ scores, Mensa, and practice. These posts are stubs for the owner to expand.",
  canonicalPath: "/blog/",
  active: "blog",
  scripts: [],
  body: `<main class="page page-wide prose">
    <p class="section-label">Learn more</p>
    <h1>From the blog</h1>
    <p>Three short posts. Each one starts from the teaser that used to be a card with no page behind it.</p>
    <div class="card-grid">
      <a class="blog-card" href="/blog/what-is-a-good-iq-score/"><div class="body"><h2>What Is a Good IQ Score? A Full Breakdown</h2><p>IQ scores range from below 70 to above 145. Here's exactly what each range means and how rare each score is in the population.</p></div></a>
      <a class="blog-card" href="/blog/how-to-get-into-mensa/"><div class="body"><h2>How to Get Into Mensa: What Score Do You Need?</h2><p>Mensa requires a score in the top 2% — roughly IQ 130+. We break down the tests, requirements, and how to prepare.</p></div></a>
      <a class="blog-card" href="/blog/can-you-improve-your-iq-score/"><div class="body"><h2>Can You Actually Improve Your IQ Score?</h2><p>The science is clear: certain types of practice can meaningfully improve your performance on IQ-style tests. Here's what works.</p></div></a>
    </div>
  </main>`,
}));

write("about/index.html", layout({
  title: "About | MindMetric",
  description: "MindMetric is a small online IQ quiz with a free screen and two paid lengths. Scores are estimates from a fixed table.",
  canonicalPath: "/about/",
  active: "about",
  scripts: [],
  body: `<main class="page prose">
    <p class="section-label">Who we are</p>
    <h1>About MindMetric</h1>
    <p>MindMetric is an online quiz that gives you a number from how many questions you answer correctly. It is meant as a quick estimate you can take at home.</p>
    <p>There are three lengths: a free 10-question screen, a 20-question quiz for $3, and a 25-question quiz for $5. The paid quizzes are charged once. The score is computed on the server from a fixed lookup table.</p>
    <p>Nothing on this site is a clinical evaluation, and a result here does not say whether you would qualify for Mensa or any other program.</p>
    <div class="stats-grid">
      <div class="stat-card"><strong>10</strong><span>Free questions</span></div>
      <div class="stat-card"><strong>20</strong><span>Professional questions</span></div>
      <div class="stat-card"><strong>25</strong><span>Elite questions</span></div>
    </div>
  </main>`,
}));

write("how-it-works/index.html", layout({
  title: "How It Works | MindMetric",
  description: "Pick a quiz length, answer the timed questions, and get an estimate from a fixed lookup table on the server.",
  canonicalPath: "/how-it-works/",
  active: "how",
  scripts: [],
  body: `<main class="page prose">
    <p class="section-label">The process</p>
    <h1>How MindMetric works</h1>
    <article class="step-card"><div class="n">01</div><div><h2>Choose a length</h2><p>Quick Screen is free (10 questions, 8 minutes). Professional is $3 (20 questions, 20 minutes). Elite is $5 (25 questions, 30 minutes). Paid quizzes are a one-time charge.</p></div></article>
    <article class="step-card"><div class="n">02</div><div><h2>Answer under one timer</h2><p>One timer covers the whole quiz. Questions are multiple choice. The correct answers are not in the page; the server holds them.</p></div></article>
    <article class="step-card"><div class="n">03</div><div><h2>Answer feedback is off</h2><p>A switch can show the correct option after you select one. It is off unless you turn it on. Turning it on asks the server about that one question.</p></div></article>
    <article class="step-card"><div class="n">04</div><div><h2>The server returns the estimate</h2><p>When you finish, the browser sends your choices and the server returns one number from a fixed table, plus how many you got right. The same choices always return the same number.</p></div></article>
  </main>`,
}));

const faqLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map(([q, a]) => ({
    "@type": "Question",
    name: q,
    acceptedAnswer: { "@type": "Answer", text: a },
  })),
};

write("faq/index.html", layout({
  title: "FAQ | MindMetric",
  description: "Answers about what the MindMetric IQ quiz is, how scoring works, payments, and what the result does not mean.",
  canonicalPath: "/faq/",
  active: "faq",
  jsonLd: faqLd,
  scripts: [],
  body: `<main class="page prose">
    <p class="section-label">Common questions</p>
    <h1>FAQ</h1>
    <div class="faq">
      ${FAQS.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("\n")}
    </div>
  </main>`,
}));

write("contact/index.html", layout({
  title: "Contact | MindMetric",
  description: "Send a message to MindMetric. The form posts to the server and shows whether it was accepted.",
  canonicalPath: "/contact/",
  active: "contact",
  scripts: ["/js/config.js", "/js/contact.js"],
  body: `<main class="page prose">
    <p class="section-label">Get in touch</p>
    <h1>Contact us</h1>
    <p>Questions about a quiz or a payment go through this form. You will see a confirmation only after the server accepts it.</p>
    <form class="form" id="contact-form">
      <label class="hp" for="website">Company</label>
      <input class="hp" id="website" name="website" tabindex="-1" autocomplete="off">
      <div>
        <label for="name">Your name</label>
        <input id="name" name="name" required autocomplete="name" maxlength="120">
      </div>
      <div>
        <label for="email">Email address</label>
        <input id="email" name="email" type="email" required autocomplete="email">
      </div>
      <div>
        <label for="message">Message</label>
        <textarea id="message" name="message" rows="5" required maxlength="4000"></textarea>
      </div>
      <button type="submit">Send message →</button>
      <p id="contact-status" class="form-status" role="status"></p>
    </form>
  </main>`,
}));

write("world-map/index.html", layout({
  title: "Average IQ by Country | MindMetric",
  description: "A world map and table of country IQ figures that shipped with the original page. These figures were not measured by MindMetric.",
  canonicalPath: "/world-map/",
  active: "map",
  scripts: ["/js/iq-data.js", "/vendor/d3.min.js", "/vendor/topojson.min.js", "/js/map.js"],
  body: `<main class="page page-wide">
    <p class="section-label">Global figures</p>
    <h1 class="section-title">Average IQ by country</h1>
    <p class="prose" style="max-width:640px">These figures came with the original page. MindMetric did not measure them, and they are not scores from this quiz. Hover a country or search the table.</p>
    <div class="legend">
      <span><i class="swatch" style="background:#bfdbfe"></i>&lt;85</span>
      <span><i class="swatch" style="background:#93c5fd"></i>85–90</span>
      <span><i class="swatch" style="background:#60a5fa"></i>90–95</span>
      <span><i class="swatch" style="background:#3b82f6"></i>95–100</span>
      <span><i class="swatch" style="background:#2563eb"></i>100–105</span>
      <span><i class="swatch" style="background:#1d4ed8"></i>&gt;105</span>
      <input id="countrySearch" class="map-search" type="search" placeholder="Search a country" aria-label="Search a country">
    </div>
    <div class="map-panel">
      <div id="map-tooltip"></div>
      <div id="worldMapSvg" style="min-height:280px"></div>
    </div>
    <div class="map-panel" style="margin-top:24px">
      <div style="padding:16px 20px;display:flex;justify-content:space-between"><h2>Country rankings</h2><span id="countryCount"></span></div>
      <div class="table-wrap">
        <table class="ranks">
          <thead><tr>
            <th data-sort="rank" scope="col">Rank</th>
            <th data-sort="name" scope="col">Country</th>
            <th class="num" data-sort="iq" scope="col">Avg IQ</th>
          </tr></thead>
          <tbody id="countryTableBody"></tbody>
        </table>
      </div>
    </div>
    <p style="margin-top:28px"><a class="hero-cta" href="/">Start Free IQ Test →</a></p>
  </main>`,
}));

write("privacy/index.html", layout({
  title: "Privacy Policy | MindMetric",
  description: "What MindMetric collects, why, and how cookies actually work. Stripe loads only after you choose to pay.",
  canonicalPath: "/privacy/",
  active: "",
  scripts: [],
  body: `<main class="page prose">
    <!-- One privacy policy. The live page had two drafts; this keeps the fuller draft and updates it for server-side scoring. See the pull request notes for what was merged. -->
    <p class="section-label">Legal</p>
    <h1>Privacy Policy</h1>
    <p class="lede">Last updated: 16 December 2026. Contact <a href="mailto:privacy@mindmetric.app">privacy@mindmetric.app</a>.</p>
    <article class="legal-card"><h2>1. Who we are</h2><p>MindMetric ("we") operates mindmetric.app. For privacy requests email privacy@mindmetric.app. The operator's legal name and postal address are not filled in yet; the footer of every page has a marked placeholder for them.</p></article>
    <article class="legal-card"><h2>2. What we collect</h2>
      <ul>
        <li><strong>Email address</strong> — only if you type it into the results form and tick consent, or into the contact form.</li>
        <li><strong>Quiz answers</strong> — sent to our server so it can score them. The server replies with the result and does not store the answers or the score.</li>
        <li><strong>Payment data</strong> — handled by Stripe after you click a pay button. We do not receive your card number, expiry, or CVC.</li>
        <li><strong>Technical logs</strong> — our host may keep ordinary request logs (such as IP address and the URL) for security. We do not add our own analytics.</li>
      </ul>
    </article>
    <article class="legal-card"><h2>3. Why we collect it</h2>
      <ul>
        <li><strong>Consent (GDPR Art. 6(1)(a))</strong> — the results email, via the checkbox. You can withdraw consent by emailing us.</li>
        <li><strong>Contract (GDPR Art. 6(1)(b))</strong> — taking a payment and starting the quiz you paid for.</li>
        <li><strong>Legitimate interests (GDPR Art. 6(1)(f))</strong> — keeping the site and the API secure.</li>
      </ul>
    </article>
    <article class="legal-card"><h2>4. How we use it</h2>
      <ul>
        <li>To calculate the estimate you asked for.</li>
        <li>To send the optional results email and occasional updates, only with consent.</li>
        <li>To read and reply to contact messages.</li>
        <li>To take payment through Stripe.</li>
      </ul>
      <p>We do not sell personal data.</p>
    </article>
    <article class="legal-card"><h2>5. Who else processes it</h2>
      <ul>
        <li><strong>Stripe</strong> — only after you click a pay button. <a href="https://stripe.com/privacy">Stripe's privacy policy</a>.</li>
        <li><strong>Mailchimp</strong> — only if the operator has connected it and you opted in to the results email.</li>
        <li><strong>A webhook the operator configures</strong> — the contact form, and the results email if Mailchimp is not connected.</li>
        <li><strong>Railway</strong> — hosts the API. <strong>Netlify</strong> — hosts this website, if that is where it is published.</li>
        <li><strong>Authorities</strong> — if the law requires it.</li>
      </ul>
      <p>The pages themselves do not load advertising, analytics, or font services.</p>
    </article>
    <article class="legal-card"><h2>6. How long we keep it</h2><p>Quiz answers and scores are not written to a database. Emails sent to Mailchimp stay until you unsubscribe or ask us to delete them; we aim to do that within 30 days of a request. Contact messages stay in whatever inbox or webhook the operator connected. Stripe keeps payment records under its own policy.</p></article>
    <article class="legal-card"><h2>7. Your rights</h2><p>If you are in the UK, EEA, or another place with similar rules, you can ask to access, correct, delete, or export your data, and you can withdraw email consent. You can also complain to a regulator such as the ICO in the UK or CNIL in France. Email privacy@mindmetric.app. We aim to answer within 30 days.</p></article>
    <article class="legal-card"><h2>8. International transfers</h2><p>Stripe, Mailchimp, Railway, and Netlify may process data in the United States. Where the GDPR requires it, those providers use a transfer mechanism such as Standard Contractual Clauses.</p></article>
    <article class="legal-card"><h2>9. Cookies and third parties</h2><p>Loading a page does not set a cookie and does not contact Stripe, Google, or any other third party. Fonts are files on this site. Stripe's script is added only after you click a pay or unlock button, and Stripe may then set cookies that are needed to take that payment. We do not use advertising or analytics cookies, so there is no cookie banner on page load.</p></article>
    <article class="legal-card"><h2>10. Changes</h2><p>If this policy changes, the date at the top will change. Continued use after that is how we will treat the new text, except where the law requires something more.</p></article>
  </main>`,
}));

write("terms/index.html", layout({
  title: "Terms of Service | MindMetric",
  description: "Terms for using the MindMetric online IQ quiz, including payments, refunds, and what the score is not.",
  canonicalPath: "/terms/",
  active: "",
  scripts: [],
  body: `<main class="page prose">
    <!-- One set of terms. The live file's second copy was cut off mid-word in section 8. This page uses the complete sentences from both drafts. No country of governing law was stated in either draft, so none was added. -->
    <p class="section-label">Legal</p>
    <h1>Terms of Service</h1>
    <p class="lede">Last updated: 16 December 2026. By using MindMetric you agree to these terms.</p>
    <article class="legal-card"><h2>1. The service</h2><p>MindMetric provides online quizzes for information and education. A result is an estimate from a fixed lookup table. It is not a clinical psychological evaluation and it must not be used on its own for medical, educational placement, or employment decisions.</p></article>
    <article class="legal-card"><h2>2. Who can use it</h2><p>You must be at least 16. If you are in the EU and under 16, GDPR Article 8 requires parental consent, and you should not use the site without it. Using the site means you say you meet this.</p></article>
    <article class="legal-card"><h2>3. Payments and refunds</h2>
      <ul>
        <li>Professional is $3 and Elite is $5. Each is a one-time payment for one attempt, not a subscription.</li>
        <li>Stripe processes the payment. We do not store your card.</li>
        <li>Because the quiz starts right after payment, we do not refund an attempt that has started. If a technical fault stops you finishing, email <a href="mailto:support@mindmetric.app">support@mindmetric.app</a> within 48 hours.</li>
        <li>Prices are in US dollars.</li>
      </ul>
    </article>
    <article class="legal-card"><h2>4. Intellectual property</h2><p>Questions, scoring table, design, and branding belong to MindMetric. You may keep and share your own result. You may not copy the questions or the scoring table.</p></article>
    <article class="legal-card"><h2>5. No warranty</h2><p>The site is provided as is. We do not promise that an estimate will match a supervised test. Conditions, practice, and the short length of the quiz all change the number.</p></article>
    <article class="legal-card"><h2>6. Liability</h2><p>To the fullest extent the law allows, MindMetric is not liable for indirect or consequential loss from using the site or relying on a result. For a claim about a paid quiz, our liability is limited to the amount you paid for that attempt. This does not limit rights that the law says cannot be limited.</p></article>
    <article class="legal-card"><h2>7. Acceptable use</h2>
      <ul>
        <li>Do not use bots or scripts to take quizzes or copy the site.</li>
        <li>Do not share a paid attempt with someone else.</li>
        <li>Do not attack the payment flow.</li>
        <li>Do not use a result to discriminate against someone in work, education, or anywhere else.</li>
      </ul>
    </article>
    <article class="legal-card"><h2>8. Your statutory rights</h2><p>Users in the EU and the UK keep every consumer-protection right the law gives them. Those rights win if a sentence here conflicts with them. Neither of the previous drafts named a country or court, so this version does not add one.</p></article>
    <article class="legal-card"><h2>9. Changes</h2><p>We may update these terms. The date at the top will change. If you keep using the site after that, the new terms apply, except where the law says otherwise.</p></article>
  </main>`,
}));

const urls = [
  "/",
  "/about/",
  "/how-it-works/",
  "/faq/",
  "/blog/",
  "/blog/what-is-a-good-iq-score/",
  "/blog/how-to-get-into-mensa/",
  "/blog/can-you-improve-your-iq-score/",
  "/contact/",
  "/world-map/",
  "/privacy/",
  "/terms/",
];
fs.writeFileSync(path.join(ROOT, "robots.txt"), "User-agent: *\nAllow: /\n\nSitemap: https://mindmetric.app/sitemap.xml\n");
fs.writeFileSync(
  path.join(ROOT, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url><loc>https://mindmetric.app${u}</loc></url>`)
    .join("\n")}\n</urlset>\n`
);
console.log("robots + sitemap");
