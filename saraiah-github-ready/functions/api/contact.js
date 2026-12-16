const ALLOWED_HOSTNAMES = new Set(["saraiah.com", "www.saraiah.com"]);
const MAX_CONTENT_LENGTH = 16000;

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store"
  }
});

function cleanText(value, maxLength) {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLength);
}

function validEmail(value) {
  return /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(value) && value.length <= 254;
}

async function verifyTurnstile(token, secret, remoteIp) {
  const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      secret,
      response: token,
      ...(remoteIp ? { remoteip: remoteIp } : {})
    })
  });

  if (!response.ok) return { success: false };
  return response.json().catch(() => ({ success: false }));
}

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    return json({ error: "This form could not be submitted from this page." }, 403);
  }

  const contentLength = Number(request.headers.get("content-length") || "0");
  if (contentLength > MAX_CONTENT_LENGTH) {
    return json({ error: "Your message is too long. Please shorten it and try again." }, 413);
  }

  const required = [
    "TURNSTILE_SECRET_KEY",
    "CF_EMAIL_API_TOKEN",
    "CF_ACCOUNT_ID",
    "CONTACT_TO_EMAIL",
    "CONTACT_FROM_EMAIL"
  ];
  if (required.some((key) => !env[key])) {
    console.error("Contact form is missing one or more required Cloudflare settings.");
    return json({ error: "The contact form is still being set up. Please try again later." }, 503);
  }

  let form;
  try {
    form = await request.formData();
  } catch {
    return json({ error: "The form submission could not be read. Please try again." }, 400);
  }

  // Honeypot: real visitors leave this hidden field empty.
  if (cleanText(form.get("bot-field"), 200)) {
    return json({ ok: true });
  }

  const name = cleanText(form.get("name"), 100);
  const senderEmail = cleanText(form.get("email"), 254);
  const topic = cleanText(form.get("topic"), 150);
  const message = cleanText(form.get("message"), 5000);
  const turnstileToken = cleanText(form.get("cf-turnstile-response"), 2048);

  if (!name || !validEmail(senderEmail) || !message) {
    return json({ error: "Please check your name, email address and message." }, 400);
  }
  if (!turnstileToken) {
    return json({ error: "Please complete the spam-protection check and try again." }, 400);
  }

  const verification = await verifyTurnstile(
    turnstileToken,
    env.TURNSTILE_SECRET_KEY,
    request.headers.get("CF-Connecting-IP") || ""
  );

  if (!verification.success || !ALLOWED_HOSTNAMES.has(verification.hostname)) {
    return json({ error: "The spam-protection check expired. Please try again." }, 400);
  }

  const text = [
    "A new message was sent through saraiah.com.",
    "",
    "Name: " + name,
    "Email: " + senderEmail,
    "Subject: " + (topic || "(not provided)"),
    "",
    "Message:",
    message
  ].join("\n");

  const emailResponse = await fetch(
    "https://api.cloudflare.com/client/v4/accounts/" +
      encodeURIComponent(env.CF_ACCOUNT_ID) +
      "/email/sending/send",
    {
      method: "POST",
      headers: {
        "authorization": "Bearer " + env.CF_EMAIL_API_TOKEN,
        "content-type": "application/json"
      },
      body: JSON.stringify({
        from: {
          address: env.CONTACT_FROM_EMAIL,
          name: "saraiah. website"
        },
        to: [env.CONTACT_TO_EMAIL],
        reply_to: {
          address: senderEmail,
          name
        },
        subject: "New message from saraiah.com",
        text
      })
    }
  );

  const emailResult = await emailResponse.json().catch(() => ({}));
  if (!emailResponse.ok || !emailResult.success) {
    console.error("Cloudflare Email Sending rejected a contact message.", {
      status: emailResponse.status,
      messages: Array.isArray(emailResult.errors)
        ? emailResult.errors.map((item) => item.message).filter(Boolean).slice(0, 3)
        : []
    });
    return json({
      error: "Your message couldn't be sent right now. Please try again later."
    }, 502);
  }

  return json({ ok: true });
}

export async function onRequest({ request }) {
  if (request.method !== "POST") {
    return json({ error: "Use POST to send a message." }, 405);
  }
  return json({ error: "Method not allowed." }, 405);
}
