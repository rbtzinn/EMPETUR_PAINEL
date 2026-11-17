// Apresentação independente, com recursos nativos e sem dependências.
(() => {
  "use strict";
  const slides = [...document.querySelectorAll(".slide")];
  const viewport = document.getElementById("viewport");
  const previous = document.getElementById("previous");
  const next = document.getElementById("next");
  const indexDialog = document.getElementById("index-dialog");
  const notesDialog = document.getElementById("notes-dialog");
  const sourcesDialog = document.getElementById("sources-dialog");
  const fullscreenButton = document.getElementById("fullscreen");
  let current = -1;
  let touchStart = null;

  slides.forEach((slide) => {
    slide.querySelectorAll(".enter").forEach((element, index) => {
      element.style.setProperty("--delay", `${Math.min(index * 120 + 150, 1050)}ms`);
    });
    slide.setAttribute("role", "group");
    slide.setAttribute("aria-roledescription", "slide");
  });

  const indexList = document.getElementById("slide-index");
  const indexButtons = slides.map((slide, index) => {
    const item = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    const number = document.createElement("span");
    number.className = "index-number";
    number.textContent = String(index + 1).padStart(2, "0");
    const title = document.createElement("span");
    title.textContent = slide.dataset.title;
    button.append(number, title);
    button.addEventListener("click", () => { indexDialog.close(); go(index); });
    item.append(button);
    indexList.append(item);
    return button;
  });

  function fit() {
    document.documentElement.style.setProperty("--stage-scale", String(Math.min(viewport.clientWidth / 1600, viewport.clientHeight / 900)));
  }

  function hashIndex() {
    const hash = location.hash.slice(1);
    const parsed = /^\d+$/.test(hash) ? Number(hash) - 1 : 0;
    return Math.max(0, Math.min(slides.length - 1, parsed));
  }

  function go(index, updateHash = true) {
    index = Math.max(0, Math.min(slides.length - 1, index));
    if (current === index) return;
    const previousIndex = current;
    if (current >= 0 && slides[current].contains(document.activeElement)) document.activeElement.blur();
    slides.forEach((slide, slideIndex) => {
      const active = slideIndex === index;
      slide.classList.toggle("active", active);
      slide.inert = !active;
      slide.setAttribute("aria-hidden", String(!active));
      if (active) slide.scrollTop = 0;
      indexButtons[slideIndex].setAttribute("aria-current", active ? "step" : "false");
    });
    current = index;
    const title = slides[index].dataset.title;
    document.getElementById("slide-counter").textContent = `${String(index + 1).padStart(2, "0")} / ${slides.length}`;
    document.getElementById("chapter-label").textContent = slides[index].dataset.chapter;
    document.getElementById("progress-fill").style.width = `${((index + 1) / slides.length) * 100}%`;
    document.getElementById("slide-announcement").textContent = `Slide ${index + 1} de ${slides.length}: ${title}`;
    document.getElementById("notes-title").textContent = `${index + 1}. ${title}`;
    document.getElementById("notes-content").textContent = slides[index].dataset.notes;
    document.title = index === 0 ? "Painel EMPETUR · Transparência que se vê" : `${title} · Painel EMPETUR`;
    previous.disabled = index === 0;
    next.disabled = index === slides.length - 1;
    if (updateHash && location.hash !== `#${index + 1}`) history.pushState(null, "", `#${index + 1}`);
    document.dispatchEvent(new CustomEvent("empetur:slidechange", { detail: { index, previousIndex } }));
  }

  function showDialog(dialog) { if (!dialog.open) dialog.showModal(); }
  function notify(message) {
    const status = document.getElementById("control-message");
    status.textContent = message;
    status.className = "control-toast";
    clearTimeout(notify.timeout);
    notify.timeout = setTimeout(() => { status.className = "sr-only"; }, 4500);
  }
  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
      else notify("Use a opção de tela cheia do seu navegador.");
    } catch { notify("Use a opção de tela cheia do seu navegador."); }
  }

  previous.addEventListener("click", () => go(current - 1));
  next.addEventListener("click", () => go(current + 1));
  document.getElementById("open-index").addEventListener("click", () => showDialog(indexDialog));
  document.getElementById("open-notes").addEventListener("click", () => showDialog(notesDialog));
  document.querySelectorAll("[data-open-sources]").forEach((button) => button.addEventListener("click", () => showDialog(sourcesDialog)));
  document.querySelectorAll("[data-close-dialog]").forEach((button) => button.addEventListener("click", () => button.closest("dialog").close()));
  document.querySelectorAll("dialog").forEach((dialog) => {
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
  });
  fullscreenButton.addEventListener("click", toggleFullscreen);
  document.addEventListener("fullscreenchange", () => {
    const active = Boolean(document.fullscreenElement);
    fullscreenButton.querySelector("span").textContent = active ? "Sair da tela cheia" : "Tela cheia";
    fullscreenButton.setAttribute("aria-label", active ? "Sair da tela cheia" : "Tela cheia");
    fullscreenButton.setAttribute("title", active ? "Sair da tela cheia (F)" : "Tela cheia (F)");
    fit();
  });
  document.addEventListener("keydown", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat || document.querySelector("dialog[open]")) return;
    if (event.target.closest("input,textarea,select,[contenteditable=true]")) return;
    if (event.key === " " && event.target.closest("button,a")) return;
    switch (event.key) {
      case "ArrowRight": case "PageDown": case " ": event.preventDefault(); go(current + 1); break;
      case "ArrowLeft": case "PageUp": event.preventDefault(); go(current - 1); break;
      case "Home": event.preventDefault(); go(0); break;
      case "End": event.preventDefault(); go(slides.length - 1); break;
      default:
        if (event.key.toLowerCase() === "f") { event.preventDefault(); toggleFullscreen(); }
        if (event.key.toLowerCase() === "n") { event.preventDefault(); showDialog(notesDialog); }
        if (event.key.toLowerCase() === "i") { event.preventDefault(); showDialog(indexDialog); }
    }
  });
  viewport.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "touch" && !event.target.closest("button,a")) touchStart = { x: event.clientX, y: event.clientY, id: event.pointerId };
  }, { passive: true });
  viewport.addEventListener("pointerup", (event) => {
    if (!touchStart || event.pointerId !== touchStart.id) return;
    const dx = event.clientX - touchStart.x;
    const dy = event.clientY - touchStart.y;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.8) go(current + (dx < 0 ? 1 : -1));
    touchStart = null;
  }, { passive: true });
  viewport.addEventListener("pointercancel", () => { touchStart = null; }, { passive: true });
  addEventListener("hashchange", () => go(hashIndex(), false));
  addEventListener("popstate", () => go(hashIndex(), false));
  addEventListener("resize", fit);
  matchMedia("(max-width: 700px)").addEventListener("change", fit);
  document.body.classList.add("app-ready");
  go(hashIndex(), false);
  fit();
})();
