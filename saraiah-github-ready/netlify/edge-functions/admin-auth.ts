export default async function adminAuth(request) {
  const username = Netlify.env.get("CMS_USERNAME");
  const password = Netlify.env.get("CMS_PASSWORD");
  if (!username || !password) {
    return new Response("The saraiah. editor is not configured yet. Ask the site owner to finish the private CMS setup.", {
      status: 503, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" }
    });
  }
  const header = request.headers.get("authorization") || "";
  let supplied = "";
  if (header.startsWith("Basic ")) { try { supplied = atob(header.slice(6)); } catch { supplied = ""; } }
  const expected = username + ":" + password;
  let mismatch = supplied.length ^ expected.length;
  const length = Math.max(supplied.length, expected.length);
  for (let i = 0; i < length; i++) mismatch |= (supplied.charCodeAt(i) || 0) ^ (expected.charCodeAt(i) || 0);
  if (mismatch !== 0) {
    return new Response("Sign in to the saraiah. editor.", {
      status: 401, headers: { "www-authenticate": 'Basic realm="saraiah editor", charset="UTF-8"', "cache-control": "no-store", "content-type": "text/plain; charset=utf-8" }
    });
  }
  return;
}
export const config = { path: "/admin.html" };
