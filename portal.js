"use strict";
(() => {
  const {catalog, activities} = window.PKL_CONFIG;
  const q = new URLSearchParams(location.search);
  const lang = Object.hasOwn(catalog.languages,q.get("lang")) ? q.get("lang") : "eo";
  const t = catalog.languages[lang];
  const groups = ["learn","practice","explore"];
  const node = activities.find(a => a.id === q.get("id"));
  const view = groups.includes(q.get("view")) ? q.get("view") : "learn";
  const group = node ? catalog.group[node.id] : view;
  document.documentElement.lang = lang;
  const el = (tag, text, cls) => {const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e;};
  const link = (text, href, cls) => {const a=el("a",text,cls);a.href=href;return a;};
  const url = (v, id, l=lang) => "index.html?" + new URLSearchParams(id?{lang:l,id}:{lang:l,view:v});
  const reconstructed=a=>a.kind==="reconstructed_video_only";
  const nativeUrl = a => "activities/"+a.id+"/index"+(!reconstructed(a)&&lang!=="eo"?"."+lang:"")+".html"+(reconstructed(a)?"?lang="+lang:"");
  const main=document.querySelector("#main");
  main.replaceChildren();
  document.querySelector("#home").href=url("learn");
  document.querySelector("#language-label").textContent=t.language;
  const sel=document.querySelector("#language");sel.value=lang;
  sel.addEventListener("change",()=>{location.href=url(view,node?.id,sel.value);});
  const nav=document.querySelector("#nav");nav.setAttribute("aria-label",t.navigation);
  for(const g of groups){const a=link(t[g],url(g));if(g===group)a.setAttribute("aria-current","page");nav.append(a);}
  document.querySelector("#footer").textContent=t.footer;
  if(!node){
    main.append(el("h1",t[view]));
    if(view==="learn"){
      const about=el("section",null,"pkl-about");
      const heading=el("h2",t.pkl_heading);heading.id="pkl-about-heading";
      about.setAttribute("aria-labelledby","pkl-about-heading");
      about.append(heading,el("p",t.pkl_definition),el("p",t.pkl_method));
      const credit=el("p",t.creator_credit,"creator-credit");
      const associations=el("div",null,"association-links");associations.setAttribute("aria-label",t.association_links);
      for(const [name,href] of [["Espéranto-France","https://esperanto-france.org/"],["Espéranto Paris Île-de-France","https://esperanto.paris/"],["SAT-Amikaro","https://www.sat-amikaro.org/"]]){
        const a=link(name+" ↗",href);a.target="_blank";a.rel="noopener noreferrer";associations.append(a);
      }
      about.append(el("h3",t.origin_heading),credit,associations,el("h3",t.about_site),el("p",t.maintainer));main.append(about);
    }
    main.append(el("p",t[view+"_intro"],"intro"));
    if(q.has("id"))main.append(el("p",t.unknown,"warning"));
    const compareUnits = new Set(["pbm","fv","sx","tdn","sz","kgr","hh"]);
    const diagram = {"22361":["media-27.png","vowel_diagram"],"22097":["media-26.png","consonant_diagram"]};
    const byId = id => activities.find(a=>a.id===id);
    function activityCard(a){
      const card=link("",url(view,a.id),"activity");
      card.append(el("span",t[a.kind],"type"),el("strong",t["title_"+a.id]),el("p",t["desc_"+a.id],"desc"));
      if(diagram[a.id]){
        const [file,key]=diagram[a.id];
        const figure=el("figure",null,"pkl-diagram");
        const img=el("img");img.src="activities/45383/assets/"+file;img.alt=t[key];img.loading="lazy";
        figure.append(img,el("figcaption",t[key]));card.append(figure);
      }
      card.append(el("span",t.open+" →","open"));return card;
    }
    function clip(a,variant=false){
      const item=el("div",null,"comparison-clip");
      if(variant)item.append(el("h5",t.compare_variant));
      const video=el("video");video.controls=true;video.playsInline=true;video.preload="metadata";
      video.src="activities/"+a.id+"/"+(reconstructed(a)?"video.mp4":"assets/video-1.mp4");
      video.setAttribute("aria-label",t["title_"+a.id]);
      video.addEventListener("play",()=>main.querySelectorAll("video").forEach(other=>{if(other!==video)other.pause();}));
      item.append(video,link(t.full_lesson+" →",url(view,a.id),"lesson-link"));return item;
    }
    function comparison(unit,items){
      const section=el("section",null,"comparison-unit");
      const heading=el("h3",t["unit_"+unit]);heading.id="unit-"+unit;section.setAttribute("aria-labelledby",heading.id);
      const grid=el("div",null,"comparison-grid");
      const left=el("div",null,"comparison-panel"),right=el("div",null,"comparison-panel");
      left.append(el("h4",t.without_pkl),clip(items[0]));
      right.append(el("h4",t.with_pkl));
      const primary=unit==="sx"?byId("45389"):items[1];
      right.append(clip(primary));
      if(unit==="sx")right.append(clip(byId("24304"),true));
      grid.append(left,right);section.append(heading,grid);return section;
    }
    let comparisonSection;
    for(const unit of catalog.unit_order){const ids=catalog.units[unit];
      const items=ids.map(byId).filter(a=>a&&catalog.group[a.id]===view);if(!items.length)continue;
      if(view==="learn"&&compareUnits.has(unit)){
        if(!comparisonSection){
          comparisonSection=el("section",null,"comparison-section");
          const h=el("h2",t.comparison_heading);h.id="comparison-heading";
          comparisonSection.setAttribute("aria-labelledby",h.id);
          comparisonSection.append(h,el("p",t.comparison_intro,"unit-intro"));
          main.append(comparisonSection);
        }
        comparisonSection.append(comparison(unit,items));continue;
      }
      const section=el("section",null,"unit");const heading=el("h2",t["unit_"+unit]);heading.id="unit-"+unit;section.setAttribute("aria-labelledby",heading.id);
      section.append(heading);
      if(t[unit+"_intro"])section.append(el("p",t[unit+"_intro"],"unit-intro"));
      const cards=el("div",null,"cards"+(unit==="orientation"?" orientation-cards":""));
      for(const a of items)cards.append(activityCard(a));
      section.append(cards);main.append(section);
    }
    if(comparisonSection)comparisonSection.append(el("p",t.compare_practice,"practice-tip"));
  } else {
    document.title=t["title_"+node.id]+" — Esperanta PKL";
    main.append(link("← "+t[group],url(group),"back"),el("h1",t["title_"+node.id]),el("p",t["desc_"+node.id],"intro"));

    if(reconstructed(node)){main.append(el("p",t.reconstructed_note,"warning"));if(node.identity_evidence==="author")main.append(el("p",t.author_identity_note,"warning"));}
    const actions=el("div",null,"actions");actions.append(link(t.direct,nativeUrl(node)));main.append(actions);
    const frame=el("iframe",null,"native");frame.title=t["title_"+node.id];frame.src=nativeUrl(node);main.append(frame);
    // Keep an independently usable native player. Adapt height only to its measured content.
    let ro;
    frame.addEventListener("load",()=>{try{
      ro?.disconnect();const doc=frame.contentDocument;const content=doc.querySelector("main");if(!content)return;
      const resize=()=>{const h=Math.ceil(content.getBoundingClientRect().height+content.getBoundingClientRect().top+36);if(h>=100&&h<=(node.id==="44268"?50000:2500))frame.style.height=Math.max(h,420)+"px";};
      resize();if(window.ResizeObserver){ro=new ResizeObserver(resize);ro.observe(content);}
    }catch(_){/* fixed-height native frame remains usable */}});
    if(node.id==="44268")return;
    const details=el("details",null,"provenance");details.id="provenance";if(location.hash==="#provenance")details.open=true;details.append(el("summary",t.provenance));
    details.append(el("p",t.source_id+": "+node.id+" · "+node.title));
    details.append(el("p",t.source_hash+": "+(node.archive_sha256||node.presentation_sha256),"hash"));
    details.append(el("p",t.media_hashes+": "+node.media_sha256.join(", "),"hash"));
    details.append(el("p",reconstructed(node)?t.reconstructed_note:t.original_note));
    main.append(details);
  }
})();
