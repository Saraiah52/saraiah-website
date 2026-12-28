// Public pages always use the committed data files. The admin editor restores
// browser drafts separately and merges them with the repository data safely.
const ROOT = document.body.dataset.root || "";
const PAGE = document.body.dataset.page || "";
const imageSrc = src => /^(data:image\/|https?:\/\/)/i.test(src || "") ? src : ROOT + (src || "");
const stars = n => '<span class="stars" role="img" aria-label="' + n + ' out of 5 stars">' + "★".repeat(n) + '<span class="off">' + "★".repeat(5 - n) + "</span></span>";
const link = (href, label, key) => `<a href="${ROOT}${href}"${PAGE === key ? ' aria-current="page"' : ""}>${label}</a>`;
document.getElementById("site-header").innerHTML = `<div class="wrap bar"><a class="brand" href="${ROOT}index.html" aria-label="saraiah. home"><img src="${ROOT}assets/logo-mark.png" alt=""><span>saraiah.</span></a><nav aria-label="Main">${link("index.html","Home","home")}${link("reviews.html","Reviews","reviews")}${link("authors.html","Authors","authors")}${link("faves.html","Faves","faves")}${link("tbr.html","TBR","tbr")}${link("quiz.html","Quiz","quiz")}${link("about.html","About","about")}</nav></div>`;
document.getElementById("site-footer").innerHTML = `<div class="wrap foot"><div><a class="brand" href="${ROOT}index.html"><img src="${ROOT}assets/logo-mark.png" alt=""><span>saraiah.</span></a><p class="tag">Read slowly. Underline everything.</p></div><nav aria-label="Footer">${link("index.html","Home","")}${link("reviews.html","Reviews","")}${link("faves.html","Faves","")}${link("tbr.html","TBR","")}${link("quiz.html","Reader quiz","")}${link("about.html","About","")}${link("contact.html","Get in touch","")}</nav><p class="copy">© ${new Date().getFullYear()} saraiah. All rights reserved.</p></div>`;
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


const favesGrid = document.getElementById("faves-grid");
if (favesGrid) {
  const safeHTML = value => String(value ?? "").replace(/[&<>"']/g, char => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  })[char]);
  const favourites = Array.isArray(FAVOURITES) ? FAVOURITES : [];
  favesGrid.innerHTML = favourites.map(book => {
    const title = safeHTML(book.title || "Untitled book");
    const author = safeHTML(book.author || "");
    const cover = book.cover
      ? '<img src="' + safeHTML(imageSrc(book.cover)) + '" alt="Cover of ' + title + '">'
      : '<div class="fave-placeholder" aria-hidden="true">A favourite read</div>';
    const note = book.note ? '<p class="fave-note">' + safeHTML(book.note).replace(/\n/g, "<br>") + '</p>' : "";
    return '<article class="fave-card"><div class="fave-cover">' + cover + '</div><div class="fave-copy"><h2>' + title + '</h2>' + (author ? '<p class="by">by ' + author + '</p>' : '') + note + '</div></article>';
  }).join("");
  const empty = document.getElementById("faves-empty");
  if (empty) empty.hidden = favourites.length > 0;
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


// Search and filter the author directory without leaving the page.
const authorsGrid = document.getElementById("authors-grid");
if (authorsGrid) {
  const search = document.getElementById("author-search");
  const cards = [...authorsGrid.querySelectorAll("[data-author-card]")];
  const count = document.getElementById("authors-result-count");
  const empty = document.getElementById("authors-empty");
  const updateAuthors = () => {
    const query = (search?.value || "").trim().toLocaleLowerCase();
    let visible = 0;
    cards.forEach(card => {
      const matches = (card.dataset.authorName || "").toLocaleLowerCase().includes(query);
      card.hidden = !matches;
      if (matches) visible++;
    });
    if (count) count.textContent = "Showing " + visible + (visible === 1 ? " author" : " authors");
    if (empty) empty.hidden = visible > 0;
  };
  search?.addEventListener("input", updateAuthors);
  updateAuthors();
}
