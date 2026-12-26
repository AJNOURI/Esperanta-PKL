"use strict";
(function () {
  const config = JSON.parse(document.getElementById("page-data").textContent);
  const packs = config.catalog.languages, initial = config.catalog.default_language;
  const select = document.getElementById("language-select");
  const valid = k => Object.prototype.hasOwnProperty.call(packs,k);
  let current = new URLSearchParams(location.search).get("lang") || initial;
  if (!valid(current)) current=initial;
  for (const [key,pack] of Object.entries(packs)) {
    const option=document.createElement("option");option.value=key;option.textContent=pack.name;select.append(option);
  }
  function apply() {
    const pack=packs[current], t=key=>pack.labels[key] || packs[initial].labels[key];
    document.documentElement.lang=current;document.documentElement.dir=pack.dir;
    select.value=current;
    for(const node of document.querySelectorAll("[data-i18n]")) node.textContent=t(node.dataset.i18n);
    for(const node of document.querySelectorAll("[data-i18n-aria]")) node.setAttribute("aria-label",t(node.dataset.i18nAria));
    for(const node of document.querySelectorAll("[data-route]")) node.href=node.dataset.route+"?lang="+encodeURIComponent(current);
    document.title=config.group ? config.group+" — "+t(config.role) : t("title");
  }
  select.addEventListener("change",()=>{if(valid(select.value)){current=select.value;apply();}});
  apply();
})();
