function decodeBasicCredentials(header) {
  if (!header || !header.startsWith("Basic ")) return null;
  try {
    const binary = atob(header.slice(6));
    const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

function constantTimeEqual(actual, expected) {
  let mismatch = actual.length ^ expected.length;
  const length = Math.max(actual.length, expected.length);
  for (let index = 0; index < length; index++) {
    mismatch |= (actual.charCodeAt(index) || 0) ^ (expected.charCodeAt(index) || 0);
  }
  return mismatch === 0;
}

export async function onRequest({ request, env, next }) {
  const pathname = new URL(request.url).pathname;
  const isProtectedPath = pathname === "/admin.html" || pathname === "/api/cms-publish" || pathname === "/api/cms-upload-cover" || pathname === "/api/cms-github-check";

  if (!isProtectedPath) return next();

  const username = env.CMS_USERNAME || "";
  const password = env.CMS_PASSWORD || "";
  if (!username || !password) {
    return new Response("The saraiah. editor is not configured yet.", {
      status: 503,
      headers: {
        "content-type": "text/plain; charset=utf-8",
        "cache-control": "no-store"
      }
    });
  }

  const supplied = decodeBasicCredentials(request.headers.get("authorization"));
  const expected = username + ":" + password;
  if (supplied === null || !constantTimeEqual(supplied, expected)) {
    return new Response(
      pathname === "/admin.html" ? "Sign in to the saraiah. editor." : "Sign-in required.",
      {
        status: 401,
        headers: {
          "www-authenticate": 'Basic realm="saraiah editor", charset="UTF-8"',
          "cache-control": "no-store",
          "content-type": "text/plain; charset=utf-8"
        }
      }
    );
  }

  return next();
}
