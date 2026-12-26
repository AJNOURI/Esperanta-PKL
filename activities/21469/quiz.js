/* Local scoring and state machine for the four exact M3.11 configurations. */
(function(root,factory){
  const api=factory();
  if(typeof module==="object" && module.exports) module.exports=api;
  else root.PKLQuiz=api;
})(typeof globalThis==="object"?globalThis:this,function(){
  "use strict";
  function shuffled(items,random=Math.random){
    const deck=items.slice();
    for(let i=deck.length-1;i>0;i--){
      const j=Math.floor(random()*(i+1));
      [deck[i],deck[j]]=[deck[j],deck[i]];
    }
    return deck;
  }
  function evaluate(quiz,selected){
    const ids=new Set(selected);
    if([...ids].some(id=>!quiz.answers.some(a=>a.id===id))) throw new Error("Unknown answer");
    let right=0,wrong=0;
    for(const answer of quiz.answers){
      if(ids.has(answer.id)){
        if(answer.correct)right++; else wrong++;
      }
    }
    const correctCount=quiz.answers.filter(a=>a.correct).length;
    const complete=right===correctCount && wrong===0;
    const max=quiz.scoring.max_score;
    const score=quiz.scoring.mode==="all_or_nothing" ? Number(complete) : Math.max(0,right-wrong);
    const percent=Math.round(100*score/max);
    const feedback=quiz.overall_feedback.find(x=>x.from<=percent && percent<=x.to);
    return {score,max,percent,complete,feedback:feedback?feedback.feedback:""};
  }
  function create(quiz,random=Math.random){
    let state,order,selected,result;
    function reset(){
      state="answering";order=shuffled(quiz.answers.map(a=>a.id),random);
      selected=new Set();result=null;
    }
    reset();
    return {
      get state(){return state;},get order(){return order.slice();},
      get selected(){return new Set(selected);},get result(){return result&&{...result};},
      toggle(id,on){
        if(state!=="answering" || !order.includes(id))return false;
        if(on)selected.add(id);else selected.delete(id);return true;
      },
      check(){
        if(state!=="answering")return false;
        result=evaluate(quiz,selected);state="checked";return true;
      },
      solution(){
        if(state!=="checked" || result.complete)return "unavailable";
        if(quiz.show_solution_requires_input && selected.size===0)return "no_input";
        state="solution";return "shown";
      },
      retry(){
        if(!quiz.allow_retry || state==="answering" || result.complete)return false;
        reset();return true;
      }
    };
  }
  return {shuffled,evaluate,create};
});
