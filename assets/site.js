"use strict";

const $ = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const html = document.documentElement;
html.classList.add("js");

function navigation() {
  const menu = $("#nav"),
    button = $(".burger");
  const compact = matchMedia("(max-width: 780px)");
  function toggle(open) {
    button.setAttribute("aria-expanded", String(open));
    button.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    menu.classList.toggle("open", open);
  }
  function resize() {
    toggle(false);
    button.hidden = !compact.matches;
  }
  resize();
  compact.addEventListener("change", resize);
  button.addEventListener("click", () => toggle(!menu.classList.contains("open")));
  document.addEventListener("click", (e) => {
    if (!button.contains(e.target)) toggle(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("open")) {
      toggle(false);
      button.focus();
    }
  });
  document.addEventListener("focusin", (e) => {
    if (!menu.contains(e.target) && !button.contains(e.target)) toggle(false);
  });
  if (!$("#projects")) return;
  const links = all("a", menu);
  const anchors = links.map((a) => $(a.hash));
  // Section geometry changes on resize and when the library is filtered.
  // Keep scroll handling free of synchronous layout reads.
  let offsets = [],
    end = Infinity;
  function update() {
    const y = window.scrollY;
    let current = 0;
    offsets.forEach((offset, i) => {
      if (offset <= y) current = i;
    });
    if (y >= end) current = links.length - 1;
    if (links[current].hasAttribute("aria-current")) return;
    links.forEach((a) => a.removeAttribute("aria-current"));
    links[current].setAttribute("aria-current", "location");
  }
  function measure() {
    const y = window.scrollY;
    offsets = anchors.map((s) => s.getBoundingClientRect().top + y - innerHeight * 0.3);
    end = document.documentElement.scrollHeight - innerHeight - 4;
    update();
  }
  const observer = new ResizeObserver(measure);
  for (const el of [document.body, ...anchors]) observer.observe(el);
  window.addEventListener("resize", measure);
  window.addEventListener("scroll", update, { passive: true });
  measure();
}

function projectIndex() {
  const form = $("#filters");
  if (!form) return;
  $(".filter").hidden = false;
  const tabs = all("[data-domain]");
  const groups = all("[data-group]");
  const surprise = $("#random-study");
  let domain = "";
  function update() {
    const filters = new FormData(form);
    let count = 0;
    for (const group of groups) {
      const included = domain === "" || domain === group.dataset.group;
      const rows = all(".project-row", group);
      let visible = 0;
      for (const row of rows) {
        const project = row.dataset;
        row.hidden = !(
          included &&
          (!filters.get("technology") ||
            project.tools.split("|").includes(filters.get("technology"))) &&
          (!filters.get("status") || project.status === filters.get("status")) &&
          (!filters.get("type") || project.type === filters.get("type"))
        );
        if (!row.hidden) visible++;
      }
      group.hidden = !visible;
      count += visible;
    }
    tabs.forEach((tab) => tab.setAttribute("aria-pressed", String(tab.dataset.domain === domain)));
    $('button[type="reset"]', form).disabled = !domain && ![...filters.values()].some(Boolean);
    $("#empty").hidden = count !== 0;
    const choices = all(".project-row:not([hidden]) h4 a");
    surprise.hidden = choices.length < 2;
    if (choices.length > 1) {
      surprise.href = choices[Math.floor(Math.random() * choices.length)].href;
    } else {
      surprise.removeAttribute("href");
    }
    $("#results").textContent =
      "Showing " + count + " of " + all(".project-row").length + " projects";
  }
  for (const tab of tabs)
    tab.addEventListener("click", () => {
      domain = tab.dataset.domain;
      update();
    });
  form.addEventListener("change", update);
  form.addEventListener("reset", (event) => {
    event.preventDefault();
    domain = "";
    for (const menu of all("select", form)) menu.selectedIndex = 0;
    update();
    tabs[0].focus({ preventScroll: true });
  });
  function revealTarget() {
    if (!location.hash.startsWith("#row-")) return;
    const row = document.getElementById(location.hash.slice(1));
    if (row && (row.hidden || row.closest("[hidden]"))) {
      form.reset();
      requestAnimationFrame(() => row.scrollIntoView({ block: "center" }));
    }
  }
  window.addEventListener("pageshow", () => {
    update();
    revealTarget();
  });
  window.addEventListener("hashchange", revealTarget);
  update();
}

