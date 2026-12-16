const OWNER = "Saraiah52";
const REPO = "saraiah-website";

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store"
  }
});

function bytesToBase64(bytes) {
  let binary = "";
  const chunkSize = 0x8000;
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
  }
  return btoa(binary);
}

async function githubRequest(url, token, body) {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "accept": "application/vnd.github+json",
      "user-agent": "saraiah-cms/1.0",
      "authorization": "Bearer " + token,
      "x-github-api-version": "2022-11-28",
      "content-type": "application/json"
    },
    body: JSON.stringify(body)
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const accepted = response.headers.get("x-accepted-github-permissions") || "";
    const detail = typeof result.message === "string" ? result.message : "No explanation returned.";
    const permissionHint = accepted ? " Required permission: " + accepted + "." : "";
    throw new Error("GitHub upload error " + response.status + ": " + detail + permissionHint);
  }
  return result;
}

export async function onRequestPost({ request, env }) {
  const token = env.GITHUB_TOKEN || "";
  if (!token) return json({ error: "The GitHub publishing connection is not configured yet." }, 503);

  const mime = (request.headers.get("content-type") || "").toLowerCase();
  const extensions = {
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/webp": "webp",
    "image/gif": "gif"
  };
  const extension = extensions[mime];
  if (!extension) return json({ error: "Only PNG, JPG, WebP and GIF covers are supported." }, 415);

  const bytes = new Uint8Array(await request.arrayBuffer());
  if (!bytes.length || bytes.length > 4 * 1024 * 1024) {
    return json({ error: "Each cover image must be smaller than 4 MB." }, 413);
  }

  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const hash = Array.from(new Uint8Array(digest), (value) =>
    value.toString(16).padStart(2, "0")
  ).join("");
  const path = "assets/covers/uploads/" + hash + "." + extension;

  if (new URL(request.url).searchParams.get("path") !== path) {
    return json({ error: "The cover path did not match the image." }, 400);
  }

  try {
    const result = await githubRequest(
      "https://api.github.com/repos/" + OWNER + "/" + REPO + "/git/blobs",
      token,
      { content: bytesToBase64(bytes), encoding: "base64" }
    );
    return json({ ok: true, path, sha: result.sha });
  } catch (error) {
    console.error("Saraiah cover upload failed:", error);
    return json({
      error: error?.message || "Cover upload failed."
    }, 502);
  }
}

export async function onRequest({ request }) {
  if (request.method !== "POST") return json({ error: "Use POST to upload a cover." }, 405);
  return json({ error: "Method not allowed." }, 405);
}
