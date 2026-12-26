(function(){
"use strict";
const $=id=>document.getElementById(id);
const lesson=JSON.parse($("lesson-data").textContent),p=lesson.course_presentation;
const catalog=JSON.parse($("translation-data").textContent);
const media=new Map(lesson.media.map(m=>[m.id,m]));
let index=0,reading=false,opener=null,language="fr";
const el=(tag,cls)=>{const e=document.createElement(tag);if(cls)e.className=cls;return e;};
const t=key=>catalog.languages[language]?.entries[key]??catalog.source[key].text;
const u=key=>t("ui."+key);
const entryLang=key=>Object.prototype.hasOwnProperty.call(catalog.languages[language]?.entries??{},key)?language:"eo";
function action(text,fn,cls){const b=el("button",cls);b.type="button";b.textContent=text;b.addEventListener("click",fn);return b;}
function textBlock(key){const b=el("div","text");b.innerHTML=t(key);b.setAttribute("lang",entryLang(key));b.setAttribute("dir","auto");return b;}
function body(item){
 if(item.kind==="text")return textBlock(item.id+".text");
 if(item.kind==="image"){const m=media.get(item.media_id),img=el("img");img.src=m.path;img.alt=t(item.id+".alt");return img;}
 if(item.kind==="video"){const m=media.get(item.media_id),v=el("video");v.src=m.path;v.controls=true;v.preload="metadata";v.playsInline=true;v.setAttribute("aria-label",t(item.id+".alt"));return v;}
 if(item.kind==="external_video"){const wrap=el("div","external"),s=el("span"),a=el("a");s.textContent=u("external");a.textContent=u("open_video")+" ↗";a.href=item.url;a.target="_blank";a.rel="noopener noreferrer";a.referrerPolicy="no-referrer";wrap.append(s,a);return wrap;}
 throw Error("unknown element");
}
function stopMedia(container){container.querySelectorAll("video").forEach(v=>v.pause());}
function showDialog(title,content,button){
 if($("dialog").open)return;
 opener=button||document.activeElement;
 stopMedia($("stage"));stopMedia($("reading"));
 $("dialog-title").textContent=title;$("dialog-content").replaceChildren(content);$("dialog").showModal();$("close").focus();
}
function closeDialog(){if($("dialog").open)$("dialog").close();}
$("dialog").addEventListener("close",()=>{stopMedia($("dialog-content"));$("dialog-content").replaceChildren();if(opener&&opener.isConnected)opener.focus();opener=null;});
$("close").addEventListener("click",closeDialog);
function go(number){if(!Number.isInteger(number)||number<1||number>p.slides.length)return;closeDialog();index=number-1;render();}
function rect(node,g){for(const k of ["x","y","width","height"])node.style[{x:"left",y:"top",width:"width",height:"height"}[k]]=g[k]+"%";}
const clampText=g=>({...g,width:Math.min(g.width,100-g.x),height:Math.min(g.height,100-g.y)});
function stageText(item){
 const b=el("div","text"),key=item.id+".text",content=el("div","text-content");
 content.innerHTML=t(key);content.setAttribute("lang",entryLang(key));content.setAttribute("dir","auto");
 const fallback=action("…",()=>showDialog(u("read_text"),textBlock(key),fallback),"text-fallback");
 fallback.title=u("read_text");fallback.setAttribute("aria-label",u("read_text"));fallback.hidden=true;
 b.append(content,fallback);
 return b;
}
// Measure real rendered dimensions, not a character-count estimate.
// Scale only the base font, retaining original inline font ratios and colors.
function fittingSize(base,fits){
 if(fits(base))return base;
 const min=base*.42;
 if(!fits(min))return null;
 let lo=min,hi=base;
 for(let i=0;i<12;i++){const mid=(lo+hi)/2;if(fits(mid))lo=mid;else hi=mid;}
 return lo;
}
function fitStageText(){
 const stage=$("stage");if(reading||!stage.clientWidth)return;
 let fallbackCount=0;
 const base=stage.clientWidth*.0165;
 for(const box of stage.querySelectorAll(".text.element")){
  const content=box.children[0],fallback=box.children[1];
  content.hidden=false;fallback.hidden=true;box.dataset.fit="pending";
  const fits=size=>{
   box.style.fontSize=size+"px";
   // Scroll dimensions include overflow, even though no scrollbar is shown.
   return content.scrollHeight<=box.clientHeight && content.scrollWidth<=box.clientWidth;
  };
  const size=fittingSize(base,fits);
  if(size===null){content.hidden=true;fallback.hidden=false;box.dataset.fit="dialog";fallbackCount++;}
  else{box.style.fontSize=size+"px";box.dataset.fit="fit";}
 }
 $("fit-notice").hidden=fallbackCount===0;
}
function renderStage(slide){const stage=$("stage");stage.style.backgroundColor=slide.background;
 for(const item of slide.elements){
  const g=item.geometry;
  if(item.popup){const b=action("ⓘ",()=>showDialog(item.kind==="external_video"?u("external_popup"):u("extra"),body(item),b),"popup");b.setAttribute("aria-label",item.kind==="external_video"?u("open_external"):u("open_extra"));b.dataset.elementId=item.id;b.style.left="min("+g.x+"%, calc(100% - 36px))";b.style.top="min("+g.y+"%, calc(100% - 36px))";stage.append(b);}
  else if(item.kind==="hotspot"){const label=t(item.id+".label"),b=action("",()=>go(item.target),"element hotspot"),span=el("span");span.textContent=label+" ↗";b.append(span);b.setAttribute("aria-label",label+" — "+u("slide")+" "+item.target);b.dataset.elementId=item.id;rect(b,g);stage.append(b);}
  else {const b=item.kind==="text"?stageText(item):body(item);b.classList.add("element");b.dataset.elementId=item.id;rect(b,item.kind==="text"?clampText(g):g);stage.append(b);}
 }
 fitStageText();
}
function renderReading(slide){for(const item of slide.elements){const wrap=el("div","reading-item");wrap.dataset.elementId=item.id;
 if(item.kind==="hotspot")wrap.append(action(t(item.id+".label")+" → "+item.target,()=>go(item.target)));
 else if(item.popup){const b=action(item.kind==="external_video"?u("external_popup"):u("extra"),()=>showDialog(b.textContent,body(item),b));wrap.append(b);}
 else wrap.append(body(item));$("reading").append(wrap);}}
function render(){
 stopMedia($("stage"));stopMedia($("reading"));$("stage").replaceChildren();$("reading").replaceChildren();
 const slide=p.slides[index];$("stage").hidden=reading;$("reading").hidden=!reading;$("fit-notice").hidden=true;
 if(reading)renderReading(slide);else renderStage(slide);
 $("slide-select").value=String(slide.number);$("counter").textContent=slide.number+" / "+p.slides.length;
 $("prev").disabled=index===0;$("next").disabled=index===p.slides.length-1;
 $("notes").hidden=!slide.elements.some(e=>e.notes_html);
}
function ui(){
 document.documentElement.lang=language;document.title=t("title");$("page-title").textContent=t("title");
 for(const [id,key] of Object.entries({"slide-label":"slide","language-label":"language","mode":"reading","words":"syllables","notes":"notes","close":"close","footer":"footer","fit-notice":"fit_notice","prev":"previous_symbol","next":"next_symbol"}))$(id).textContent=u(key);
 for(const [id,key] of Object.entries({"nav":"nav","stage":"stage","reading":"reading","prev":"previous","next":"next"}))$(id).setAttribute("aria-label",u(key));
}
p.slides.forEach(s=>{const o=el("option");o.value=String(s.number);o.textContent=""+s.number;$("slide-select").append(o);});
for(const [code,name] of [["eo",u("language_source")],...Object.entries(catalog.languages).map(([k,v])=>[k,v.name])]){
 const o=el("option");o.value=code;o.textContent=name;$("language").append(o);
}
$("language").value=language;
$("language").addEventListener("change",()=>{const code=$("language").value;if(code!=="eo"&&!Object.prototype.hasOwnProperty.call(catalog.languages,code))return;closeDialog();language=code;ui();render();});
$("slide-select").addEventListener("change",()=>go(Number($("slide-select").value)));
$("prev").addEventListener("click",()=>go(index));$("next").addEventListener("click",()=>go(index+2));
$("mode").addEventListener("click",()=>{reading=!reading;$("mode").setAttribute("aria-pressed",String(reading));render();});
$("words").addEventListener("click",()=>showDialog(u("syllables"),textBlock("continuous"),$("words")));
$("notes").addEventListener("click",()=>{const wrapper=el("div");p.slides[index].elements.filter(e=>e.notes_html).forEach(e=>wrapper.append(textBlock(e.id+".notes")));showDialog(u("notes"),wrapper,$("notes"));});
document.addEventListener("keydown",ev=>{if($("dialog").open||!["BODY","MAIN","SECTION"].includes(document.activeElement?.tagName))return;if(ev.key==="ArrowLeft")go(index);if(ev.key==="ArrowRight")go(index+2);});
if(typeof ResizeObserver!=="undefined")new ResizeObserver(fitStageText).observe($("stage"));
else if(typeof window!=="undefined")window.addEventListener("resize",fitStageText);
if(document.fonts?.ready)document.fonts.ready.then(fitStageText);

  document.addEventListener("click",event=>{const a=event.target.closest?.("a");if(a?.getAttribute("href")==="https://h5p.org/node/44268"){event.preventDefault();window.top.location.href=new URL("../../index.html?lang="+encodeURIComponent(language)+"&id=44268",window.location.href).href;}});
ui();render();
})();
