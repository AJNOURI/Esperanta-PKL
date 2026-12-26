(function(){
  "use strict";
  const lesson=JSON.parse(document.getElementById("lesson-data").textContent);
  const q=lesson.quiz,u=q.ui,engine=PKLQuiz.create(q);
  const $=id=>document.getElementById(id);
  const answers=$("answers"),check=$("check"),solution=$("solution"),retry=$("retry");
  const media=lesson.media.find(m=>m.id===q.image_media_id);
  $("handshape").src=media.path;$("handshape").alt=q.image_alt;
  $("question").textContent=q.question;
  check.textContent=u.checkAnswerButton;solution.textContent=u.showSolutionButton;retry.textContent=u.tryAgainButton;
  const zoom=$("zoom"),figure=$("figure");
  zoom.hidden=!q.image_zoom;
  zoom.addEventListener("click",()=>{
    const expanded=figure.classList.toggle("expanded");
    zoom.textContent=expanded?"Malgrandigi":"Pligrandigi";
    zoom.setAttribute("aria-expanded",String(expanded));
  });
  const controls=new Map();
  function build(){
    answers.replaceChildren();controls.clear();
    for(const id of engine.order){
      const a=q.answers.find(x=>x.id===id);
      const row=document.createElement("div");row.className="option";
      const label=document.createElement("label");
      const input=document.createElement("input");input.type="checkbox";input.value=id;input.id=id;
      const name=document.createElement("span");name.textContent=a.text;
      const mark=document.createElement("span");mark.className="mark";mark.id=id+"-status";
      input.setAttribute("aria-describedby",mark.id);
      input.addEventListener("change",()=>engine.toggle(id,input.checked));
      label.append(input,name);row.append(label,mark);
      if(a.tip){
        const details=document.createElement("details"),summary=document.createElement("summary"),tip=document.createElement("p");
        summary.textContent=u.tipsLabel;tip.className="tip";tip.textContent=a.tip;
        details.append(summary,tip);row.append(details);
      }
      answers.append(row);controls.set(id,{a,row,input,mark});
    }
  }
  function paint(){
    const locked=engine.state!=="answering",result=engine.result,selected=engine.selected;
    for(const [id,{a,row,input,mark}] of controls){
      const chosen=selected.has(id);input.checked=chosen;input.disabled=locked;row.className="option";mark.textContent="";
      if(locked && chosen){
        row.classList.add(a.correct?"right":"wrong");
        mark.textContent=a.correct?"✓ "+u.correctAnswer:"✗ "+u.wrongAnswer;
      }
      if(engine.state==="solution" && !chosen && a.correct){
        row.classList.add("missing");mark.textContent="✓ "+u.shouldCheck;
      }
      if(engine.state==="solution" && chosen && !a.correct){
        mark.textContent="✗ "+u.shouldNotCheck;
      }
    }
    check.hidden=locked;
    solution.hidden=!locked||result.complete||engine.state==="solution";
    retry.hidden=!locked||result.complete;
    $("score").textContent=result?u.scoreBarLabel+": "+result.score+" / "+result.max:"";
    $("feedback").textContent=result?result.feedback:"";
    $("notice").textContent="";
  }
  check.addEventListener("click",()=>{if(engine.check()){paint();if(!solution.hidden)solution.focus();else $("score").setAttribute("tabindex","-1"),$("score").focus();}});
  solution.addEventListener("click",()=>{
    const outcome=engine.solution();
    if(outcome==="no_input")$("notice").textContent=u.noInput;
    if(outcome==="shown"){paint();retry.focus();}
  });
  retry.addEventListener("click",()=>{if(engine.retry()){build();paint();answers.querySelector("input").focus();}});
  build();paint();
})();
