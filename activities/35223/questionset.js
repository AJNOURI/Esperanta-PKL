/* Portable QuestionSet state machine. No network or persistence. */
(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.PKLSet=api;})(globalThis,function(){
"use strict";
function shuffled(items,random){const a=items.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function normalize(value,sensitive){const v=value.trim().normalize("NFC");return sensitive?v:v.toLocaleLowerCase("eo");}
function evaluate(q,value){
 if(q.kind==="single_choice")return Number(q.answers.some(a=>a.id===value&&a.correct));
 return Number(normalize(value,q.case_sensitive)===normalize(q.answer,q.case_sensitive));
}
function create(set,random=Math.random){
 let deck,entries,index,phase,result;
 function reset(){deck=shuffled(set.questions,random).slice(0,set.pool_size);entries=deck.map(q=>({question:q,order:q.kind==="single_choice"?shuffled(q.answers,random):[],value:"",checked:false,score:null}));index=0;phase="answering";result=null;}
 function answered(e){return e.value.trim().length>0;}
 function grade(e){if(!e.checked){e.score=evaluate(e.question,e.value);e.checked=true;}}
 reset();
 return {
 get phase(){return phase;},get index(){return index;},get length(){return entries.length;},get current(){return entries[index];},get entries(){return entries.slice();},get result(){return result;},
 get canFinish(){return entries.every(answered);},
 go(i){if(!["answering","solution"].includes(phase)||!Number.isInteger(i)||i<0||i>=entries.length)return false;index=i;return true;},
 answer(value){const e=entries[index];if(phase!=="answering"||e.checked||typeof value!=="string")return false;if(e.question.kind==="single_choice"&&!e.order.some(a=>a.id===value))return false;e.value=value;return true;},
 check(){const e=entries[index];if(phase!=="answering"||e.checked||!answered(e))return false;grade(e);return true;},
 finish(){if(phase!=="answering"||!entries.every(answered))return false;entries.forEach(grade);const score=entries.reduce((s,e)=>s+e.score,0),max=entries.length;const percent=100*score/max;result={score,max,percent,passed:100*score>=set.pass_percentage*max};phase="result";return true;},
 solution(){if(phase!=="result")return false;phase="solution";index=0;return true;},
 backToResult(){if(phase!=="solution")return false;phase="result";return true;},
 retry(){if(!["result","solution"].includes(phase))return false;reset();return true;}
 };
}
return {create,evaluate,shuffled,normalize};
});
