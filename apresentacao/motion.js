// Motion design com CSS e Web Animations API. Nenhuma biblioteca externa.
(() => {
  "use strict";
  const slides = [...document.querySelectorAll(".slide")];
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const slideAnimations = new Set();
  let activeIndex = 0;
  let paused = reducedMotion.matches;

  // As palavras mantêm a ordem e os espaços originais para leitura assistiva.
  slides.forEach((slide) => {
    slide.querySelectorAll("h1, h2").forEach((heading) => {
      const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
      const textNodes = [];
      while (walker.nextNode()) textNodes.push(walker.currentNode);
      let wordIndex = 0;
      textNodes.forEach((textNode) => {
        const fragment = document.createDocumentFragment();
        textNode.textContent.split(/(\s+)/).filter(Boolean).forEach((word) => {
          if (/^\s+$/.test(word)) { fragment.append(document.createTextNode(word)); return; }
          const clip = document.createElement("span");
          clip.className = "word-clip";
          const span = document.createElement("span");
          span.className = "motion-word";
          span.style.setProperty("--word-delay", `${180 + wordIndex++ * 85}ms`);
          span.textContent = word;
          clip.append(span);
          fragment.append(clip);
        });
        textNode.replaceWith(fragment);
      });
    });

    const backdrop = document.createElement("div");
    backdrop.className = "motion-backdrop";
    backdrop.setAttribute("aria-hidden", "true");
    backdrop.innerHTML = '<div class="motion-halo"></div><div class="motion-orbit orbit-one"></div><div class="motion-orbit orbit-two"></div><div class="motion-beam"></div>';
    slide.prepend(backdrop);
    [".information-item", ".law-row", ".record-fields span", ".flow-node", ".flow-arrow", ".audience", ".public-questions span", ".tab-names span", ".monthly-steps li"].forEach((selector) => {
      slide.querySelectorAll(selector).forEach((element, index) => element.style.setProperty("--item", index));
    });
  });

  // Setas e sinais visuais são ilustrações; as capturas continuam sendo referências.
  const filterImage = document.querySelector("#slide-9 .screen-image");
  filterImage?.insertAdjacentHTML("beforeend", '<span class="demo-pointer pointer-filter" aria-hidden="true"><svg viewBox="0 0 24 30"><path d="M2 2 2 25 8 20 13 29 18 26 13 17 22 16Z"/></svg></span><span class="demo-click click-filter" aria-hidden="true"></span>');

  const mapScreen = document.querySelector("#slide-10 .tutorial-screen");
  mapScreen?.insertAdjacentHTML("beforeend", '<span class="map-focus" aria-hidden="true"><i></i><i></i><b></b></span><span class="map-focus-caption" aria-hidden="true">Explore o território <span>↗</span></span>');

  const tableScreen = document.querySelector("#slide-11 .tutorial-screen");
  tableScreen?.insertAdjacentHTML("beforeend", '<div class="export-motion" aria-hidden="true"><span style="--file:0"><i></i>CSV</span><span style="--file:1"><i></i>Excel</span><span style="--file:2"><i></i>PDF</span></div><span class="table-scan" aria-hidden="true"></span>');

  const tools = document.querySelector(".control-tools");
  const replay = document.createElement("button");
  replay.type = "button";
  replay.className = "quiet-button motion-control";
  replay.id = "replay-motion";
  replay.title = "Repetir animação do slide (R)";
  replay.setAttribute("aria-label", "Repetir animação do slide");
  replay.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/></svg><span>Repetir</span>';
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "quiet-button motion-control";
  toggle.id = "toggle-motion";
  tools.prepend(replay, toggle);

  function updatePauseControl() {
    document.body.classList.toggle("motion-paused", paused);
    const label = reducedMotion.matches ? "Movimento reduzido pelo sistema" : paused ? "Retomar animações" : "Pausar animações";
    toggle.setAttribute("aria-label", label);
    toggle.setAttribute("aria-pressed", String(paused));
    toggle.title = label;
    toggle.disabled = reducedMotion.matches;
    toggle.innerHTML = paused
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 5 11 7-11 7Z"/></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>';
    replay.disabled = paused;
  }

  function stopSlideAnimations() {
    slideAnimations.forEach((animation) => animation.cancel());
    slideAnimations.clear();
    slides.forEach((slide) => slide.classList.remove("departing"));
  }

  function animateSlide({ index, previousIndex = -1 }) {
    activeIndex = index;
    stopSlideAnimations();
    if (paused || typeof slides[index].animate !== "function") return;
    const direction = previousIndex > index ? -1 : 1;
    const outgoing = previousIndex >= 0 && previousIndex !== index ? slides[previousIndex] : null;
    if (outgoing) {
      outgoing.classList.add("departing");
      const animation = outgoing.animate([
        { opacity: 1, transform: "translateX(0) scale(1)" },
        { opacity: 0, transform: `translateX(${-direction * 95}px) scale(.97)` },
      ], { duration: 570, easing: "cubic-bezier(.3,0,.25,1)", fill: "both" });
      slideAnimations.add(animation);
      animation.finished.then(() => {
        outgoing.classList.remove("departing");
        animation.cancel();
        slideAnimations.delete(animation);
      }).catch(() => {});
    }
    const incoming = slides[index].animate([
      { opacity: 0, transform: `translateX(${direction * 110}px) scale(1.025)`, clipPath: direction > 0 ? "inset(0 0 0 8%)" : "inset(0 8% 0 0)" },
      { opacity: 1, transform: "translateX(0) scale(1)", clipPath: "inset(0 0 0 0)" },
    ], { duration: 850, easing: "cubic-bezier(.16,.8,.2,1)", fill: "both" });
    slideAnimations.add(incoming);
    incoming.finished.then(() => { incoming.cancel(); slideAnimations.delete(incoming); }).catch(() => {});
  }

  function replaySlide() {
    if (paused || document.querySelector("dialog[open]")) return;
    const slide = slides[activeIndex];
    slide.classList.remove("active");
    void slide.offsetWidth;
    slide.classList.add("active");
    animateSlide({ index: activeIndex });
  }

  toggle.addEventListener("click", () => {
    paused = !paused;
    stopSlideAnimations();
    updatePauseControl();
  });
  replay.addEventListener("click", replaySlide);
  document.addEventListener("empetur:slidechange", (event) => animateSlide(event.detail));
  document.addEventListener("keydown", (event) => {
    if (event.key.toLowerCase() !== "r" || event.ctrlKey || event.metaKey || event.altKey || event.repeat || event.target.closest("input,textarea,select,[contenteditable=true]") || document.querySelector("dialog[open]")) return;
    event.preventDefault();
    replaySlide();
  });
  reducedMotion.addEventListener("change", () => {
    paused = reducedMotion.matches;
    stopSlideAnimations();
    updatePauseControl();
  });
  // Não deixa uma animação de transição em andamento interferir na impressão.
  addEventListener("beforeprint", stopSlideAnimations);
  updatePauseControl();
})();
