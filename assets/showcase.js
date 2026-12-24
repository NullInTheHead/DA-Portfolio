"use strict";

// Native scroll owns navigation. The pinned version activates only when
// the complete panel fits, with the three ordinary links as a fallback.
function startShowcase() {
  const section = document.querySelector("#projects");
  if (!section) return;
  const stage = section.querySelector(".stage");
  const chapters = [...stage.querySelectorAll(".feature")];
  const buttons = [...stage.querySelectorAll("[data-scene]")];
  const bar = stage.querySelector(".track");
  const mast = document.querySelector(".mast");
  const hero = document.querySelector(".hero-inner");
  const tracks =
    CSS.supports("animation-timeline: scroll(root)") && CSS.supports("animation-range: 50px 150px");
  let start = 0,
    stride = 0,
    selected = -1,
    enabled = false;

  function select(index) {
    if (index === selected) return;
    selected = index;
    buttons.forEach((button, i) => {
      button.setAttribute("aria-pressed", String(index === i));
      if (index !== i && chapters[i].contains(document.activeElement))
        buttons[index].focus({ preventScroll: true });
      chapters[i].inert = index !== i;
    });
    stage.dataset.active = chapters[index].id;
  }
  function go(index, behavior = "smooth") {
    if (!enabled) return;
    window.scrollTo({ top: start + stride * index, behavior });
  }
  for (const [i, button] of buttons.entries()) {
    button.addEventListener("click", () => go(i));
    button.addEventListener("keydown", (event) => {
      if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
      const next =
        event.key === "Home"
          ? 0
          : event.key === "End"
            ? buttons.length - 1
            : (i + (event.key === "ArrowRight" ? 1 : -1) + buttons.length) % buttons.length;
      event.preventDefault();
      buttons[next].focus({ preventScroll: true });
      go(next);
    });
  }
  // CSS owns the entire visual transition. Only update the accessibility
  // state at chapter boundaries. Do not read layout or animate from JS here.
  function update() {
    if (!enabled) return;
    const index = Math.round((scrollY - start) / stride);
    select(Math.max(0, Math.min(index, chapters.length - 1)));
  }
  let previousWidth = 0,
    previousHeight = 0;
  function resize() {
    // Mobile browser controls can continuously resize the visual viewport.
    if (
      previousWidth === innerWidth &&
      (previousHeight === innerHeight ||
        (matchMedia("(pointer: coarse)").matches && Math.abs(previousHeight - innerHeight) < 150))
    )
      return;
    measure();
  }
  function measure() {
    previousWidth = innerWidth;
    previousHeight = innerHeight;
    const moving = document.documentElement.classList.contains("running");
    const reading = enabled && scrollY >= start && scrollY <= start + stride * 2;
    const fraction = reading ? (scrollY - start) / stride : 0;
    const active = chapters[selected];
    const canPin = tracks && moving && innerHeight >= 655 && innerWidth >= 350;
    section.classList.add("interactive");
    section.classList.toggle("cinema", canPin);
    const h = stage.offsetHeight;
    const minTop = mast.offsetHeight + 10;
    enabled = canPin && h + minTop + 10 <= innerHeight;
    section.classList.toggle("cinema", enabled);
    if (!enabled) {
      for (const panel of chapters) panel.inert = false;
      selected = -1;
      if (reading) active.scrollIntoView({ behavior: "instant", block: "center" });
      return;
    }
    const pin = Math.min(minTop + 48, Math.floor((innerHeight - h + minTop) / 2));
    stride = Math.max(470, Math.round(Math.min(innerHeight * 0.8, 825)));
    start = Math.round(
      scrollY +
        section.getBoundingClientRect().top +
        parseFloat(getComputedStyle(section).paddingTop) -
        pin,
    );
    section.style.setProperty(
      "--extra",
      stride * (chapters.length - 1) + Math.round(0.09 * stride) + "px",
    );
    section.style.setProperty("--pin", pin + "px");
    section.style.setProperty("--begin", start + "px");
    section.style.setProperty("--finish", start + stride * 2 + "px");
    hero.style.setProperty("--exit", Math.round(hero.offsetHeight * 0.86) + "px");
    if (reading) go(fraction, "instant");
    update();
  }
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener("pageshow", measure);
  document.fonts.ready.then(measure);
  document.addEventListener("motionchange", measure);
  resize();
  const split = $("#split");
  split.addEventListener("input", () => {
    $("#story-visionguard").style.setProperty("--split", split.value + "%");
    split.setAttribute("aria-valuetext", split.value + "% original image");
  });
  const modeButtons = all("[data-measure]");
  const rows = all("#story-microinfer .plot-row");
  for (const button of modeButtons) {
    button.addEventListener("click", () => {
      const size = button.dataset.measure === "size";
      modeButtons.forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
      const values = rows.map((row) => Number(row.dataset[button.dataset.measure]));
      const max = size ? Math.max(...values) : 40;
      rows.forEach((row, i) => {
        $("i", row).style.setProperty("--w", (values[i] / max) * 100 + "%");
        $("b", row).textContent = values[i].toFixed(2);
      });
      $("#story-microinfer .plot-title span").textContent = size ? "WEIGHTS / MiB" : "PERPLEXITY";
      $(".weights output").textContent =
        values.map((n, i) => $("span", rows[i]).textContent + " " + n.toFixed(2)).join(" · ") +
        (size ? " MiB" : " · Lower is better");
    });
  }
  const candidates = all("[data-payment]");
  for (const button of candidates)
    button.addEventListener("click", () => {
      const b = button.dataset.payment === "1";
      candidates.forEach((c) => c.setAttribute("aria-pressed", String(c === button)));
      $("#story-ledgerlens").classList.toggle("candidate-b", b);
      $(".invoice output").textContent = b
        ? "₹2,945.41 · 38 days later · ₹0.41 over"
        : "₹2,945.00 · 5 days later · Exact amount";
    });
}
startShowcase();
