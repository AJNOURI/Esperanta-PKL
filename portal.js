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
  const reviewUrl="activities/44268/references"+(lang==="eo"?"":"."+lang)+".html";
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
      about.append(credit,associations);main.append(about);
    }
    main.append(el("p",t[view+"_intro"],"intro"));
    if(q.has("id"))main.append(el("p",t.unknown,"warning"));
    for(const unit of catalog.unit_order){const ids=catalog.units[unit];
      const items=ids.map(id=>activities.find(a=>a.id===id)).filter(a=>a&&catalog.group[a.id]===view);if(!items.length)continue;
      const section=el("section",null,"unit");const heading=el("h2",t["unit_"+unit]);heading.id="unit-"+unit;section.setAttribute("aria-labelledby",heading.id);
      const cards=el("div",null,"cards");
      for(const a of items){const card=link("",url(view,a.id),"activity");card.append(el("span",t[a.kind],"type"),el("strong",t["title_"+a.id]),el("p",t["desc_"+a.id],"desc"),el("span",t.open+" →","open"));cards.append(card);}
      section.append(heading,cards);main.append(section);
    }
    if(view==="explore")main.append(link(t.history_review+" →",reviewUrl,"review-link"));
  } else {
    document.title=t["title_"+node.id]+" — Esperanta PKL";
    main.append(link("← "+t[group],url(group),"back"),el("h1",t["title_"+node.id]),el("p",t["desc_"+node.id],"intro"));
    if(node.id==="45383"||node.id==="44268")main.append(el("p",node.id==="44268"?t.timeline_note:t.historical_note,"warning"));
    if(reconstructed(node)){main.append(el("p",t.reconstructed_note,"warning"));if(node.identity_evidence==="author")main.append(el("p",t.author_identity_note,"warning"));}
    const actions=el("div",null,"actions");actions.append(link(t.direct,nativeUrl(node)));if(node.id==="44268"||node.id==="45383")actions.append(link(t.history_review,reviewUrl));main.append(actions);
    const frame=el("iframe",null,"native");frame.title=t["title_"+node.id];frame.src=nativeUrl(node);main.append(frame);
    // Keep an independently usable native player. Adapt height only to its measured content.
    let ro;
    frame.addEventListener("load",()=>{try{
      ro?.disconnect();const doc=frame.contentDocument;const content=doc.querySelector("main");if(!content)return;
      const resize=()=>{const h=Math.ceil(content.getBoundingClientRect().height+content.getBoundingClientRect().top+36);if(h>=100&&h<=(node.id==="44268"?50000:2500))frame.style.height=Math.max(h,420)+"px";};
      resize();if(window.ResizeObserver){ro=new ResizeObserver(resize);ro.observe(content);}
    }catch(_){/* fixed-height native frame remains usable */}});
    const details=el("details",null,"provenance");details.id="provenance";if(location.hash==="#provenance")details.open=true;details.append(el("summary",t.provenance));
    details.append(el("p",t.source_id+": "+node.id+" · "+node.title));
    details.append(el("p",t.source_hash+": "+(node.archive_sha256||node.presentation_sha256),"hash"));
    details.append(el("p",t.media_hashes+": "+node.media_sha256.join(", "),"hash"));
    details.append(el("p",reconstructed(node)?t.reconstructed_note:node.id==="44268"?t.timeline_note:t.original_note));
    main.append(details);
  }
})();
