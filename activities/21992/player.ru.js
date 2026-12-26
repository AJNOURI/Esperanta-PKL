/* Local offline UI. Hidden cards have no image, description or pair ID in the DOM. */
"use strict";
(() => {
  const lesson=JSON.parse(document.getElementById("lesson-data").textContent);
  const game=new PKLMemory.MemoryGame(lesson.game.pairs);
  const pairById=new Map(lesson.game.pairs.map(p=>[p.id,p]));
  const mediaById=new Map(lesson.media.map(m=>[m.id,m]));
  const $=id=>document.getElementById(id);
  const board=$("board"),status=$("status"),next=$("continue"),feedback=$("feedback");
  const buttons=[];
  function make(tag,cls){const e=document.createElement(tag);if(cls)e.className=cls;return e;}
  function clock(){
    const t=game.elapsedSeconds();
    $("time").textContent=String(Math.floor(t/60)).padStart(2,"0")+":"+String(t%60).padStart(2,"0");
  }
  function metrics(){
    $("pairs").textContent=game.matched+" / "+game.pairs.length;
    $("turns").textContent=String(game.turns);
    $("bar").style.width=(100*game.matched/game.pairs.length)+"%";
    clock();
  }
  function render(){
    for(let i=0;i<game.cards.length;i++){
      const c=game.cards[i],{button,face,caption}=buttons[i];
      const previous=button.dataset.state;
      button.dataset.state=c.state;
      button.setAttribute("aria-disabled",String(c.state!=="hidden"||game.phase==="mismatch"||game.phase==="complete"));
      if(c.state==="hidden"){
        button.setAttribute("aria-label","Карточка "+(i+1)+", скрыта");
        if(previous!=="hidden"){
          const q=make("span","question");q.textContent="?";q.setAttribute("aria-hidden","true");face.replaceChildren(q);caption.textContent="";
        }
      }else{
        const pair=pairById.get(c.pairId),media=mediaById.get(pair.media_id);
        button.setAttribute("aria-label","Карточка "+(i+1)+", "+pair.description+", "+(c.state==="matched"?"пара найдена":"открыта"));
        if(previous==="hidden"||!previous){
          const image=make("img","card-image");image.src=media.path;image.alt="";image.draggable=false;face.replaceChildren(image);
        }
        caption.textContent=c.state==="matched"?pair.description:"";
      }
    }
    feedback.dataset.phase=game.phase;
    next.hidden=game.phase!=="mismatch";
    metrics();
  }
  function flip(i){
    const r=game.flip(i);if(r.type==="ignored")return;
    if(r.type==="first")status.textContent="Выберите вторую карточку.";
    if(r.type==="mismatch")status.textContent="Карточки не совпали. Запомните изображения.";
    if(r.type==="match")status.textContent="Пара найдена: "+pairById.get(r.pairId).description+".";
    if(r.type==="complete")status.textContent=lesson.game.completion_feedback+" Вы нашли все пары.";
    render();
    if(r.type==="mismatch")next.focus();
    if(r.type==="complete")clearInterval(ticker);
  }
  for(let i=0;i<game.cards.length;i++){
    const button=make("button","card"),face=make("span","face"),caption=make("span","caption");
    button.type="button";button.append(face,caption);
    button.addEventListener("click",()=>flip(i));
    board.append(button);buttons.push({button,face,caption});
  }
  next.addEventListener("click",()=>{
    const r=game.continue();if(r.type==="ignored")return;
    status.textContent="Выберите карточку.";render();buttons[r.indices[0]].button.focus();
  });
  // Preload local images without revealing the shuffled card identities.
  for(const media of lesson.media){const img=new Image();img.src=media.path;}
  render();
  const ticker=setInterval(clock,1000);
})();
