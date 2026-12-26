/* Portable memory-game engine; no DOM or external dependencies. */
"use strict";
class MemoryGame {
  constructor(pairs, {random=Math.random, now=()=>Date.now()}={}) {
    if(!Array.isArray(pairs)||!pairs.length||pairs.some(p=>!p.id)||new Set(pairs.map(p=>p.id)).size!==pairs.length) throw new Error("Invalid pair definitions");
    this.pairs=pairs;
    this.now=now;
    this.cards=pairs.flatMap(p=>[{pairId:p.id,state:"hidden"},{pairId:p.id,state:"hidden"}]);
    for(let i=this.cards.length-1;i>0;i--){
      const r=random(); if(!Number.isFinite(r)||r<0||r>=1) throw new Error("Invalid random value");
      const j=Math.floor(r*(i+1));[this.cards[i],this.cards[j]]=[this.cards[j],this.cards[i]];
    }
    this.open=[];this.turns=0;this.matched=0;this.startedAt=null;this.finishedAt=null;this.phase="ready";
  }
  flip(index) {
    if(!Number.isInteger(index)||index<0||index>=this.cards.length||this.phase==="mismatch"||this.phase==="complete"||this.cards[index].state!=="hidden")return {type:"ignored"};
    if(this.startedAt===null)this.startedAt=this.now();
    const card=this.cards[index];card.state="revealed";this.open.push(index);this.turns++;
    if(this.open.length===1){this.phase="one";return {type:"first",index};}
    const [a,b]=this.open;
    if(this.cards[a].pairId!==this.cards[b].pairId){this.phase="mismatch";return {type:"mismatch",indices:[a,b]};}
    this.cards[a].state=this.cards[b].state="matched";this.open=[];this.matched++;
    const pairId=this.cards[a].pairId;
    if(this.matched===this.pairs.length){this.phase="complete";this.finishedAt=this.now();return {type:"complete",pairId,indices:[a,b]};}
    this.phase="ready";return {type:"match",pairId,indices:[a,b]};
  }
  continue() {
    if(this.phase!=="mismatch")return {type:"ignored"};
    const indices=[...this.open];
    for(const i of indices)this.cards[i].state="hidden";
    this.open=[];this.phase="ready";
    return {type:"hidden",indices};
  }
  elapsedSeconds(){
    return this.startedAt===null?0:Math.floor(Math.max(0,(this.finishedAt??this.now())-this.startedAt)/1000);
  }
}
if(typeof module!=="undefined"&&module.exports)module.exports={MemoryGame};
else globalThis.PKLMemory={MemoryGame};
