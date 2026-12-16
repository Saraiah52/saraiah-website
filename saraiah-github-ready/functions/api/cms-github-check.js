const OWNER = "Saraiah52";
const REPO = "saraiah-website";

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store"
  }
});

async function githubRequest(env, path, method = "GET", body) {
  const token = env.GITHUB_TOKEN || "";
  const response = await fetch("https://api.github.com" + path, {
    method,
    headers: {
      "accept": "application/vnd.github+json",
      "user-agent": "saraiah-cms/1.0",
      "authorization": "Bearer " + token,
      "x-github-api-version": "2022-11-28",
      ...(body ? { "content-type": "application/json" } : {})
    },
    ...(body ? { body: JSON.stringify(body) } : {})
  });

  const raw = await response.text();
  let data = null;
  try { data = raw ? JSON.parse(raw) : null; } catch { data = null; }

  return {
    ok: response.ok,
    status: response.status,
    data,
    raw: raw.slice(0, 500),
    headers: {
      acceptedPermissions: response.headers.get("x-accepted-github-permissions") || null,
      requestId: response.headers.get("x-github-request-id") || null,
      rateLimitRemaining: response.headers.get("x-ratelimit-remaining") || null,
      ssoRequired: Boolean(response.headers.get("x-github-sso"))
    }
  };
}

export async function onRequestGet({ env }) {
  const token = env.GITHUB_TOKEN || "";
  if (!token) return json({ ok: false, error: "GITHUB_TOKEN is missing from this Cloudflare environment." }, 503);

  try {
    const user = await githubRequest(env, "/user");
    if (!user.ok) {
      return json({
        ok: false,
        stage: "identify-token",
        status: user.status,
        message: user.data?.message || user.raw || "GitHub did not return an explanation.",
        headers: user.headers
      });
    }

    const repo = await githubRequest(env, "/repos/" + OWNER + "/" + REPO);
    if (!repo.ok) {
      return json({
        ok: false,
        stage: "read-repository",
        githubAccount: user.data?.login || null,
        status: repo.status,
        message: repo.data?.message || repo.raw || "GitHub did not return an explanation.",
        headers: repo.headers
      });
    }

    const blob = await githubRequest(
      env,
      "/repos/" + OWNER + "/" + REPO + "/git/blobs",
      "POST",
      { content: "saraiah CMS connection test", encoding: "utf-8" }
    );

    return json({
      ok: blob.ok,
      githubAccount: user.data?.login || null,
      repository: (repo.data?.full_name || OWNER + "/" + REPO),
      repositoryPermissions: {
        pull: repo.data?.permissions?.pull ?? null,
        push: repo.data?.permissions?.push ?? null,
        admin: repo.data?.permissions?.admin ?? null
      },
      blobUpload: {
        ok: blob.ok,
        status: blob.status,
        message: blob.data?.message || (blob.ok ? "GitHub accepted the test upload." : blob.raw || "GitHub did not return an explanation."),
        acceptedPermissions: blob.headers.acceptedPermissions,
        requestId: blob.headers.requestId,
        rateLimitRemaining: blob.headers.rateLimitRemaining,
        ssoRequired: blob.headers.ssoRequired
      },
      note: blob.ok
        ? "The test created an unreferenced Git blob only. It did not modify any branch or website files."
        : "No repository files or branches were changed."
    });
  } catch (error) {
    console.error("Saraiah GitHub connection check failed:", error);
    return json({
      ok: false,
      stage: "connection",
      error: "Could not complete the GitHub connection check."
    }, 502);
  }
}

export async function onRequest({ request }) {
  if (request.method !== "GET") return json({ error: "Use GET for the connection check." }, 405);
  return json({ error: "Method not allowed." }, 405);
}
