"use strict";
document.querySelectorAll(".history-gallery[data-gallery]").forEach((gallery) => {
  const figures = [...gallery.querySelectorAll(":scope > figure")];
  const controls = gallery.querySelector(".gallery-controls");
  const count = gallery.querySelector(".gallery-count");
  const dialog = gallery.querySelector("dialog");
  let current = 0, trigger = null;
  function show(index) {
    current = (index + figures.length) % figures.length;
    figures.forEach((f,i) => { f.hidden = i !== current; });
    if (count) count.textContent = (current + 1) + " / " + figures.length;
  }
  show(0);
  if (figures.length > 1) {
    controls.hidden = false;
    controls.querySelector("[data-prev]").addEventListener("click", () => show(current - 1));
    controls.querySelector("[data-next]").addEventListener("click", () => show(current + 1));
    controls.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault(); show(current + (e.key === "ArrowLeft" ? -1 : 1));
      }
    });
  }
  if (!dialog || typeof dialog.showModal !== "function") return;
  const zoom = dialog.querySelector("img");
  const caption = dialog.querySelector("p");
  figures.forEach(f => {
    const link = f.querySelector(".image-link");
    link.addEventListener("click", (e) => {
      e.preventDefault();
      trigger = link;
      const image = link.querySelector("img");
      zoom.src = link.href;
      zoom.alt = image.alt;
      caption.textContent = f.querySelector(".image-caption").textContent;
      dialog.showModal();
      dialog.querySelector("button").focus();
    });
  });
  dialog.querySelector("button").addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => { if (trigger) trigger.focus(); });
});
