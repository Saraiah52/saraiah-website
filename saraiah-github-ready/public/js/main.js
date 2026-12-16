// The CMS stores browser-local edits here. Export the data files from admin.html to publish changes for everyone.
try {
  const saved = JSON.parse(localStorage.getItem("saraiah-cms-data") || "null");
  if (saved) {
    if (Array.isArray(saved.reviews)) REVIEWS.splice(0, REVIEWS.length, ...saved.reviews);
    if (Array.isArray(saved.tbr)) TBR.splice(0, TBR.length, ...saved.tbr);
    if (saved.siteInfo) Object.assign(SITE_INFO, saved.siteInfo);
  }
} catch (e) { console.warn("Could not load saved Saraiah CMS data", e); }
const ROOT = document.body.dataset.root || "";
const PAGE = document.body.dataset.page || "";
const imageSrc = src => /^(data:image\/|https?:\/\/)/i.test(src || "") ? src : ROOT + (src || "");
const stars = n => '<span class="stars" role="img" aria-label="' + n + ' out of 5 stars">' + "★".repeat(n) + '<span class="off">' + "★".repeat(5 - n) + "</span></span>";
const link = (href, label, key) => `<a href="${ROOT}${href}"${PAGE === key ? ' aria-current="page"' : ""}>${label}</a>`;
document.getElementById("site-header").innerHTML = `<div class="wrap bar"><a class="brand" href="${ROOT}index.html" aria-label="saraiah. home"><img src="${ROOT}assets/logo-mark.png" alt=""><span>saraiah.</span></a><nav aria-label="Main">${link("index.html","Home","home")}${link("reviews.html","Reviews","reviews")}${link("tbr.html","TBR","tbr")}${link("about.html","About","about")}</nav></div>`;
document.getElementById("site-footer").innerHTML = `<div class="wrap foot"><div><a class="brand" href="${ROOT}index.html"><img src="${ROOT}assets/logo-mark.png" alt=""><span>saraiah.</span></a><p class="tag">Read slowly. Underline everything.</p></div><nav aria-label="Footer">${link("index.html","Home","")}${link("reviews.html","Reviews","")}${link("tbr.html","TBR","")}${link("about.html","About","")}${link("contact.html","Get in touch","")}</nav><p class="copy">© ${new Date().getFullYear()} saraiah. All rights reserved.</p></div>`;
const card = r => `<a class="card" href="${ROOT}reviews/${r.slug}.html" data-genres="${r.genres.join("|")}"><div class="cover"><img src="${imageSrc(r.cover)}" alt="Cover of ${r.title}"></div><div class="info"><p class="genre">${r.genres.join(", ")}</p><h3>${r.title}</h3><p class="by">by ${r.author}</p>${stars(r.rating)}<p class="ex">${r.excerpt}</p><span class="more">Read the full review</span></div></a>`;
const latest = document.getElementById("latest");
if (latest) latest.innerHTML = REVIEWS.slice(0, 3).map(card).join("");
const grid = document.getElementById("grid");
if (grid) {
  const filters = document.getElementById("filters");
  const cats = [...new Set(REVIEWS.flatMap(r => r.genres))];
  filters.innerHTML = ["All reviews", ...cats].map((c, i) => `<button type="button" aria-pressed="${i === 0}" data-f="${i ? c : ""}">${c}</button>`).join("");
  grid.innerHTML = REVIEWS.map(card).join("");
  filters.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    filters.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b));
    grid.querySelectorAll(".card").forEach(c => c.hidden = b.dataset.f && !c.dataset.genres.split("|").includes(b.dataset.f));
  });
}

const tbr = document.getElementById("tbr");
if (tbr) {
  const item = b => `<li class="tbr-item">${b.cover ? `<img src="${imageSrc(b.cover)}" alt="Cover of ${b.title}">` : '<span class="spine" aria-hidden="true"></span>'}<div><h3>${b.title}</h3><p class="by">by ${b.author}</p>${b.genre ? `<p class="genre">${b.genre}</p>` : ""}${b.note ? `<p class="ex">${b.note}</p>` : ""}</div></li>`;
  tbr.innerHTML = TBR.map(item).join("");
  document.getElementById("tbr-empty").hidden = TBR.length > 0;
  const n = document.getElementById("tbr-count");
  if (TBR.length) n.textContent = TBR.length + (TBR.length === 1 ? " book" : " books") + " and counting.";
}

// Homepage personal touches. Edit js/site-data.js to change these.
if (typeof SITE_INFO !== "undefined") {
  const reading = document.getElementById("current-reading");
  const note = document.getElementById("current-note");
  const thought = document.getElementById("favourite-thought");
  const thoughtBy = document.getElementById("favourite-thought-by");
  if (reading && SITE_INFO.currentlyReading) reading.textContent = SITE_INFO.currentlyReading + (SITE_INFO.currentAuthor ? " by " + SITE_INFO.currentAuthor : "");
  if (note && SITE_INFO.currentNote) note.textContent = SITE_INFO.currentNote;
  if (thought && SITE_INFO.favouriteThought) thought.textContent = SITE_INFO.favouriteThought;
  if (thoughtBy && SITE_INFO.favouriteThoughtBy) thoughtBy.textContent = "— " + SITE_INFO.favouriteThoughtBy;
}
