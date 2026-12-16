// Forwards form posts to Mailchimp and/or a webhook the owner configures.
// Nothing is stored in this process. Missing configuration is an error,
// not a fake success.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function mailchimpConfig() {
  const apiKey = process.env.MAILCHIMP_API_KEY || "";
  const server = process.env.MAILCHIMP_SERVER_PREFIX || "";
  const audienceId = process.env.MAILCHIMP_AUDIENCE_ID || "";
  return {
    apiKey,
    server,
    audienceId,
    any: Boolean(apiKey || server || audienceId),
    ok: Boolean(apiKey && server && audienceId),
  };
}

function resultsDestination() {
  const mailchimp = mailchimpConfig();
  const webhook = process.env.LEADS_WEBHOOK_URL || "";
  return { mailchimp, webhook };
}

function contactDestination() {
  return process.env.CONTACT_WEBHOOK_URL || process.env.LEADS_WEBHOOK_URL || "";
}

async function postJson(url, body, secretEnv) {
  const headers = { "Content-Type": "application/json" };
  const secret = process.env[secretEnv] || "";
  if (secret) headers.Authorization = `Bearer ${secret}`;
  const response = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) {
    const text = await response.text().catch(() => "");
    const error = new Error(`Delivery failed (${response.status}).`);
    error.detail = text.slice(0, 300);
    throw error;
  }
}

async function subscribeMailchimp(email) {
  const { apiKey, server, audienceId } = mailchimpConfig();
  const auth = Buffer.from(`mindmetric:${apiKey}`).toString("base64");
  const response = await fetch(
    `https://${server}.api.mailchimp.com/3.0/lists/${audienceId}/members`,
    {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email_address: email,
        status: "subscribed",
        tags: ["results-opt-in"],
      }),
      signal: AbortSignal.timeout(10000),
    }
  );
  if (response.ok) return;
  const data = await response.json().catch(() => ({}));
  if (data.title === "Member Exists") return;
  const error = new Error(data.detail || data.title || "Mailchimp rejected the subscription.");
  throw error;
}

function assertEmail(email) {
  if (!email || !EMAIL_RE.test(email) || email.length > 254) {
    const error = new Error("Enter a valid email address.");
    error.status = 400;
    throw error;
  }
}

async function sendResultsLead({ email, consent, tier, iq }) {
  assertEmail(email);
  if (consent !== true) {
    const error = new Error("Consent is required before we can send a report.");
    error.status = 400;
    throw error;
  }
  const { mailchimp, webhook } = resultsDestination();
  if (mailchimp.any && !mailchimp.ok) {
    const error = new Error(
      "Mailchimp is only partly configured. Set MAILCHIMP_API_KEY, MAILCHIMP_SERVER_PREFIX, and MAILCHIMP_AUDIENCE_ID."
    );
    error.status = 503;
    throw error;
  }
  if (mailchimp.ok) {
    await subscribeMailchimp(email);
    return { via: "mailchimp" };
  }
  if (webhook) {
    await postJson(
      webhook,
      {
        kind: "results",
        email,
        consent: true,
        tier: tier || "",
        iq: Number.isInteger(iq) ? iq : null,
        receivedAt: new Date().toISOString(),
      },
      "LEADS_WEBHOOK_SECRET"
    );
    return { via: "webhook" };
  }
  const error = new Error(
    "Results email is not configured. Set the Mailchimp variables or LEADS_WEBHOOK_URL."
  );
  error.status = 503;
  throw error;
}

async function sendContactLead({ name, email, message }) {
  const cleanName = String(name || "").trim();
  const cleanMessage = String(message || "").trim();
  assertEmail(String(email || "").trim());
  if (cleanName.length < 1 || cleanName.length > 120) {
    const error = new Error("Enter your name.");
    error.status = 400;
    throw error;
  }
  if (cleanMessage.length < 1 || cleanMessage.length > 4000) {
    const error = new Error("Enter a message (4000 characters or fewer).");
    error.status = 400;
    throw error;
  }
  const webhook = contactDestination();
  if (!webhook) {
    const error = new Error(
      "Contact form is not configured. Set CONTACT_WEBHOOK_URL or LEADS_WEBHOOK_URL."
    );
    error.status = 503;
    throw error;
  }
  await postJson(
    webhook,
    {
      kind: "contact",
      name: cleanName,
      email: String(email).trim(),
      message: cleanMessage,
      receivedAt: new Date().toISOString(),
    },
    process.env.CONTACT_WEBHOOK_URL ? "CONTACT_WEBHOOK_SECRET" : "LEADS_WEBHOOK_SECRET"
  );
  return { via: "webhook" };
}

module.exports = {
  sendResultsLead,
  sendContactLead,
};
