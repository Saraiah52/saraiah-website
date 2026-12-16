(()=> {
  const select=document.getElementById("wrapped-year");
  const stage=document.getElementById("wrapped-stage");
  const empty=document.getElementById("wrapped-empty");
  const slide=document.getElementById("wrapped-slide");
  const count=document.getElementById("wrapped-count");
  const progress=document.getElementById("wrapped-progress-bar");
  const back=document.getElementById("wrapped-back");
  const next=document.getElementById("wrapped-next");
  const note=document.getElementById("wrapped-note");
  const rows=Array.isArray(READING_DATA)?READING_DATA:[];
  const escapeHTML=value=>String(value==null?"":value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const years=[...new Set(rows.filter(r=>r.status==="Finished" && /^\d{4}/.test(r.endDate||"")).map(r=>String(r.endDate).slice(0,4)))].sort((a,b)=>Number(b)-Number(a));
  let slides=[],index=0;
  years.forEach(year=>{const option=document.createElement("option");option.value=year;option.textContent=year;select.appendChild(option)});
  if(years.length)select.value=years[0];

  function getStats(year){
    const finished=rows.filter(r=>r.status==="Finished" && String(r.endDate||"").startsWith(year));
    const rated=finished.filter(r=>typeof r.rating==="number" && Number.isFinite(r.rating));
    const average=rated.length?rated.reduce((sum,r)=>sum+r.rating,0)/rated.length:0;
    const authorCounts={};
    finished.forEach(r=>(r.author||"Unknown").split(", ").forEach(a=>{authorCounts[a]=(authorCounts[a]||0)+1}));
    const topAuthors=Object.entries(authorCounts).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
    const formats=finished.reduce((acc,r)=>{const key=r.format==="Print"?"Print":r.format==="Ebook"?"Ebook":"Not recorded";acc[key]=(acc[key]||0)+1;return acc},{});
    const fiveStar=rated.filter(r=>r.rating===5);
    const fourPlus=rated.filter(r=>r.rating>=4);
    return {finished,rated,average,topAuthors,formats,fiveStar,fourPlus};
  }
  function buildSlides(year,stats){
    const author=stats.topAuthors[0]||["Not recorded",0];
    const formatEntries=[["Print","Print"],["Ebook","Ebook"],["Not recorded","Not recorded"]].filter(x=>stats.formats[x[0]]);
    const formatTotal=stats.finished.length||1;
    const formatHTML=formatEntries.map(([key,label])=>'<div class="wrapped-format-row"><div class="wrapped-format-label"><span>'+label+'</span><strong>'+stats.formats[key]+'</strong></div><div class="wrapped-meter"><i style="width:'+(stats.formats[key]/formatTotal*100)+'%"></i></div></div>').join("");
    const fiveList=stats.fiveStar.length?'<ul class="wrapped-book-list">'+stats.fiveStar.map(r=>'<li><span>'+escapeHTML(r.title)+'</span><small>'+escapeHTML(r.author)+'</small></li>').join("")+'</ul>':'<p class="wrapped-empty-copy">No five-star ratings were recorded for this year.</p>';
    const rating=stats.average.toFixed(1);
    return [
      '<div class="wrapped-slide-inner"><p class="wrapped-slide-kicker">'+year+' · YOUR YEAR IN BOOKS</p><div class="wrapped-cover-layout"><div><h2>A year<br>well <em>read.</em></h2><p class="wrapped-slide-copy">Your reading life, in pages, plot twists and a few unforgettable characters.</p><div class="wrapped-cover-stat"><strong>'+stats.finished.length+'</strong><span>finished entries<br>in '+year+'</span></div></div><div class="wrapped-book-stack" aria-hidden="true"><i></i><i></i><i></i><b>✦</b></div></div><p class="wrapped-slide-foot">SARAIAH. · READING WRAPPED</p></div>',
      '<div class="wrapped-slide-inner"><p class="wrapped-slide-kicker">THE BIG NUMBER</p><div class="wrapped-number">'+stats.finished.length+'</div><h2>books marked<br><em>finished.</em></h2><p class="wrapped-slide-copy">A whole lot of fictional worlds, suspicious characters and “just one more chapter”.</p><p class="wrapped-slide-foot">'+year+' · BOOKS READ</p></div>',
      '<div class="wrapped-slide-inner"><p class="wrapped-slide-kicker">YOUR MOST-READ AUTHOR</p><p class="wrapped-slide-pretitle">You kept coming back to</p><h2 class="wrapped-author">'+escapeHTML(author[0])+'</h2><div class="wrapped-author-count"><strong>'+author[1]+'</strong><span>finished entries<br>by this author</span></div><p class="wrapped-slide-copy">One book simply wasn’t enough.</p><p class="wrapped-slide-foot">YOUR AUTHOR ERA · '+year+'</p></div>',
      '<div class="wrapped-slide-inner"><p class="wrapped-slide-kicker">YOUR RATING ERA</p><div class="wrapped-rating">'+rating+'<span>/ 5</span></div><h2>average <em>rating.</em></h2><p class="wrapped-slide-copy">From '+stats.rated.length+' rated books. You gave '+stats.fourPlus.length+' of them four stars or more.</p><div class="wrapped-rating-track"><i style="width:'+(stats.average/5*100)+'%"></i></div><p class="wrapped-slide-foot">THE STARS DID NOT LIE · '+year+'</p></div>',
      '<div class="wrapped-slide-inner"><p class="wrapped-slide-kicker">HOW YOU READ</p><h2>Your shelf had<br><em>range.</em></h2><div class="wrapped-formats">'+formatHTML+'</div><p class="wrapped-slide-copy">Print, digital and every page in between.</p><p class="wrapped-slide-foot">YOUR READING MIX · '+year+'</p></div>',
      '<div class="wrapped-slide-inner"><p class="wrapped-slide-kicker">THE FIVE-STAR SHELF</p><h2>Instant <em>favourites.</em></h2><p class="wrapped-slide-copy">The books that earned a perfect score.</p>'+fiveList+'<p class="wrapped-slide-foot">'+stats.fiveStar.length+' FIVE-STAR ENTRIES · '+year+'</p></div>',
      '<div class="wrapped-slide-inner"><p class="wrapped-slide-kicker">UNTIL THE NEXT CHAPTER</p><h2>That was<br><em>your year.</em></h2><p class="wrapped-slide-copy">Here’s to new worlds, brilliant writing and the books that somehow become part of you.</p><a class="wrapped-cta" href="quiz.html">Find your reader personality <span>↗</span></a><p class="wrapped-slide-foot">READ SLOWLY. UNDERLINE EVERYTHING.</p></div>'
    ];
  }
  const classes=["cover","number","author","rating","formats","favourites","closing"];
  function showSlide(){
    slide.className="wrapped-slide wrapped-slide--"+classes[index];
    slide.innerHTML=slides[index]||"";
    count.textContent=String(index+1).padStart(2,"0")+" / "+String(slides.length).padStart(2,"0");
    progress.style.width=((index+1)/slides.length*100)+"%";
    back.disabled=index===0;
    next.disabled=false;
    next.textContent=index===slides.length-1?"Replay ↻":"Next →";
    next.setAttribute("aria-label",index===slides.length-1?"Replay reading recap":"Next slide");
  }
  function render(){
    const year=select.value;
    const stats=getStats(year);
    if(!stats.finished.length){stage.hidden=true;empty.hidden=false;return}
    stage.hidden=false;empty.hidden=true;
    slides=buildSlides(year,stats);index=0;
    note.textContent="Based on your Margins export. Only entries marked Finished with an end date in the selected year are included. Ratings and formats are shown only where recorded.";
    showSlide();
  }
  next.addEventListener("click",()=>{index=index===slides.length-1?0:index+1;showSlide()});
  back.addEventListener("click",()=>{if(index>0){index--;showSlide()}});
  select.addEventListener("change",render);
  document.getElementById("wrapped-start").addEventListener("click",()=>{index=0;showSlide();stage.scrollIntoView({behavior:"smooth",block:"start"})});
  if(years.length){render()}else{stage.hidden=true;empty.hidden=false}
})();