"use client";

import { useEffect, type RefObject } from "react";
import { portfolioLooks } from "./home-content";

type Scope = HTMLDivElement;
type Cleanup = () => void;

function setupHeroShader(root: Scope, reduced: MediaQueryList, fine: MediaQueryList, signal: AbortSignal): Cleanup {
  const canvas = root.querySelector<HTMLCanvasElement>("#hero-shader");
  const hero = root.querySelector<HTMLElement>(".hero");
  const fallback = root.querySelector<HTMLElement>(".hero-fallback");
  if (!canvas || !hero || !fallback) return () => {};
  if (reduced.matches || !fine.matches || innerWidth < 800) {
    canvas.dataset.status = "static-preferred";
    return () => {};
  }
  hero.addEventListener("pointermove", event => {
    if (canvas.classList.contains("ready")) return;
    const bounds = hero.getBoundingClientRect();
    fallback.style.translate = `${(event.clientX - bounds.left - bounds.width / 2) * .012}px ${(event.clientY - bounds.top - bounds.height / 2) * .012}px`;
  }, { signal });
  hero.addEventListener("pointerleave", () => { fallback.style.translate = "0px 0px"; }, { signal });

  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
  if (!gl) {
    canvas.dataset.status = "webgl-unavailable";
    return () => {};
  }
  const vertexSource = `
    attribute vec2 p;
    varying vec2 uv;
    void main() { uv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }
  `;
  const fragmentSource = `
    precision mediump float;
    varying vec2 uv;
    uniform sampler2D tex0;
    uniform vec2 resolution;
    uniform vec2 pointer;
    uniform float aspect;
    uniform float strength;
    uniform float seconds;
    void main() {
      vec2 p = uv;
      float ratio = resolution.x / resolution.y;
      vec2 scale = vec2(min(ratio / aspect, 1.), min(aspect / ratio, 1.));
      vec2 delta = p - pointer;
      float d = length(delta * vec2(ratio, 1.));
      float wave = sin(d * 23. - seconds * 2.5) * exp(-d * 5.5);
      p += delta * wave * strength * .17;
      p = (p - .5) * scale + .5;
      gl_FragColor = texture2D(tex0, p);
    }
  `;
  function compile(type: number, source: string) {
    const shader = gl!.createShader(type);
    if (!shader) return null;
    gl!.shaderSource(shader, source);
    gl!.compileShader(shader);
    if (!gl!.getShaderParameter(shader, gl!.COMPILE_STATUS)) { gl!.deleteShader(shader); return null; }
    return shader;
  }
  const vertex = compile(gl.VERTEX_SHADER, vertexSource);
  const fragment = compile(gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();
  if (!vertex || !fragment || !program) {
    if (vertex) gl.deleteShader(vertex);
    if (fragment) gl.deleteShader(fragment);
    if (program) gl.deleteProgram(program);
    canvas.dataset.status = "shader-compile-fallback";
    return () => {};
  }
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    canvas.dataset.status = "shader-link-fallback";
    return () => {};
  }
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  const texture = gl.createTexture();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const uniforms = {
    tex0: gl.getUniformLocation(program, "tex0"),
    resolution: gl.getUniformLocation(program, "resolution"),
    pointer: gl.getUniformLocation(program, "pointer"),
    aspect: gl.getUniformLocation(program, "aspect"),
    strength: gl.getUniformLocation(program, "strength"),
    seconds: gl.getUniformLocation(program, "seconds"),
  };
  const image = new Image();
  const mouse = [.7, .5];
  const started = performance.now();
  let target = [.7, .5];
  let strength = 0;
  let goal = 0;
  let animationFrame = 0;
  let loaded = false;
  let visible = true;
  function size() {
    const bounds = canvas!.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 1.35);
    canvas!.width = Math.max(1, Math.round(bounds.width * dpr));
    canvas!.height = Math.max(1, Math.round(bounds.height * dpr));
    gl!.viewport(0, 0, canvas!.width, canvas!.height);
    gl!.uniform2f(uniforms.resolution, canvas!.width, canvas!.height);
  }
  function render(time: number) {
    animationFrame = 0;
    if (!loaded || !visible || document.hidden || signal.aborted) return;
    mouse[0] += (target[0] - mouse[0]) * .085;
    mouse[1] += (target[1] - mouse[1]) * .085;
    strength += (goal - strength) * .065;
    gl!.uniform2f(uniforms.pointer, mouse[0], mouse[1]);
    gl!.uniform1f(uniforms.strength, strength);
    gl!.uniform1f(uniforms.seconds, (time - started) / 1000);
    gl!.drawArrays(gl!.TRIANGLES, 0, 6);
    if (goal > 0 || strength > .004 || Math.abs(mouse[0] - target[0]) > .003 || Math.abs(mouse[1] - target[1]) > .003) request();
  }
  function request() {
    if (!animationFrame && loaded && visible && !document.hidden && !signal.aborted) animationFrame = requestAnimationFrame(render);
  }
  image.onload = () => {
    if (signal.aborted) return;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.uniform1i(uniforms.tex0, 0);
    gl.uniform1f(uniforms.aspect, image.width / image.height);
    size();
    loaded = true;
    request();
    canvas.classList.add("ready");
    canvas.dataset.status = "webgl-ready";
  };
  image.onerror = () => { canvas.dataset.status = "image-fallback"; };
  image.src = "/assets/campaign.jpg";
  hero.addEventListener("pointermove", event => {
    const bounds = hero.getBoundingClientRect();
    target = [(event.clientX - bounds.left) / bounds.width, 1 - (event.clientY - bounds.top) / bounds.height];
    goal = .38;
    request();
  }, { signal });
  hero.addEventListener("pointerleave", () => { goal = 0; request(); }, { signal });
  window.addEventListener("resize", () => { size(); request(); }, { signal });
  document.addEventListener("visibilitychange", request, { signal });
  const observer = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    if (!visible) { goal = 0; strength = 0; } else request();
  }) : undefined;
  observer?.observe(hero);
  canvas.addEventListener("webglcontextlost", () => {
    loaded = false;
    canvas.classList.remove("ready");
    cancelAnimationFrame(animationFrame);
    animationFrame = 0;
  }, { signal });
  return () => {
    observer?.disconnect();
    cancelAnimationFrame(animationFrame);
    image.onload = image.onerror = null;
    canvas.classList.remove("ready");
    fallback.style.translate = "";
    gl.deleteTexture(texture);
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
  };
}

