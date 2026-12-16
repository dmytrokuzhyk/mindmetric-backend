// Fixed lookup from percent correct. No randomness.
// These IQ numbers are the floors of the bands the old page used
// before it added a random offset on top. They are an internal
// table for this online quiz, not a clinical norm.

const BANDS = [
  { minPercent: 96, iq: 145, category: "Very high" },
  { minPercent: 90, iq: 135, category: "High" },
  { minPercent: 80, iq: 125, category: "Above average" },
  { minPercent: 70, iq: 115, category: "Above average" },
  { minPercent: 55, iq: 105, category: "Average" },
  { minPercent: 40, iq: 95, category: "Average" },
  { minPercent: 0, iq: 80, category: "Developing" },
];

const DESCRIPTIONS = {
  "Very high": "You answered nearly all of the questions correctly. This number comes from a fixed lookup table.",
  High: "You answered most of the questions correctly. This number comes from a fixed lookup table.",
  "Above average": "You answered more questions correctly than not. This number comes from a fixed lookup table.",
  Average: "Your percent correct lands in the middle of this quiz's lookup table.",
  Developing: "Several questions were missed. The number still comes from the same fixed lookup table.",
};

const DISCLAIMER =
  "This is an online estimate, not a clinical IQ test. It is not for medical, educational, or employment decisions, and it does not indicate eligibility for Mensa or any other program.";

const DOMAIN_LABELS = {
  verbal: "Verbal reasoning",
  numerical: "Numerical reasoning",
  logical: "Logical deduction",
  pattern: "Pattern recognition",
  spatial: "Abstract and spatial",
};

function bandFor(percent) {
  for (const band of BANDS) {
    if (percent >= band.minPercent) return band;
  }
  return BANDS[BANDS.length - 1];
}

// Abramowitz and Stegun approximation of the standard normal CDF.
// Used only to place the lookup score on a normal curve (mean 100, SD 15).
function normalCdf(z) {
  const sign = z < 0 ? -1 : 1;
  const x = Math.abs(z) / Math.SQRT2;
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const p = 0.3275911;
  const t = 1 / (1 + p * x);
  const erf = 1 - ((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);
  return 0.5 * (1 + sign * erf);
}

function percentileFromIq(iq) {
  const z = (iq - 100) / 15;
  const pct = Math.round(normalCdf(z) * 100);
  if (pct < 1) return 1;
  if (pct > 99) return 99;
  return pct;
}

function scoreAttempt(questions, submitted) {
  const byId = new Map(questions.map((q) => [q.id, q]));
  const chosen = new Map();
  for (const item of submitted || []) {
    if (!item || !byId.has(item.id)) continue;
    if (chosen.has(item.id)) continue;
    const choice = item.choice;
    chosen.set(item.id, Number.isInteger(choice) ? choice : null);
  }

  let correct = 0;
  const domainTotals = {};
  const review = [];

  for (const question of questions) {
    const choice = chosen.has(question.id) ? chosen.get(question.id) : null;
    const isCorrect = choice === question.answer;
    if (isCorrect) correct += 1;
    if (!domainTotals[question.domain]) {
      domainTotals[question.domain] = { correct: 0, total: 0 };
    }
    domainTotals[question.domain].total += 1;
    if (isCorrect) domainTotals[question.domain].correct += 1;
    review.push({
      id: question.id,
      prompt: question.prompt,
      yourAnswer: Number.isInteger(choice) ? question.options[choice] || null : null,
      correctAnswer: question.options[question.answer],
      correct: isCorrect,
    });
  }

  const total = questions.length;
  const percent = total === 0 ? 0 : Math.round((correct / total) * 100);
  const band = bandFor(percent);

  return {
    iq: band.iq,
    category: band.category,
    description: DESCRIPTIONS[band.category],
    disclaimer: DISCLAIMER,
    percentile: percentileFromIq(band.iq),
    percentileNote:
      "Position of this lookup score on a normal curve (mean 100, SD 15). Not a ranking of people who took this quiz.",
    correct,
    total,
    percent,
    domains: Object.entries(domainTotals).map(([key, value]) => ({
      key,
      label: DOMAIN_LABELS[key] || key,
      correct: value.correct,
      total: value.total,
      percent: Math.round((value.correct / value.total) * 100),
    })),
    review,
  };
}

module.exports = {
  BANDS,
  DISCLAIMER,
  bandFor,
  percentileFromIq,
  scoreAttempt,
};
