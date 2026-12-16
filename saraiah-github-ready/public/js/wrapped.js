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
  let slides=[],index=0,activeRows=[];
  years.forEach(year=>{const option=document.createElement("option");option.value=year;option.textContent=year;select.appendChild(option)});
  if(years.length)select.value=years[0];
  function getStats(year){
    const finished=rows.filter(r=>r.status==="Finished" && String(r.endDate||"").startsWith(year));
    const rated=finished.filter(r=>typeof r.rating==="number" && Number.isFinite(r.rating));
    const average=rated.length? rated.reduce((sum,r)=>sum+r.rating,0)/rated.length:0;
    const authorCounts={};
    finished.forEach(r=>(r.author||"Unknown").split(", ").forEach(a=>{authorCounts[a]=(authorCounts[a]||0)+1}));
    const topAuthors=Object.entries(authorCounts).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
    const formats=finished.reduce((acc,r)=>{const key=r.format==="Print"?"Print":r.format==="Ebook"?"Ebook":"Not recorded";acc[key]=(acc[key]||0)+1;return acc},{});
    const fiveStar=rated.filter(r=>r.rating===5);
    const fourPlus=rated.filter(r=>r.rating>=4);
    return {finished,rated,average,topAuthors,formats,fiveStar,fourPlus};
  }
  function buildSlides(year,stats){
    const author=stats.topAuthors[0]||["",0];
    const formatEntries=[["Print","PRINT"],["Ebook","EBOOK"],["Not recorded","NOT RECORDED"]].filter(x=>stats.formats[x[0]]);
    const formatTotal=stats.finished.length||1;
    const formatHTML=formatEntries.map(([key,label])=>'<div class="wrapped-format-row"><div><span>'+label+'</span><strong>'+stats.formats[key]+'</strong></div><div class="wrapped-meter"><i style="width:'+(stats.formats[key]/formatTotal*100)+'%"></i></div></div>').join("");
    const fiveList=stats.fiveStar.length?'<ul class="wrapped-book-list">'+stats.fiveStar.map(r=>'<li><span>'+escapeHTML(r.title)+'</span><small>'+escapeHTML(r.author)+'</small></li>').join("")+'</ul>':'<p>No five-star ratings were recorded for this year.</p>';
    const rounded=stats.average.toFixed(1);
    return [
      '<p class="wrapped-kicker">'+year+' / THE READING RECAP</p><h2>Your year was<br><em>booked.</em></h2><p class="wrapped-copy">A whole year of fictional worlds, suspicious characters and one-more-chapter nights.</p><div class="wrapped-sticker">THE YEAR IN<br>BOOKS ✦</div>',
      '<p class="wrapped-kicker">THE BIG NUMBER</p><div class="wrapped-number">'+stats.finished.length+'</div><h2>finished entries.</h2><p class="wrapped-copy">That's how many books your Margins export marks as finished in '+year+'. Your reading shelf was BUSY.</p>',
      '<p class="wrapped-kicker">YOUR MOST-READ AUTHOR</p><h2 class="wrapped-author">'+escapeHTML(author[0])+'</h2><div class="wrapped-number wrapped-number-small">'+author[1]+'</div><p class="wrapped-copy">entries by this author. Apparently, one book was never going to be enough.</p>',
      '<p class="wrapped-kicker">YOUR RATING ERA</p><div class="wrapped-number wrapped-rating">'+rounded+'<small>/ 5</small></div><h2>average rating.</h2><p class="wrapped-copy">Calculated from '+stats.rated.length+' entries with a rating. You gave '+stats.fourPlus.length+' of them at least four stars.</p><div class="wrapped-rating-track"><i style="width:'+(stats.average/5*100)+'%"></i></div>',
      '<p class="wrapped-kicker">HOW YOU READ</p><h2>Your shelf had<br><em>range.</em></h2><div class="wrapped-formats">'+formatHTML+'</div><p class="wrapped-copy">A mix of paper pages, digital pages and everything in between.</p>',
      '<p class="wrapped-kicker">THE FIVE-STAR SHELF</p><h2>Instant <em>favourites.</em></h2><p class="wrapped-copy">These are the books you rated five stars in '+year+'.</p>'+fiveList,
      '<p class="wrapped-kicker">THAT WAS YOUR YEAR</p><h2>One more chapter?</h2><p class="wrapped-copy">Your next reading era is already waiting. Keep exploring, keep rating, keep finding books that stay with you.</p><a class="wrapped-cta" href="quiz.html">Find your reader personality →</a>'
    ];
  }
  function showSlide(){
    slide.innerHTML=slides[index]||"";
    count.textContent=String(index+1).padStart(2,"0")+" / "+String(slides.length).padStart(2,"0");
    progress.style.width=((index+1)/slides.length*100)+"%";
    back.disabled=index===0;
    next.disabled=false;
    next.textContent=index===slides.length-1?"Start again ↻":"Next →";
  }
  function render(){
    const year=select.value;
    const stats=getStats(year);
    activeRows=stats.finished;
    if(!activeRows.length){stage.hidden=true;empty.hidden=false;return}
    stage.hidden=false;empty.hidden=true;
    slides=buildSlides(year,stats);index=0;
    note.textContent="Based on your Margins export. Entries with a year-only end date are included in the year total; month-by-month details are not inferred.";
    showSlide();
  }
  next.addEventListener("click",()=>{if(index===slides.length-1){index=0}else{index++}showSlide()});
  back.addEventListener("click",()=>{if(index>0){index--}showSlide()});
  select.addEventListener("change",render);
  document.getElementById("wrapped-start").addEventListener("click",()=>{index=0;showSlide();stage.scrollIntoView({behavior:"smooth",block:"start"})});
  if(years.length){render()}else{stage.hidden=true;empty.hidden=false}
})();