function setupHome(root: Scope): Cleanup {
  const controller = new AbortController();
  const { signal } = controller;
  const cleanups: Cleanup[] = [];
  const frames = new Set<number>();
  const timers = new Set<number>();
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(pointer:fine)");

  function requireElement<T extends HTMLElement>(selector: string, scope: ParentNode = root): T {
    const element = scope.querySelector<T>(selector);
    if (!element) throw new Error(`Missing home element: ${selector}`);
    return element;
  }
  function all<T extends HTMLElement>(selector: string, scope: ParentNode = root): T[] {
    return Array.from(scope.querySelectorAll<T>(selector));
  }
  function frame(callback: FrameRequestCallback) {
    const id = requestAnimationFrame(time => {
      frames.delete(id);
      if (!signal.aborted) callback(time);
    });
    frames.add(id);
    return id;
  }
  function later(callback: () => void, delay: number) {
    const id = window.setTimeout(() => {
      timers.delete(id);
      if (!signal.aborted) callback();
    }, delay);
    timers.add(id);
  }

  // Portfolio filtering, keyboard navigation, drag scrolling and lightbox.
  const gallery = requireElement<HTMLDivElement>("#gallery");
  const items = all<HTMLButtonElement>("#gallery [data-look-id]");
  const filters = all<HTMLButtonElement>("#portfolio [data-filter]");
  const lightbox = requireElement<HTMLDialogElement>("#lightbox");
  const previousLook = requireElement<HTMLButtonElement>("#prev");
  const nextLook = requireElement<HTMLButtonElement>("#next");
  const previousGallery = requireElement<HTMLButtonElement>("#gallery-prev");
  const nextGallery = requireElement<HTMLButtonElement>("#gallery-next");
  const galleryProgress = requireElement("#gallery-progress");
  let visible = items.map(item => Number(item.dataset.lookId));
  let selected = 0;
  let dragSuppress = false;
  let drag: { start: number; scroll: number; active: boolean; id: number } | null = null;

  function updateGallery() {
    const max = Math.max(0, gallery.scrollWidth - gallery.clientWidth);
    const width = max > 0 ? Math.max(.13, gallery.clientWidth / gallery.scrollWidth) : 1;
    galleryProgress.style.width = `${width * 100}%`;
    galleryProgress.style.transform = `translateX(${max ? gallery.scrollLeft / max * (1 - width) / width * 100 : 0}%)`;
    previousGallery.disabled = gallery.scrollLeft < 3;
    nextGallery.disabled = gallery.scrollLeft >= max - 3;
  }
  function browseGallery(direction: number) {
    const max = Math.max(0, gallery.scrollWidth - gallery.clientWidth);
    const base = gallery.getBoundingClientRect().left + (parseFloat(getComputedStyle(gallery).paddingLeft) || 0);
    const positions = [...new Set([0, ...items.filter(item => !item.hidden).map(item =>
      Math.max(0, Math.min(max, Math.round(item.getBoundingClientRect().left - base + gallery.scrollLeft)))
    ), max])].sort((a, b) => a - b);
    const current = gallery.scrollLeft;
    const target = direction > 0
      ? positions.find(value => value > current + 5)
      : positions.slice().reverse().find(value => value < current - 5);
    gallery.scrollTo({ left: target ?? (direction > 0 ? max : 0), behavior: reduced.matches ? "instant" : "smooth" });
  }
  function displayLook(id: number) {
    const look = portfolioLooks.find(item => item.id === id);
    if (!look) return;
    selected = id;
    requireElement("#lightbox-image").className = `lightbox-image photo tile-${id}`;
    requireElement("#lightbox-title").textContent = look.title;
    requireElement("#lightbox-category").textContent = look.label;
    previousLook.disabled = nextLook.disabled = visible.length < 2;
  }
  function moveLook(direction: number) {
    if (visible.length < 2) return;
    displayLook(visible[(visible.indexOf(selected) + direction + visible.length) % visible.length]);
  }
  for (const button of filters) {
    button.addEventListener("click", () => {
      for (const filter of filters) {
        filter.classList.toggle("active", filter === button);
        filter.setAttribute("aria-pressed", String(filter === button));
      }
      for (const item of items) {
        item.hidden = button.dataset.filter !== "all" && item.dataset.category !== button.dataset.filter;
      }
      visible = items.filter(item => !item.hidden).map(item => Number(item.dataset.lookId));
      gallery.scrollTo({ left: 0, behavior: "instant" });
      frame(updateGallery);
    }, { signal });
  }
  for (const item of items) {
    item.addEventListener("click", () => {
      if (dragSuppress) return;
      displayLook(Number(item.dataset.lookId));
      if (!lightbox.open) lightbox.showModal();
    }, { signal });
  }
  previousLook.addEventListener("click", () => moveLook(-1), { signal });
  nextLook.addEventListener("click", () => moveLook(1), { signal });
  lightbox.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      moveLook(event.key === "ArrowLeft" ? -1 : 1);
    }
  }, { signal });
  previousGallery.addEventListener("click", () => browseGallery(-1), { signal });
  nextGallery.addEventListener("click", () => browseGallery(1), { signal });
  gallery.addEventListener("scroll", updateGallery, { signal, passive: true });
  window.addEventListener("resize", updateGallery, { signal });
  gallery.addEventListener("keydown", event => {
    if (event.target === gallery && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
      event.preventDefault();
      browseGallery(event.key === "ArrowLeft" ? -1 : 1);
    }
  }, { signal });
  gallery.addEventListener("pointerdown", event => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    drag = { start: event.clientX, scroll: gallery.scrollLeft, active: false, id: event.pointerId };
    dragSuppress = false;
  }, { signal });
  gallery.addEventListener("pointermove", event => {
    if (!drag || drag.id !== event.pointerId) return;
    const delta = event.clientX - drag.start;
    if (Math.abs(delta) > 8 && !drag.active) {
      drag.active = true;
      dragSuppress = true;
      gallery.classList.add("dragging");
      gallery.setPointerCapture(event.pointerId);
    }
    if (drag.active) {
      event.preventDefault();
      gallery.scrollLeft = drag.scroll - delta;
    }
  }, { signal });
  function endDrag() {
    if (drag?.active) {
      gallery.classList.remove("dragging");
      later(() => { dragSuppress = false; }, 0);
    }
    drag = null;
  }
  for (const event of ["pointerup", "pointercancel", "lostpointercapture"] as const) {
    gallery.addEventListener(event, endDrag, { signal });
  }
  updateGallery();

  // Two-step enquiry preview.
  const dialog = requireElement<HTMLDialogElement>("#enquiry");
  const form = requireElement<HTMLFormElement>("#enquiry-form");
  const confirmation = requireElement("#confirmation");
  const firstStep = requireElement<HTMLFieldSetElement>('fieldset[data-step="1"]', form);
  const secondStep = requireElement<HTMLFieldSetElement>('fieldset[data-step="2"]', form);
  const date = requireElement<HTMLInputElement>('input[name="date"]', form);
  const service = requireElement<HTMLSelectElement>('select[name="service"]', form);
  const newEnquiry = requireElement<HTMLButtonElement>("#new-enquiry");
  function setStep(step: 1 | 2) {
    firstStep.hidden = firstStep.disabled = step !== 1;
    secondStep.hidden = secondStep.disabled = step !== 2;
    requireElement("#step-progress").style.width = step === 1 ? "50%" : "100%";
  }
  function resetForm(selectedService = "") {
    form.reset();
    const today = new Date();
    date.min = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, "0"), String(today.getDate()).padStart(2, "0")].join("-");
    service.value = selectedService;
    form.hidden = false;
    confirmation.hidden = true;
    setStep(1);
  }
  function openEnquiry(selectedService = "") {
    resetForm(selectedService);
    if (!dialog.open) dialog.showModal();
  }
  function advance() {
    if (!all<HTMLInputElement | HTMLSelectElement>("input,select", firstStep).every(field => field.reportValidity())) return;
    setStep(2);
    requireElement<HTMLInputElement>('input[name="name"]', form).focus();
  }
  resetForm();
  for (const button of all<HTMLButtonElement>("[data-enquire]")) {
    button.addEventListener("click", () => openEnquiry(), { signal });
  }
  for (const button of all<HTMLButtonElement>("[data-service]")) {
    button.addEventListener("click", () => openEnquiry(button.dataset.service), { signal });
  }
  requireElement("#continue").addEventListener("click", advance, { signal });
  requireElement("#back").addEventListener("click", () => setStep(1), { signal });
  form.addEventListener("submit", event => {
    event.preventDefault();
    if (!firstStep.hidden) { advance(); return; }
    if (!all<HTMLInputElement | HTMLTextAreaElement>("input,textarea", secondStep).every(field => field.reportValidity())) return;
    const values = [
      ["Service", service.value],
      ["Event date", date.value],
      ["Location", requireElement<HTMLInputElement>('input[name="venue"]', form).value],
      ["Party size", requireElement<HTMLSelectElement>('select[name="party"]', form).value],
    ];
    const summary = requireElement("#summary");
    summary.replaceChildren(...values.map(([label, value]) => {
      const row = document.createElement("div");
      const term = document.createElement("dt");
      const detail = document.createElement("dd");
      term.textContent = label;
      detail.textContent = value;
      row.append(term, detail);
      return row;
    }));
    form.hidden = true;
    confirmation.hidden = false;
    newEnquiry.focus();
  }, { signal });
  newEnquiry.addEventListener("click", () => resetForm(), { signal });
  dialog.addEventListener("close", () => resetForm(), { signal });
  for (const button of all<HTMLButtonElement>("[data-close]")) {
    button.addEventListener("click", () => {
      const target = button.dataset.close === "enquiry" ? dialog : lightbox;
      target.close();
    }, { signal });
  }
  for (const modal of [dialog, lightbox]) {
    modal.addEventListener("click", event => {
      if (event.target !== modal) return;
      const bounds = modal.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) modal.close();
    }, { signal });
  }

  // Reveal effects and the changing photograph alongside the service chapters.
  if (!reduced.matches && "IntersectionObserver" in window) {
    root.classList.add("motion");
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("seen");
        reveal.unobserve(entry.target);
      }
    }, { threshold: .08, rootMargin: "0px 0px 50px 0px" });
    for (const element of all("[data-reveal]")) reveal.observe(element);
    cleanups.push(() => { reveal.disconnect(); root.classList.remove("motion"); });
  }
  const chapters = all<HTMLElement>(".chapter");
  const storyPhoto = requireElement("#story-photo");
  const storyNext = requireElement("#story-next");
  const storyLabel = requireElement("#story-label");
  let storyId = 0;
  let storyVersion = 0;
  let storyScheduled = false;
  function updateStory() {
    const position = innerHeight * .57;
    const distance = (element: HTMLElement) => Math.abs(element.getBoundingClientRect().top + element.offsetHeight * .5 - position);
    const current = chapters.reduce((best, element) => distance(element) < distance(best) ? element : best);
    const id = Number(current.dataset.look);
    if (id === storyId) return;
    storyId = id;
    const name = current.dataset.name ?? "";
    storyLabel.textContent = name;
    storyPhoto.setAttribute("aria-label", `Illustrative ${name.toLowerCase()} image`);
    if (reduced.matches) { storyPhoto.className = `story-image photo tile-${id}`; return; }
    storyNext.className = `story-image story-next photo tile-${id}`;
    storyNext.style.opacity = "1";
    const version = ++storyVersion;
    later(() => {
      if (version !== storyVersion) return;
      storyPhoto.className = `story-image photo tile-${id}`;
      storyNext.style.transition = "none";
      storyNext.style.opacity = "0";
      frame(() => { storyNext.style.transition = ""; });
    }, 810);
  }
  window.addEventListener("scroll", () => {
    if (storyScheduled) return;
    storyScheduled = true;
    frame(() => { storyScheduled = false; if (innerWidth > 700) updateStory(); });
  }, { signal, passive: true });
  if (!reduced.matches && finePointer.matches) {
    for (const element of all(".magnetic")) {
      element.addEventListener("pointermove", event => {
        const bounds = element.getBoundingClientRect();
        element.style.translate = `${(event.clientX - bounds.left - bounds.width / 2) * .14}px ${(event.clientY - bounds.top - bounds.height / 2) * .14}px`;
      }, { signal });
      element.addEventListener("pointerleave", () => { element.style.translate = "0px 0px"; }, { signal });
    }
  }
  const intro = root.querySelector<HTMLElement>("#intro.studio-intro");
  const introFrame = intro?.querySelector<HTMLElement>(".intro-frame");
  if (intro && introFrame && !reduced.matches && "IntersectionObserver" in window) {
    intro.classList.add("intro-motion");
    let active = false;
    let pending = false;
    function scheduleIntro() {
      if (!active || pending) return;
      pending = true;
      frame(() => {
        pending = false;
        if (!active || reduced.matches) return;
        const bounds = introFrame!.getBoundingClientRect();
        const position = Math.max(-1, Math.min(1, (bounds.top + bounds.height / 2 - innerHeight / 2) / innerHeight));
        introFrame!.style.setProperty("--intro-shift", `${(position * -24).toFixed(2)}px`);
      });
    }
    const observer = new IntersectionObserver(entries => {
      active = entries[0].isIntersecting;
      if (active) { intro.classList.add("intro-in-view"); scheduleIntro(); }
    });
    observer.observe(intro);
    window.addEventListener("scroll", scheduleIntro, { signal, passive: true });
    window.addEventListener("resize", scheduleIntro, { signal, passive: true });
    intro.addEventListener("focusin", () => intro.classList.add("intro-in-view"), { signal });
    reduced.addEventListener("change", () => {
      if (reduced.matches) { intro.classList.remove("intro-motion"); introFrame.style.removeProperty("--intro-shift"); active = false; observer.disconnect(); }
    }, { signal });
    cleanups.push(() => { observer.disconnect(); intro.classList.remove("intro-motion", "intro-in-view"); introFrame.style.removeProperty("--intro-shift"); });
  }
  cleanups.push(setupHeroShader(root, reduced, finePointer, signal));

  return () => {
    controller.abort();
    frames.forEach(cancelAnimationFrame);
    timers.forEach(clearTimeout);
    cleanups.forEach(cleanup => cleanup());
  };
}

export function useHomeMotion(rootRef: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (root) return setupHome(root);
  }, [rootRef]);
}
