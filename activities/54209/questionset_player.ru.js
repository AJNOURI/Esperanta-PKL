(function(){
"use strict";
const $=id=>document.getElementById(id);
const lesson=JSON.parse($("lesson-data").textContent),set=lesson.question_set,game=PKLSet.create(set);
const media=new Map(lesson.media.map(m=>[m.id,m]));
const labels=set.labels,end=set.result_labels;
let lastMedia=null;
function button(id,text,action){const e=$(id);e.textContent=text;e.addEventListener("click",action);}
button("prev",labels.prevButton,()=>{game.go(game.index-1);render();});
button("next",labels.nextButton,()=>{game.go(game.index+1);render();});
button("finish",labels.finishButton,()=>{if(game.finish())render();});
button("check","Проверить",()=>{if(game.check())render();});
button("solution",end.solutionButtonText,()=>{if(game.solution())render();});
button("retry",end.retryButtonText,()=>{if(game.retry()){lastMedia=null;render();}});
button("back-result","Результат",()=>{if(game.backToResult())render();});
$("zoom").addEventListener("click",()=>{const expanded=$("figure").classList.toggle("expanded");$("zoom").setAttribute("aria-expanded",String(expanded));$("zoom").textContent=expanded?"Уменьшить":"Увеличить";});
function updateActions(){
 const e=game.current,sol=game.phase==="solution";
 $("check").hidden=sol;$("check").disabled=sol||e.checked||!e.value.trim();
 $("finish").hidden=sol;$("finish").disabled=!game.canFinish;
 $("notice").textContent=!sol&&!game.canFinish?"Ответьте на все вопросы, прежде чем завершить.":"";
}
function render(){
 const result=game.phase==="result";
 $("exercise").hidden=result;$("results").hidden=!result;
 if(result){
  $("media").replaceChildren();lastMedia=null;
  const r=game.result;$("result-title").textContent=end.message;$("score").textContent=r.score+" / "+r.max+" ("+Math.round(r.percent)+"%)";
  $("pass").textContent=(r.passed?"Пройдено":"Не пройдено")+" · "+set.pass_percentage+"%";
  const f=set.overall_feedback.find(x=>r.percent>=x.from&&r.percent<=x.to);
  $("overall").textContent=f?f.feedback.replaceAll("@score",r.score).replaceAll("@total",r.max):"";
  return;
 }
 const entry=game.current,q=entry.question,sol=game.phase==="solution",m=media.get(q.media_id);
 $("progress-text").textContent=labels.textualProgress.replaceAll("@current",game.index+1).replaceAll("@total",game.length);
 $("progress").replaceChildren();
 game.entries.forEach((v,i)=>{const b=document.createElement("button");b.type="button";b.textContent=String(i+1);b.setAttribute("aria-label",labels.jumpToQuestion.replace("%d",i+1)+" · "+(v.value?labels.answeredText:labels.unansweredText));if(v.value)b.classList.add("answered");if(i===game.index)b.setAttribute("aria-current","step");b.addEventListener("click",()=>{game.go(i);render();});$("progress").append(b);});
 if(lastMedia!==m.id){$("media").replaceChildren();const e=document.createElement(m.kind==="video"?"video":"img");e.src=m.path;
  if(m.kind==="video"){e.controls=true;e.preload="metadata";e.playsInline=true;}else e.alt="Изображение PKL";
  $("media").append(e);lastMedia=m.id;$("figure").classList.remove("expanded");$("zoom").setAttribute("aria-expanded","false");$("zoom").textContent="Увеличить";}
 $("zoom").hidden=m.kind!=="image";$("prompt").textContent=q.prompt;$("answers").replaceChildren();
 if(q.kind==="single_choice"){
  for(const a of entry.order){const label=document.createElement("label");label.className="option";const input=document.createElement("input");input.type="radio";input.name="answer";input.value=a.id;input.checked=entry.value===a.id;input.disabled=entry.checked||sol;input.addEventListener("change",()=>{game.answer(a.id);updateActions();renderProgress();});const t=document.createElement("span");t.textContent=a.text+(sol&&a.correct?" ✓":"");label.append(input,t);$("answers").append(label);}
 }else{
  const input=document.createElement("input");input.type="text";input.className="written";input.setAttribute("aria-label",q.prompt);input.autocomplete="off";input.spellcheck=false;input.value=entry.value;input.disabled=entry.checked||sol;input.addEventListener("input",()=>{game.answer(input.value);updateActions();renderProgress();});$("answers").append(input);
  if(sol){const p=document.createElement("p");p.textContent="Верный ответ: "+q.answer;$("answers").append(p);}
 }
 $("feedback").textContent=entry.checked?(entry.score?q.right_label:q.wrong_label):"";$("feedback").className="status "+(entry.checked?(entry.score?"right":"wrong"):"");
 $("check").textContent=q.check_label;$("prev").disabled=game.index===0;$("next").disabled=game.index===game.length-1;$("back-result").hidden=!sol;updateActions();
}
function renderProgress(){const b=$("progress").children[game.index];b.classList.toggle("answered",!!game.current.value.trim());b.setAttribute("aria-label",labels.jumpToQuestion.replace("%d",game.index+1)+" · "+(game.current.value.trim()?labels.answeredText:labels.unansweredText));}
render();
})();
