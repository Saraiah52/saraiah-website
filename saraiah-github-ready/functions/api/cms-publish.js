const OWNER = "Saraiah52";
const REPO = "saraiah-website";
const ROOT = "saraiah-github-ready/public/";

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store"
  }
});

function validPath(path) {
  return path === "js/reviews-data.js" ||
    path === "js/tbr-data.js" ||
    path === "js/favourites-data.js" ||
    path === "js/site-data.js" ||
    path === "js/authors-data.js" ||
    path === "authors.html" ||
    path === "sitemap.xml" ||
    /^reviews\/[a-z0-9]+(?:-[a-z0-9]+)*\.html$/.test(path) ||
    /^authors\/[a-z0-9]+(?:-[a-z0-9]+)*\.html$/.test(path);
}

async function githubRequest(env, path, method = "GET", body) {
  const token = env.GITHUB_TOKEN || "";
  if (!token) throw new Error("The GitHub publishing connection is not configured yet.");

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

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error("GitHub rejected the publishing request (" + response.status + "). Check the token's repository Contents permission.");
  }
  return data;
}

export async function onRequestPost({ request, env }) {
  const branch = env.CMS_GITHUB_BRANCH || "";
  if (!env.GITHUB_TOKEN || !branch) {
    return json({ error: "The secure publishing connection is not fully configured yet." }, 503);
  }

  const contentLength = Number(request.headers.get("content-length") || "0");
  if (contentLength > 1500000) {
    return json({ error: "Publishing data is too large. Covers must be uploaded separately." }, 413);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "The publishing request was not valid JSON." }, 400);
  }

  const files = body?.files;
  const assets = body?.assets || [];
  const deletions = body?.deletions || [];
  if (!Array.isArray(files) || files.length < 1 || files.length > 100 ||
      !Array.isArray(assets) || assets.length > 30 ||
      !Array.isArray(deletions) || deletions.length > 100) {
    return json({ error: "The publishing package has an invalid file list." }, 400);
  }

  const seen = new Set();
  const treeEntries = [];

  try {
    const encodedBranch = encodeURIComponent(branch);
    const ref = await githubRequest(
      env,
      "/repos/" + OWNER + "/" + REPO + "/git/ref/heads/" + encodedBranch
    );
    const parent = ref.object?.sha;
    if (!parent) throw new Error("Could not read the target branch.");

    const commit = await githubRequest(
      env,
      "/repos/" + OWNER + "/" + REPO + "/git/commits/" + parent
    );
    const baseTree = commit.tree?.sha;
    if (!baseTree) throw new Error("Could not read the target branch tree.");

    for (const file of files) {
      if (!file || typeof file.path !== "string" ||
          typeof file.content !== "string" || !validPath(file.path) ||
          seen.has(file.path)) {
        return json({ error: "A file path or file entry was not allowed." }, 400);
      }
      if (file.content.length > 400000 || file.content.includes("data:image/")) {
        return json({ error: "A file is too large or still contains embedded image data. Try publishing again so covers can be stored separately." }, 413);
      }

      seen.add(file.path);
      const blob = await githubRequest(
        env,
        "/repos/" + OWNER + "/" + REPO + "/git/blobs",
        "POST",
        { content: file.content, encoding: "utf-8" }
      );
      treeEntries.push({
        path: ROOT + file.path,
        mode: "100644",
        type: "blob",
        sha: blob.sha
      });
    }

    for (const asset of assets) {
      if (!asset || typeof asset.path !== "string" ||
          typeof asset.sha !== "string" ||
          !/^assets\/covers\/uploads\/[a-f0-9]{64}\.(png|jpg|webp|gif)$/.test(asset.path) ||
          !/^[a-f0-9]{40}$/.test(asset.sha) || seen.has(asset.path)) {
        return json({ error: "A cover image entry was not valid." }, 400);
      }
      seen.add(asset.path);
      treeEntries.push({
        path: ROOT + asset.path,
        mode: "100644",
        type: "blob",
        sha: asset.sha
      });
    }

    for (const path of deletions) {
      if (typeof path !== "string" ||
          !/^authors\/[a-z0-9]+(?:-[a-z0-9]+)*\.html$/.test(path) ||
          seen.has(path)) {
        return json({ error: "An author page deletion was not allowed." }, 400);
      }
      seen.add(path);
      treeEntries.push({
        path: ROOT + path,
        mode: "100644",
        type: "blob",
        sha: null
      });
    }

    const tree = await githubRequest(
      env,
      "/repos/" + OWNER + "/" + REPO + "/git/trees",
      "POST",
      { base_tree: baseTree, tree: treeEntries }
    );
    const nextCommit = await githubRequest(
      env,
      "/repos/" + OWNER + "/" + REPO + "/git/commits",
      "POST",
      {
        message: "Publish Saraiah website updates",
        tree: tree.sha,
        parents: [parent]
      }
    );

    await githubRequest(
      env,
      "/repos/" + OWNER + "/" + REPO + "/git/refs/heads/" + encodedBranch,
      "PATCH",
      { sha: nextCommit.sha, force: false }
    );

    return json({
      ok: true,
      commit: nextCommit.sha,
      files: files.length,
      covers: assets.length
    });
  } catch (error) {
    console.error("Saraiah CMS publish failed:", error);
    return json({
      error: error?.message || "Publishing failed. Your editor data is still saved."
    }, 502);
  }
}

export async function onRequest({ request }) {
  if (request.method !== "POST") return json({ error: "Use POST to publish." }, 405);
  return json({ error: "Method not allowed." }, 405);
}