function contact() {
  const copy = $("#copy");
  if (!copy || !navigator.clipboard) return;
  copy.hidden = false;
  let timer;
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText($(".email a").getAttribute("href").slice(7));
      copy.classList.add("copied");
      $("#copy-state").textContent = "Email copied. Your move.";
    } catch {
      $("#copy-state").textContent = "Select the email address to copy it manually.";
    }
    clearTimeout(timer);
    timer = setTimeout(() => {
      copy.classList.remove("copied");
      $("#copy-state").textContent = "";
    }, 3000);
  });
}

// A shallow travelling wave under the cache. It is purely decorative.
function wave(canvas) {
  const ctx = canvas?.getContext("2d");
  if (!ctx) return;
  let width, height, ink;
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const scale = Math.min(devicePixelRatio, 1.5);
    canvas.width = width * scale;
    canvas.height = height * scale;
    ctx.scale(scale, scale);
    ink = ctx.createLinearGradient(0, 0, width, 0);
    ink.addColorStop(0, "#50f9d840");
    ink.addColorStop(0.23, "#2de5d419");
    ink.addColorStop(0.54, "#37b4fa2a");
    ink.addColorStop(0.72, "#7982ff0a");
    ink.addColorStop(1, "#8e8cff4a");
  }
  const phase = 0;
  function draw() {
    ctx.clearRect(0, 0, width, height);
    ctx.lineWidth = 0.85;
    ctx.strokeStyle = ink;
    const small = width <= 780;
    for (let i = 0; i < 18; i++) {
      ctx.beginPath();
      const depth = i / 17;
      for (let x = 0; x <= width + 6; x += 6) {
        const u = x / width;
        const amp = (small ? 16 : 32) * (1 + 0.44 * Math.cos(u * 9 + phase));
        const wave =
          amp * Math.sin(u * 11 + phase + depth * 2.6) +
          12 * Math.cos(u * 17 - phase * 0.73 + depth);
        const y =
          height * (0.942 - 0.1 * depth + 0.034 * Math.sin(u * 7 + phase * 0.7 + depth * 3)) -
          wave -
          (small ? 0.06 : 0.25) * height * Math.pow(u, 5);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }
  // The wave is drawn once per size. The compositor moves it as one layer.
  const observer = new ResizeObserver(() => {
    resize();
    draw();
  });
  observer.observe(canvas);
}

function motion() {
  const btn = $(".motion");
  const preferred = matchMedia("(prefers-reduced-motion: reduce)");
  const hero = $(".hero");
  const diagram = $(".chip");
  let paused = preferred.matches;
  try {
    const saved = localStorage.getItem("nc-motion");
    if (saved === "off") paused = true;
  } catch {}
  wave($("#current"));
  function schedule() {
    html.classList.toggle("suspended", document.hidden);
  }
  function sync() {
    html.classList.toggle("running", !paused);
    html.classList.toggle("paused", paused);
    document.dispatchEvent(new Event("motionchange"));
    btn.title = paused ? "Resume motion" : "Pause motion";
    btn.setAttribute("aria-label", btn.title);
    if (paused) diagram?.removeAttribute("style");
    schedule();
  }
  btn.hidden = !(hero || $(".pipeline"));
  btn.addEventListener("click", () => {
    paused = !paused;
    try {
      localStorage.setItem("nc-motion", paused ? "off" : "on");
    } catch {}
    sync();
  });
  preferred.addEventListener("change", (e) => {
    if (e.matches) {
      paused = true;
      sync();
    }
  });
  document.addEventListener("visibilitychange", schedule);
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        target.classList.toggle("offscreen", !isIntersecting);
        if (isIntersecting) target.classList.add("is-visible");
      }
    },
    { threshold: 0 },
  );
  all(".hero,.pipeline,.group-heading,.case-graphic").forEach((el) => observer.observe(el));
  sync();
  if (!diagram) return;
  const panel = $("#machine");
  panel.addEventListener("pointermove", (event) => {
    if (paused || event.pointerType !== "mouse" || scrollY > 8) return;
    const b = panel.getBoundingClientRect();
    const x = (0.5 - (event.clientY - b.top) / b.height) * 9;
    const y = ((event.clientX - b.left) / b.width - 0.5) * 12;
    diagram.style.transform = "rotateX(" + x + "deg) rotateY(" + y + "deg)";
  });
  panel.addEventListener("pointerleave", () => diagram.removeAttribute("style"));
  cacheRead(diagram);
}

