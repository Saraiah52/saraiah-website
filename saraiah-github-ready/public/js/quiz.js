(()=> {
  const questions=[
    {q:"A bookshop has one copy left of a mysterious new release. What makes you grab it?",a:[
      ["The blurb promises a twist I won't see coming.","plot"],
      ["The map on the inside cover. I want to explore that world.","world"],
      ["The characters sound complicated and impossible to forget.","character"],
      ["The writing feels atmospheric from the very first line.","mood"]
    ]},
    {q:"Your perfect opening chapter begins with…",a:[
      ["A strange clue and a question nobody can answer.","plot"],
      ["A new world with its own rules, history and secrets.","world"],
      ["A character making a decision they'll regret.","character"],
      ["A vivid setting that makes me want to live inside the pages.","mood"]
    ]},
    {q:"You're halfway through a book and fully invested. What's keeping you there?",a:[
      ["I need to know what is really going on.","plot"],
      ["I don't want to leave this world.","world"],
      ["I care far too much about these people now.","character"],
      ["The atmosphere and writing are just perfect.","mood"]
    ]},
    {q:"A friend asks you to recommend a book. What do you ask first?",a:[
      ["Do you like mysteries, secrets and plot twists?","plot"],
      ["Would you read fantasy or something with a big fictional world?","world"],
      ["Do you want characters you'll get attached to?","character"],
      ["What sort of reading mood are you after?","mood"]
    ]},
    {q:"The author drops a massive plot twist. Your immediate reaction?",a:[
      ["I KNEW something was off. Let me revisit the clues.","plot"],
      ["Wait, how does this change the world and its rules?","world"],
      ["But what does this mean for my favourite character?!","character"],
      ["I need a minute. That scene was CINEMA.","mood"]
    ]},
    {q:"At the library, where do you head first?",a:[
      ["Mystery and thriller, obviously.","plot"],
      ["Fantasy shelves and the biggest series I can find.","world"],
      ["Contemporary fiction with emotional, character-led stories.","character"],
      ["The shelf with the most intriguing covers and titles.","mood"]
    ]},
    {q:"When you finish a brilliant book, what stays with you longest?",a:[
      ["The reveal. I keep thinking about how it all connected.","plot"],
      ["The world, its magic and all the things left to explore.","world"],
      ["The characters and the way they changed.","character"],
      ["A particular scene, line or feeling I can't quite explain.","mood"]
    ]},
    {q:"Choose your ideal reading-night setup.",a:[
      ["A locked-door mystery and absolutely no spoilers.","plot"],
      ["A sprawling fantasy series and a whole evening to disappear into it.","world"],
      ["A heart-stopping character drama and snacks for emotional support.","character"],
      ["A beautiful book, a cosy corner and a playlist for the mood.","mood"]
    ]}
  ];
  const results={
    plot:{name:"The Plot Detective",tag:"CLUE COLLECTOR · TWIST SPOTTER",copy:"You read with your detective brain switched on. Hidden motives, suspicious details and a perfectly timed reveal are your idea of a good time. You love a story that keeps you guessing and rewards every little clue.",line:"Your bookshelf is full of secrets worth uncovering."},
    world:{name:"The World Wanderer",tag:"WORLD BUILDER · ESCAPE ARTIST",copy:"You don't just read a book, you move in. Give you rich world-building, strange places, magic systems and a series that keeps expanding. You love discovering a world with enough detail to get wonderfully lost in.",line:"Your next favourite book needs a map."},
    character:{name:"The Character Collector",tag:"PEOPLE PERSON · FEELING EVERYTHING",copy:"For you, the heart of a book is its people. You get attached, root for them, question their decisions and remember them long after the final page. Give you layered characters and relationships that feel real.",line:"You came for the story and stayed for the characters."},
    mood:{name:"The Atmosphere Curator",tag:"VIBE SEEKER · PROSE APPRECIATOR",copy:"You notice the little things: the setting, the language, the mood and the scenes that feel like a film. A book needs a certain atmosphere to pull you in, and when it does, you're completely there.",line:"Your reading life has its own soundtrack."}
  };
  const card=document.getElementById("quiz-card"),result=document.getElementById("quiz-result"),questionEl=document.getElementById("quiz-question"),optionsEl=document.getElementById("quiz-options"),stepEl=document.getElementById("quiz-step"),bar=document.getElementById("quiz-progress-bar"),back=document.getElementById("quiz-back"),next=document.getElementById("quiz-next");
  const answers=new Array(questions.length).fill(null);
  let current=0;
  function render(){
    const item=questions[current];
    stepEl.textContent="QUESTION "+(current+1)+" OF "+questions.length;
    bar.style.width=((current+1)/questions.length*100)+"%";
    questionEl.textContent=item.q;
    optionsEl.innerHTML=item.a.map((choice,i)=>'<button type="button" class="quiz-option'+(answers[current]===i?" selected":"")+'" data-answer="'+i+'" aria-pressed="'+(answers[current]===i)+'"><span class="quiz-option-letter">'+String.fromCharCode(65+i)+'</span><span>'+choice[0]+'</span></button>').join("");
    back.disabled=current===0;
    next.disabled=answers[current]===null;
    next.textContent=current===questions.length-1?"Reveal my reader type ✦":"Next →";
  }
  optionsEl.addEventListener("click",event=>{
    const button=event.target.closest("[data-answer]");
    if(!button)return;
    answers[current]=Number(button.dataset.answer);
    render();
  });
  back.addEventListener("click",()=>{if(current>0){current--;render()}});
  next.addEventListener("click",()=>{
    if(answers[current]===null)return;
    if(current<questions.length-1){current++;render();return}
    showResult();
  });
  function showResult(){
    const scores={plot:0,world:0,character:0,mood:0};
    answers.forEach((answer,index)=>{scores[questions[index].a[answer][1]]++});
    const winner=Object.keys(scores).sort((a,b)=>scores[b]-scores[a]||a.localeCompare(b))[0];
    const item=results[winner];
    card.hidden=true;result.hidden=false;
    result.innerHTML='<p class="eyebrow">YOUR READER PERSONALITY</p><div class="quiz-result-star">✦</div><p class="quiz-result-tag">'+item.tag+'</p><h2>'+item.name+'</h2><p class="quiz-result-copy">'+item.copy+'</p><p class="quiz-result-line">'+item.line+'</p><div class="quiz-result-actions"><button class="btn" type="button" id="quiz-again">Take it again</button><a class="quiz-text-link" href="wrapped.html">See your Reading Wrapped →</a></div>';
    document.getElementById("quiz-again").addEventListener("click",()=>{
      answers.fill(null);current=0;result.hidden=true;card.hidden=false;render();card.scrollIntoView({behavior:"smooth",block:"start"});
    });
    result.scrollIntoView({behavior:"smooth",block:"start"});
  }
  render();
})();