(() => {
  const form = document.getElementById("contact-form");
  if (!form) return;

  const status = document.getElementById("contact-status");
  const submitButton = form.querySelector('button[type="submit"]');
  const siteKey = window.SARAIAH_TURNSTILE_SITE_KEY || "";
  const placeholderKey = !siteKey || siteKey === "ADD_TURNSTILE_SITE_KEY_HERE";

  if (placeholderKey) {
    if (status) status.textContent = "The contact form is being set up. Please try again soon.";
    if (submitButton) submitButton.disabled = true;
    return;
  }

  const widget = document.createElement("div");
  widget.className = "cf-turnstile";
  widget.dataset.sitekey = siteKey;
  widget.dataset.theme = "light";
  const statusElement = status || document.createElement("p");
  form.insertBefore(widget, statusElement);

  const turnstileScript = document.createElement("script");
  turnstileScript.src = "https://challenges.cloudflare.com/turnstile/v0/api.js";
  turnstileScript.async = true;
  turnstileScript.defer = true;
  document.head.appendChild(turnstileScript);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!form.reportValidity()) return;

    const token = form.querySelector('[name="cf-turnstile-response"]')?.value || "";
    if (!token) {
      if (status) status.textContent = "Please complete the spam-protection check first.";
      return;
    }

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.dataset.originalText = submitButton.textContent;
      submitButton.textContent = "Sending…";
    }
    if (status) status.textContent = "Sending your message…";

    try {
      const response = await fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { "accept": "application/json" }
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok || !result.ok) {
        throw new Error(result.error || "Your message couldn't be sent. Please try again.");
      }

      window.location.assign("/thank-you.html");
    } catch (error) {
      if (status) status.textContent = error.message || "Your message couldn't be sent. Please try again.";
      if (window.turnstile) window.turnstile.reset();
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = submitButton.dataset.originalText || "Send message";
      }
    }
  });
})();