function cacheRead(svg) {
  // Replay the sequential trace. A cold line fills on its first word.
  const button = $("#step"),
    caption = $(".instrument figcaption");
  const status = document.createElement("output");
  status.className = "read-status";
  status.setAttribute("aria-live", "polite");
  caption.after(status);
  let word = 0;
  button.hidden = false;
  button.addEventListener("click", () => {
    const index = Math.floor(word / 4);
    const offset = word % 4;
    all(".lit", svg).forEach((cell) => cell.classList.remove("lit"));
    all('[data-line="' + index + '"]', svg).forEach((cell) => cell.classList.add("lit"));
    const x = 328 + 23 * ((index % 8) - Math.floor(index / 8));
    const y = 74 + 11.5 * ((index % 8) + Math.floor(index / 8));
    $(".read-path", svg)?.remove();
    const route = document.createElementNS(svg.namespaceURI, "path");
    route.setAttribute("d", "M52 187H102L" + x + " " + y + "v182L544 354H619");
    route.setAttribute("pathLength", "1");
    route.setAttribute("class", "read-path");
    svg.append(route);
    status.textContent =
      "0x" +
      (word * 4).toString(16).toUpperCase().padStart(4, "0") +
      " · Line " +
      index +
      " · Word " +
      offset +
      " · " +
      (offset ? "Hit" : "Miss + refill");
    button.textContent = "Next read →";
    button.setAttribute("data-active", "");
    word = (word + 1) % 200;
  });
}
navigation();
projectIndex();
contact();
motion();

// A normal image link remains usable without scripting. A dialog keeps the
// reading position and lets keyboard users move through figures in place.
function gallery() {
  const links = all(".evidence a");
  if (!links.length || !window.HTMLDialogElement) return;
  const dialog = document.createElement("dialog");
  dialog.className = "lightbox";
  dialog.setAttribute("aria-label", "Project figures");
  dialog.innerHTML = `<div class="gallery-tools">
 <a class="link" target="_blank" rel="noopener noreferrer">Full resolution ↗</a>
 <button type="button" class="button" autofocus>Close ×</button></div>
 <figure><figcaption aria-live="polite"></figcaption></figure>
 <div class="gallery-pager"><button type="button" class="button">← Previous</button>
 <span></span><button type="button" class="button">Next →</button></div>`;
  document.body.append(dialog);
  const [close, previous, next] = all("button", dialog);
  const photo = new Image();
  let index = 0;
  function show(i) {
    index = (i + links.length) % links.length;
    const link = links[index];
    photo.src = $("a", dialog).href = link.href;
    photo.alt = $("img", link).alt;
    if (!photo.isConnected) $("figure", dialog).prepend(photo);
    $("figcaption", dialog).textContent = link.nextElementSibling.textContent;
    $(".gallery-pager span", dialog).textContent = index + 1 + " / " + links.length;
  }
  $(".gallery-pager", dialog).hidden = links.length === 1;
  links.forEach((link, i) =>
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      show(i);
      dialog.showModal();
    }),
  );
  close.addEventListener("click", () => dialog.close());
  previous.addEventListener("click", () => show(index - 1));
  next.addEventListener("click", () => show(index + 1));
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") show(index - 1);
    if (event.key === "ArrowRight") show(index + 1);
  });
}
gallery();
