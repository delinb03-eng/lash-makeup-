"use client";

import Header from "../components/header";
import Footer from "../components/footer";
import Link from "next/link";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";
import { CustomEase } from "gsap/dist/CustomEase";
import { useEffect, useRef, useState, type RefObject, type MouseEvent } from "react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger, CustomEase);
}

/* ----- Content: service IDs match the existing /service route. ----- */
const ASSETS = "/assets/services-v23";
const SERVICES = [
  {
    id: "bridal", nav: "Bridal", label: "Bridal makeup",
    first: "Bridal", second: "makeup.", context: "For your wedding day",
    description: "A considered look for your wedding day, centred on your features, personal style and the occasion.",
    items: ["Bridal makeup", "Bridal trial enquiries", "Wedding party makeup", "Personalised makeup looks"],
    image: "6c831e7e3db2.jpg", alt: "Illustrative close-up of a bride wearing softly defined makeup",
    nextImage: "0ca45d1d9661.jpg", nextAlt: "Illustrative bridal portrait with a bouquet",
    cta: "Enquire about bridal makeup", direction: "left",
  },
  {
    id: "editorial", nav: "Editorial", label: "Editorial & commercial",
    first: "Editorial &", second: "commercial.", context: "For creative briefs",
    description: "Makeup for photoshoots, editorials and brand campaigns, shaped around the creative direction and the story you want to tell.",
    items: ["Editorial photoshoots", "Beauty and fashion campaigns", "Brand photography", "Creative briefs"],
    image: "3b94f4ec0cae.jpg", alt: "Illustrative editorial beauty portrait in warm light",
    nextImage: "3f9c0b81ea42.jpg", nextAlt: "Illustrative statement editorial makeup portrait",
    cta: "Discuss your project", direction: "right",
  },
  {
    id: "film", nav: "Film & TV", label: "Film & television",
    first: "Film &", second: "television.", context: "For productions",
    description: "Professional makeup artistry for film and television enquiries. Share your production brief, shoot dates and requirements.",
    items: ["Film projects", "Television productions", "Production-specific makeup", "Shoot schedules and requirements"],
    image: "2874b621c758.jpg", alt: "Illustrative behind-the-scenes makeup application",
    nextImage: null, nextAlt: "", cta: "Discuss your production", direction: "up",
  },
] as const;
type Service = (typeof SERVICES)[number];
type ServiceId = Service["id"];
type ServicesProps = { contactHref?: string; galleryHref?: string };
const PROCESS = [
  { title: "Share your occasion", text: "Tell the studio your date, location and service requirements." },
  { title: "Discuss your vision", text: "Share inspiration, your personal style or a creative brief." },
  { title: "Confirm the details", text: "Ask about availability, arrangements and an individual quote." },
  { title: "Prepare for your appointment", text: "Follow the agreed preparation instructions once confirmed." },
] as const;
const FAQ = [
  ["Can I enquire about a bridal trial?", "Yes, request a trial and include your wedding date and preferred look. Ask the studio to confirm trial availability and arrangements."],
  ["Can I include my wedding party?", "Share the number of people and your schedule. The studio can confirm whether your requirements can be accommodated."],
  ["How do I check event availability?", "Use the enquiry page to share your preferred date, location and service. Availability must be confirmed by the studio."],
  ["Do you travel outside Dallas–Fort Worth?", "Include the event location when enquiring. Travel availability, arrangements and any fees need to be confirmed."],
  ["Can I book editorial or production makeup?", "Share the brief, shoot dates, location and requirements using the Contact page. The studio can discuss the project with you."],
  ["How do I request pricing?", "Include the service, party size, location and schedule so the studio can discuss an individual quote."],
  ["Does an enquiry confirm a booking?", "No. An enquiry is a request. The studio must separately confirm availability and booking arrangements."],
] as const;

/* ----- Scoped residual styling; layout is primarily Tailwind. ----- */
const residualStyles = `
@font-face{font-family:StudioSerif;src:url('/assets/services-v23/7b99138ffa3b.ttf') format('truetype');font-style:normal;font-weight:400;font-display:swap}
@font-face{font-family:StudioSerif;src:url('/assets/services-v23/64af109bd585.ttf') format('truetype');font-style:italic;font-weight:400;font-display:swap}
@font-face{font-family:StudioSans;src:url('/assets/services-v23/b5e3105945aa.ttf') format('truetype');font-style:normal;font-weight:400;font-display:swap}
@font-face{font-family:StudioSans;src:url('/assets/services-v23/42f1d9457585.ttf') format('truetype');font-style:normal;font-weight:600 800;font-display:swap}
.services-page{--serif:StudioSerif,Georgia,serif;--sans:StudioSans,Arial,sans-serif;--service-header-height:120px;--service-header-space:120px;--service-nav-height:64px;--service-gutter:clamp(22px,5.5vw,96px)}
.services-page a{color:inherit;text-decoration:none}
.services-page .header{position:absolute;inset:0 0 auto;z-index:5;color:#f5f0e6;display:flex;align-items:center;justify-content:space-between;margin:0 5.5%;padding:28px 0;border-bottom:1px solid #fff3;gap:40px}
.services-page .header .brand-with-svg{display:inline-flex;align-items:center;flex:0 0 auto;line-height:1;max-width:180px;min-width:90px;overflow:visible}
.services-page .header .lash-brand-svg{display:block;width:clamp(110px,12vw,170px);height:auto;max-height:100px;overflow:visible;filter:drop-shadow(0 2px 4px rgba(0,0,0,.18))}
.services-page .header nav{display:flex;gap:34px;font-size:14px}
.services-page .header nav a{padding:10px 0;position:relative}
.services-page .header nav a::after{content:"";height:1px;background:currentColor;position:absolute;left:0;bottom:3px;right:100%;transition:right .35s}
.services-page .header nav a:hover::after,.services-page .header nav a[aria-current=page]::after{right:0}
.services-page .header-cta{color:#fff;background:none;border:1px solid #e0c6909c;border-radius:100px;padding:12px 24px;display:flex;align-items:center;gap:18px}
.services-page .menu-toggle{display:none;width:44px;height:44px;border:0;background:none;padding:11px}
.services-page .menu-toggle span{display:block;height:1px;background:#fff;margin:7px 0}
.services-page .footer{background:#101c2a;color:#e9e4d9;padding:45px 6% 24px;border-top:1px solid #ffffff30;display:grid;grid-template-columns:1fr 1fr;gap:30px}
.services-page .footer .brand{display:inline-flex}
.services-page .footer p{color:#c2beb6;font-size:13px;margin-top:13px}
.services-page .footer>p{grid-column:1/-1;border-top:1px solid #ffffff30;padding-top:18px}
.services-page .footer-links{display:flex;align-items:flex-start;justify-content:flex-end;flex-wrap:wrap;gap:24px;font-size:14px}
.services-page .footer a:hover{color:#e0c795}
.services-page *,.services-page *::before,.services-page *::after{box-sizing:border-box}
.services-page #main{scroll-margin-top:var(--service-header-height)}
.services-page [data-chapter]{scroll-margin-top:calc(var(--service-header-height) + var(--service-nav-height) + 20px)}
.services-page :is(a,button,summary):focus-visible{outline:2px solid #77383b;outline-offset:4px}
.services-page .service-dark :is(a,button):focus-visible{outline-color:#e0c795}
.services-page .service-chapter:focus{outline:none}
.services-page .service-mask{display:block;overflow:hidden;padding:.025em 0 .10em}
.services-page .service-mask>*{display:block}
.services-page .service-curtain{position:absolute;inset:0;background:#d8bd8b;transform:scaleX(0);transform-origin:right;pointer-events:none;z-index:2}
.services-page .service-chapter[data-direction=right] .service-curtain{transform-origin:left}
.services-page .service-chapter[data-direction=up] .service-curtain{transform-origin:top}
.services-page .service-photo-layer{clip-path:inset(0 100% 0 0)}
.services-page .service-action{isolation:isolate;position:relative;overflow:hidden}
.services-page .service-action::before{content:"";position:absolute;inset:0;background:#77383b;z-index:-1;transform:scaleX(0);transform-origin:left;transition:transform .35s cubic-bezier(.2,.75,.2,1)}
.services-page .service-action:hover,.services-page .service-action:focus-visible{color:#fff}
.services-page .service-action:hover::before,.services-page .service-action:focus-visible::before{transform:scaleX(1)}
.services-page .service-arrow{display:inline-block;position:relative;width:12px;height:12px;flex:none;transition:transform .25s ease;vertical-align:middle}
.services-page .service-arrow::before{content:"";position:absolute;top:5px;left:0;width:11px;height:1px;background:currentColor;transform:rotate(-45deg)}
.services-page .service-arrow::after{content:"";position:absolute;right:1px;top:0;width:6px;height:6px;border-top:1px solid currentColor;border-right:1px solid currentColor}
.services-page .service-arrow-down{rotate:90deg}
.services-page :is(a,button):hover .service-arrow{transform:translate(3px,-2px)}
.services-page .service-nav a[aria-current=true]{color:#77383b}
.services-page .service-nav a[aria-current=true] .service-nav-dot{opacity:1}
.services-page header a[aria-current=page]{color:#e0c795}
.services-page .service-gallery figure{margin:0}
.services-page .service-faq-panel{height:0;overflow:hidden}
.services-page .service-faq-icon{transition:transform .25s ease}
.services-page [aria-expanded=true] .service-faq-icon{transform:rotate(45deg)}
.services-page [data-service-reveal]:focus-within{opacity:1!important;visibility:visible!important}
@media(max-width:850px){
 .services-page{--service-gutter:clamp(20px,5vw,32px)}
 .services-page .service-hero{padding-top:calc(var(--service-header-space) + 40px)}
 .services-page .service-hero-grid,.services-page .service-chapter-grid,.services-page .service-cta-grid{grid-template-columns:minmax(0,1fr)}
 .services-page .service-chapter-grid>.service-figure{order:0}
 .services-page .service-chapter-grid>.service-copy{order:1}
}
@media(max-width:700px){
 .services-page .header{min-height:76px;padding:9px 5%;gap:12px}
 .services-page .header .brand-with-svg{max-width:115px;min-width:0}
 .services-page .header .lash-brand-svg{width:110px;max-height:78px}
 .services-page .header nav{display:none}
 .services-page .header-cta{padding:9px 14px;font-size:12px}
 .services-page .menu-toggle{display:block}
 .services-page .header nav.open{position:absolute;display:flex;top:76px;left:0;right:0;margin:0;padding:16px 5%;background:#101c2a;flex-direction:column;gap:4px}
 .services-page .footer{grid-template-columns:1fr;gap:20px;font-size:14px;padding-block:35px 24px}
 .services-page .footer-links{justify-content:flex-start;gap:18px}
}
@media(prefers-reduced-motion:reduce){
 .services-page .service-main *,.services-page .service-main *::before,.services-page .service-main *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}
 .services-page [data-service-reveal],.services-page [data-service-hero],.services-page .service-mask>*{opacity:1!important;visibility:visible!important;transform:none!important;clip-path:none!important}
 .services-page .service-curtain{transform:scaleX(0)!important;transform:scaleY(0)!important}
 .services-page .service-photo-layer{clip-path:inset(0 100% 0 0)!important}
}
@media print{.services-page [data-service-reveal],.services-page [data-service-hero]{opacity:1!important;transform:none!important;visibility:visible!important}.services-page .service-curtain{display:none!important}}
`;

const pageSection = "px-[var(--service-gutter)] py-[clamp(65px,7vw,115px)]";
const headingClass = "m-0 text-[clamp(51px,7.3vw,110px)] font-normal leading-[1.03] tracking-[-.055em] [font-family:var(--serif)]";
const actionClass = "service-action inline-flex min-h-[52px] items-center justify-center gap-4 border border-[#c1a36d] bg-[#e0c795] px-6 py-3 text-sm font-semibold text-[#18232c] transition-colors";
const arrowClass = "service-arrow";

/* ----- Animation controller, independent of navigation state. ----- */
function useServicesMotion(rootRef: RefObject<HTMLDivElement | null>, headerRef: RefObject<HTMLElement | null>) {
  useGSAP(() => {
    const root = rootRef.current;
    if (!root) return;
    const main = root.querySelector<HTMLElement>(".service-main");
    const header = headerRef.current ?? root.querySelector<HTMLElement>("header");
    const nav = root.querySelector<HTMLElement>(".service-nav");
    if (!main || !nav) return;
    const q = <T extends HTMLElement = HTMLElement,>(selector: string) => main.querySelector<T>(selector);
    const all = (selector: string) => [...main.querySelectorAll<HTMLElement>(selector)];
    const titleEase = CustomEase.create("lashSvcTitle", ".16,1,.3,1");
    const maskEase = CustomEase.create("lashSvcMask", ".76,0,.24,1");
    const photoEase = CustomEase.create("lashSvcPhoto", ".2,.75,.2,1");
    let disposed = false, raf = 0, last = "", heroPlayed = false;
    const rows = all("[data-chapter]");
    const links = all("[data-chapter-link]");
    const bars = all("[data-chapter-progress]");
    const clamp = (n: number) => Math.max(0, Math.min(1, n));
    let active = -1;
    let offset = 0;
    const setProgress = bars.map(bar => gsap.quickSetter(bar, "scaleX"));

    // Track active service even when animations are disabled, with no React rendering on scroll.
    function updateChapters() {
      const marker = offset + nav!.getBoundingClientRect().height + Math.max(26, (innerHeight - offset) * .24);
      const rects = rows.map(row => row.getBoundingClientRect());
      let index = 0;
      rects.forEach((r, i) => { if (r.top <= marker) index = i; });
      if (index !== active) {
        active = index;
        links.forEach((a, i) => {
          if (i === index) a.setAttribute("aria-current", "true");
          else a.removeAttribute("aria-current");
        });
      }
      rects.forEach((r, i) => setProgress[i]?.(i < index ? 1 : i > index ? 0 : clamp((marker-r.top)/Math.max(1, r.height))));
    }
    const refresh = () => {
      if (disposed || raf) return;
      raf = requestAnimationFrame(() => { raf = 0; if (!disposed) { ScrollTrigger.refresh(); updateChapters(); } });
    };
    function measure() {
      let position = "static";
      for (let el = header; el && el !== root; el = el.parentElement) {
        const p = getComputedStyle(el).position;
        if (p === "fixed" || p === "sticky") { position = p; break; }
      }
      const h = Math.ceil(header?.getBoundingClientRect().height ?? 0);
      offset = position === "static" ? 0 : h;
      const space = position === "fixed" ? h : 0;
      const navH = Math.ceil(nav!.getBoundingClientRect().height);
      const key = [offset, space, navH].join(":");
      if (key === last) return;
      last = key;
      root!.style.setProperty("--service-header-height", offset + "px");
      root!.style.setProperty("--service-header-space", space + "px");
      root!.style.setProperty("--service-nav-height", navH + "px");
      refresh();
    }
    measure();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : undefined;
    if (header) ro?.observe(header); ro?.observe(nav);
    window.addEventListener("resize", measure, { passive: true });
    document.fonts?.ready.then(() => { if (!disposed) refresh(); });
    const chapters = q(".service-chapters");
    if (chapters) ScrollTrigger.create({
      trigger: chapters, start: "top bottom", end: "bottom top",
      onUpdate: updateChapters, onRefresh: updateChapters,
      onEnter: updateChapters, onEnterBack: updateChapters,
    });
    updateChapters();

    // Natural hash navigation works before hydration as well.
    const correctHash = () => {
      const id = location.hash.slice(1);
      const row = rows.find(r => r.id === id);
      if (row && !disposed) requestAnimationFrame(() => {
        if (!disposed) { row.scrollIntoView({ block: "start", behavior: "instant" }); updateChapters(); }
      });
    };
    if (location.hash) correctHash();
    window.addEventListener("hashchange", correctHash);

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const abort = new AbortController();
      const hero = q(".service-hero");
      const intro = gsap.timeline({ paused: true, defaults: { ease: titleEase } });
      if (hero && !heroPlayed && window.scrollY < 80 && !location.hash) {
        heroPlayed = true;
        intro.fromTo(all(".service-hero .service-mask>*"), { yPercent: 110, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: .85, stagger: .14 }, .04);
        intro.fromTo(all(".service-hero [data-service-hero]"), { opacity: 0, y: 17 },
          { opacity: 1, y: 0, duration: .55, stagger: .08 }, .32);
        const curtain = q(".service-hero .service-curtain");
        const photo = q(".service-hero-image");
        if (curtain) intro.fromTo(curtain, { scaleX: 1 }, { scaleX: 0, duration: 1.06, ease: maskEase }, .10);
        if (photo) intro.fromTo(photo, { scale: 1.07 }, { scale: 1, duration: 1.4, ease: photoEase }, 0);
        intro.play(0);
        hero.addEventListener("focusin", () => intro.progress(1), { signal: abort.signal });
      }
      // Reveal on entry, not while offscreen: fast scrolling cannot leave invisible content.
      rows.forEach(row => {
        const tl = gsap.timeline({ paused: true, defaults: { immediateRender: false, ease: titleEase } });
        const curtain = row.querySelector<HTMLElement>(".service-curtain");
        const image = row.querySelector<HTMLElement>(".service-chapter-image");
        const axis = row.dataset.direction === "up" ? "scaleY" : "scaleX";
        if (curtain) tl.fromTo(curtain, { [axis]: 1 }, { [axis]: 0, duration: .98, ease: maskEase }, 0);
        if (image) tl.fromTo(image, { scale: 1.07 }, { scale: 1, duration: 1.15, ease: photoEase }, 0);
        tl.fromTo(row.querySelectorAll(".service-mask>*"), { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .84, stagger: .12 }, .06);
        tl.fromTo(row.querySelectorAll("[data-chapter-copy]"), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: .5, stagger: .065 }, .26);
        ScrollTrigger.create({ trigger: row, start: "top 82%", once: true, onEnter: () => tl.play(), onEnterBack: () => tl.progress(1) });
        row.addEventListener("focusin", () => tl.progress(1), { signal: abort.signal });
      });
      all("[data-service-reveal]").forEach(el => {
        const tl = gsap.timeline({ paused: true });
        const mode = el.dataset.serviceReveal;
        if (mode === "mask") {
          tl.fromTo(el, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0)", duration: .9, ease: maskEase, immediateRender: false });
        } else if (mode === "title") {
          tl.fromTo(el.querySelectorAll(".service-mask>*"), { yPercent: 105, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .8, stagger: .12, ease: titleEase, immediateRender: false });
        } else {
          tl.fromTo(el, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .6, ease: titleEase, immediateRender: false });
        }
        ScrollTrigger.create({ trigger: el, start: "top 92%", once: true, onEnter: () => tl.play(), onEnterBack: () => tl.progress(1) });
        el.addEventListener("focusin", () => tl.progress(1), { signal: abort.signal });
      });

      // Scroll-linked process line; individual stages retain visible text.
      const process = q(".service-process");
      const processTrack = q(".service-process-progress");
      if (process && processTrack) gsap.fromTo(processTrack, { scaleX: 0, scaleY: 1 }, {
        scaleX: 1, ease: "none", scrollTrigger: {
          trigger: process, start: "top 85%", end: "bottom 55%", scrub: .35,
        },
      });
      return () => abort.abort();
    });
    mm.add("(min-width:851px) and (pointer:fine) and (prefers-reduced-motion:no-preference)", () => {
      const hero = q(".service-hero");
      const hp = q(".service-hero-parallax");
      if (hero && hp) gsap.fromTo(hp, { yPercent: -2 }, { yPercent: 2, ease: "none",
        scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: .65 } });
      for (const row of rows) {
        const parallax = row.querySelector(".service-chapter-parallax");
        const layer = row.querySelector(".service-photo-layer");
        if (parallax) gsap.fromTo(parallax, { yPercent: -2 }, { yPercent: 2, ease: "none",
          scrollTrigger: { trigger: row, start: "top bottom", end: "bottom top", scrub: .65 } });
        if (layer) gsap.fromTo(layer, { clipPath: row.dataset.direction === "right" ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)" }, {
          clipPath: "inset(0)", ease: "none",
          scrollTrigger: { trigger: row, start: "top 58%", end: "bottom 35%", scrub: .5 },
        });
      }
    });
    return () => {
      disposed = true; if (raf) cancelAnimationFrame(raf);
      ro?.disconnect(); window.removeEventListener("resize", measure);
      window.removeEventListener("hashchange", correctHash); mm.revert();
      ["--service-header-height","--service-header-space","--service-nav-height"].forEach(key=>root.style.removeProperty(key));
    };
  }, { scope: rootRef });
}

/* ----- Small reusable pieces, all in this file. ----- */
function MaskTitle({ first, second, id, className = "", gold = false }: {first: string; second: string; id?: string; className?: string; gold?: boolean}) {
  return <h2 id={id} className={headingClass + " " + className}><span className="service-mask"><span>{first}</span></span><span className="service-mask"><em className={gold ? "font-normal text-[#e0c795]" : "font-normal text-[#77383b]"}>{second}</em></span></h2>;
}
function Arrow({down = false}: {down?: boolean}) {
  return <span aria-hidden="true" className={arrowClass+(down?" service-arrow-down":"")} />;
}
function Chapter({service, contactHref}: {service: Service; contactHref: string}) {
  const reverse = service.id === "editorial";
  const dark = service.id === "film";
  return (
    <article id={service.id} tabIndex={-1} data-chapter data-direction={service.direction}
      className={"service-chapter "+pageSection+(dark?" service-dark bg-[#101c2a] text-[#f7f3eb]":" bg-[#f7f3eb] text-[#18232c]")}
      aria-labelledby={service.id+"-title"}>
      <div className="service-chapter-grid mx-auto grid max-w-[1400px] grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-center gap-[clamp(30px,7vw,100px)]">
        <figure className={"service-figure m-0 min-w-0 "+(reverse?"order-2":"order-1")}>
          <div className="relative isolate aspect-[4/4.65] max-h-[640px] overflow-hidden bg-[#c9b7a5] max-[850px]:aspect-[5/4]">
            <div className="service-chapter-parallax absolute -inset-[3%]">
              <Image src={ASSETS+"/"+service.image} alt={service.alt} fill sizes="(max-width:850px) 90vw, 44vw" className="service-chapter-image object-cover" />
              {service.nextImage && <div className="service-photo-layer absolute inset-0"><Image src={ASSETS+"/"+service.nextImage} alt={service.nextAlt} fill sizes="(max-width:850px) 90vw, 44vw" className="object-cover" /></div>}
            </div>
            <span className="service-curtain" aria-hidden="true" />
          </div>
          <figcaption data-chapter-copy className={"mt-3 text-xs "+(dark?"text-[#c9c3b9]":"text-[#655f58]")}>Illustrative concept photography</figcaption>
        </figure>
        <div className={"service-copy min-w-0 "+(reverse?"order-1":"order-2")}>
          <p data-chapter-copy className={"mb-5 text-xs font-semibold uppercase tracking-[.13em] "+(dark?"text-[#e0c795]":"text-[#77383b]")}>{service.context}</p>
          <MaskTitle first={service.first} second={service.second} id={service.id+"-title"} gold={dark} />
          <p data-chapter-copy className={"mt-6 max-w-[470px] text-[clamp(16px,1.35vw,20px)] leading-[1.7] "+(dark?"text-[#e2dbd0]":"text-[#565b59]")}>{service.description}</p>
          <ul className={"m-0 mt-7 max-w-[470px] list-none border-t p-0 "+(dark?"border-[#f7f3eb]/25":"border-[#cfc5b7]")}>
            {service.items.map(item=><li data-chapter-copy key={item} className={"flex min-h-[45px] items-center gap-3 border-b py-3 text-sm "+(dark?"border-[#f7f3eb]/25":"border-[#cfc5b7]")}><span aria-hidden="true" className={"h-1.5 w-1.5 shrink-0 rounded-full "+(dark?"bg-[#e0c795]":"bg-[#77383b]")} />{item}</li>)}
          </ul>
          <div data-chapter-copy className="mt-7"><Link href={contactHref} className={actionClass}>{service.cta}<Arrow /></Link></div>
        </div>
      </div>
    </article>
  );
}
function FaqItem({index, question, answer}: {index:number;question:string;answer:string}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const openRef = useRef(false);
  const [open,setOpen] = useState(false);
  const { contextSafe } = useGSAP({scope:rootRef});
  const toggle = contextSafe(() => {
    const panel = panelRef.current;
    if (!panel) return;
    const next = !openRef.current;
    openRef.current=next;setOpen(next);
    gsap.killTweensOf(panel);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { gsap.set(panel,{height:next?"auto":0});ScrollTrigger.refresh();return; }
    gsap.set(panel,{height:panel.getBoundingClientRect().height});
    gsap.to(panel,{height:next?panel.scrollHeight:0,duration:.32,ease:"power2.inOut",overwrite:"auto",
      onComplete:()=>{if(openRef.current)gsap.set(panel,{height:"auto"});ScrollTrigger.refresh();}});
  });
  return <div ref={rootRef} className="border-b border-[#cfc5b7]">
    <h3 className="m-0"><button type="button" id={"service-faq-trigger-"+index} aria-expanded={open} aria-controls={"service-faq-panel-"+index} onClick={toggle} className="flex min-h-16 w-full items-center justify-between gap-5 py-5 text-left text-[clamp(17px,1.8vw,22px)] font-normal">{question}<span aria-hidden="true" className="service-faq-icon shrink-0 text-[26px] text-[#77383b]">+</span></button></h3>
    <div ref={panelRef} id={"service-faq-panel-"+index} role="region" aria-labelledby={"service-faq-trigger-"+index} aria-hidden={!open} className="service-faq-panel"><p className="m-0 max-w-[700px] pb-6 pr-4 text-[15px] leading-[1.75] text-[#565b59]">{answer}</p></div>
  </div>;
}
function Portfolio({galleryHref}: {galleryHref:string}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const panels = useRef<(HTMLAnchorElement|null)[]>([]);
  const active = useRef<number|null>(null);
  const { contextSafe } = useGSAP({scope:rootRef});
  const expand = contextSafe((index:number|null)=>{
    active.current = index;
    if(!matchMedia("(min-width:851px) and (prefers-reduced-motion:no-preference)").matches)return;
    panels.current.forEach((panel,i)=>{
      if(!panel)return;
      gsap.to(panel,{flexGrow:index===i?1.38:1,duration:.55,ease:"power3.inOut",overwrite:"auto"});
      const photo=panel.querySelector("img");
      if(photo)gsap.to(photo,{scale:index===i?1.075:1,duration:.65,ease:"power2.out",overwrite:"auto"});
    });
  });
  useEffect(()=>{
    const m=matchMedia("(min-width:851px) and (prefers-reduced-motion:no-preference)");
    const reset=()=>{if(!m.matches){panels.current.forEach(p=>{if(p){gsap.killTweensOf(p);gsap.set(p,{clearProps:"flexGrow"});const photo=p.querySelector("img");if(photo){gsap.killTweensOf(photo);gsap.set(photo,{clearProps:"transform"});}}});active.current=null;}};
    m.addEventListener("change",reset);return()=>m.removeEventListener("change",reset);
  },[]);
  return <div ref={rootRef} className="service-gallery mt-8 flex gap-[clamp(12px,2vw,28px)] max-[850px]:flex-col">
    {SERVICES.map((s,i)=><Link key={s.id} href={galleryHref} ref={el=>{panels.current[i]=el;}} data-service-reveal
      aria-label={"Explore "+s.label+" imagery in the gallery"}
      onPointerEnter={e=>{if(e.pointerType==="mouse")expand(i)}} onPointerLeave={()=>expand(null)}
      onFocus={()=>expand(i)} onBlur={()=>expand(null)}
      className="group min-w-0 flex-1 border-b border-[#cfc5b7] pb-4">
      <figure><div className="relative h-[clamp(240px,25vw,375px)] overflow-hidden bg-[#d7c7b7] max-[850px]:h-auto max-[850px]:aspect-[16/10]">
        <Image src={ASSETS+"/"+(s.id==="bridal"?"0ca45d1d9661.jpg":s.id==="editorial"?"3f9c0b81ea42.jpg":s.image)} alt={s.id==="bridal"?"Illustrative bridal portrait with a bouquet":s.id==="editorial"?"Illustrative editorial makeup portrait":s.alt} fill sizes="(max-width:850px) 90vw, 36vw" className="object-cover" />
      </div><figcaption className="mt-3 flex min-h-11 items-center justify-between gap-3 text-[clamp(15px,1.6vw,20px)] group-hover:text-[#77383b]">{s.label}<Arrow /></figcaption></figure>
    </Link>)}
  </div>;
}

/* ----- Page ----- */
export default function Services({contactHref="/contact#enquiry",galleryHref="/gallery"}: ServicesProps) {
  const rootRef=useRef<HTMLDivElement>(null);
  const headerRef=useRef<HTMLElement>(null);
  useServicesMotion(rootRef,headerRef);

  // Reuse the existing shared navigation and restore its previous state on unmount.
  useEffect(()=>{
    const header=headerRef.current??rootRef.current?.querySelector("header");
    const links=Array.from(header?.querySelectorAll<HTMLAnchorElement>('a[href="/service"],a[href="/services"],a[href="/service/"],a[href="/services/"]')??[]);
    const previous=links.map(a=>a.getAttribute("aria-current"));
    links.forEach(a=>a.setAttribute("aria-current","page"));
    return()=>links.forEach((a,i)=>{if(previous[i]===null)a.removeAttribute("aria-current");else a.setAttribute("aria-current",previous[i]!);});
  },[]);
  function openContact(){window.location.assign(contactHref);}
  function jump(e:MouseEvent<HTMLAnchorElement>,id:ServiceId){
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    const row=rootRef.current?.querySelector<HTMLElement>("#"+id);if(!row)return;
    e.preventDefault();
    if(location.hash!=="#"+id)history.pushState(null,"","#"+id);
    row.focus({preventScroll:true});
    row.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
  }
  return (
    <div ref={rootRef} className="services-page min-h-screen overflow-x-clip bg-[#f7f3eb] text-[#18232c] text-base leading-[1.65] tracking-[-.012em] [font-family:var(--sans)]">
      <style>{residualStyles}</style>
      <a href="#main" className="fixed -top-[100px] left-4 z-[100] bg-[#f7f3eb] p-3 focus:top-4">Skip to content</a>
      <Header ref={headerRef} onEnquire={openContact}/>
      <main id="main" tabIndex={-1} className="service-main">
        {/* 01 — Cinematic hero */}
        <section aria-labelledby="services-title" className="service-hero service-dark inner-hero">
          <div className="service-hero-grid inner-hero-grid">
            <div className="min-w-0">
              <p data-service-hero className="mb-6 text-xs font-semibold uppercase tracking-[.13em] text-[#e0c795] hidden">Makeup services</p>
              <h1 id="services-title" className="m-0 text-[clamp(63px,8.4vw,135px)] leading-[.97] font-normal tracking-[-.058em] [font-family:var(--serif)] max-[380px]:text-[54px]">
                <span className="service-mask"><span>For the moment.</span></span>
                <span className="service-mask"><em className="font-normal text-[#e0c795]">For you.</em></span>
              </h1>
              <p data-service-hero className="inner-hero-lede">From wedding mornings to creative productions, explore makeup artistry shaped around your occasion.</p>
              <nav aria-label="Explore makeup services" className="mt-7 flex flex-wrap gap-x-6 gap-y-2">
                {SERVICES.map(s=><a key={s.id} data-service-hero href={"#"+s.id} onClick={e=>jump(e,s.id)} className="flex min-h-11 items-center gap-3 border-b border-[#a89673] py-2 text-sm text-[#e0c795] hover:text-white">{s.nav}<Arrow down/></a>)}
              </nav>
            </div>
            <figure className="m-0 min-w-0">
              <div className="inner-hero-frame">
                <div className="service-hero-parallax absolute -inset-[3%]">
                  <Image src={ASSETS+"/22740b41f68d.jpg"} alt="Illustrative statement makeup portrait with champagne fabric" fill priority sizes="(max-width:850px) 90vw, 44vw" className="service-hero-image object-cover object-[68%_center]"/>
                </div><span className="service-curtain" aria-hidden="true"/>
              </div>
              <figcaption data-service-hero className="mt-3 text-xs text-[#c8c2b9]">Illustrative beauty photography</figcaption>
            </figure>
          </div>
        </section>

        {/* 02 — Sticky navigation and service chapters */}
        <div className="service-chapters">
          <nav aria-label="Service chapters" className="service-nav sticky top-[var(--service-header-height)] z-30 border-b border-[#cfc5b7] bg-[#f7f3eb] px-[var(--service-gutter)]">
            <div className="mx-auto grid max-w-[1400px] grid-cols-3 gap-[clamp(8px,2.5vw,40px)]">
              {SERVICES.map((s,i)=><a data-chapter-link key={s.id} href={"#"+s.id} onClick={e=>jump(e,s.id)} aria-current={i===0?"true":undefined} className="relative flex min-h-[60px] items-center justify-center gap-2 px-1 py-4 text-center text-[clamp(12px,1.1vw,15px)] font-semibold leading-tight text-[#5e5a54] transition-colors">
                <span className="service-nav-dot h-1.5 w-1.5 shrink-0 rounded-full bg-[#77383b] opacity-0 transition-opacity" aria-hidden="true"/>
                <span>{s.id==="editorial"?"Editorial & commercial":s.nav}</span>
                <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2px] bg-[#ded5c9]"><span data-chapter-progress className="absolute inset-0 origin-left scale-x-0 bg-[#77383b]"/></span>
              </a>)}
            </div>
          </nav>
          {SERVICES.map(s=><Chapter key={s.id} service={s} contactHref={contactHref}/>)}
        </div>

        {/* 03 — Proposed enquiry journey */}
        <section aria-labelledby="service-process-title" className={pageSection+" bg-[#e7ddcf]"}>
          <div className="mx-auto max-w-[1400px]">
            <div data-service-reveal><MaskTitle id="service-process-title" first="From vision" second="to your look."/></div>
            <p data-service-reveal className="mt-5 max-w-[550px] text-[#565b59]">A guide to preparing your enquiry. The studio will confirm availability and arrangements directly.</p>
            <ol className="service-process relative m-0 mt-10 grid list-none grid-cols-4 gap-x-6 gap-y-8 p-0 max-[850px]:grid-cols-1">
              <li aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[#bfb1a2] max-[850px]:hidden"><span className="service-process-progress absolute inset-0 origin-left bg-[#77383b]"/></li>
              {PROCESS.map(stage=><li data-service-reveal key={stage.title} className="min-w-0 border-t border-[#bfb1a2] pt-5 max-[850px]:border-t-0 max-[850px]:border-l max-[850px]:pl-5 max-[850px]:pt-0">
                <h3 className="m-0 text-[clamp(26px,2.8vw,43px)] font-normal leading-[1.1] tracking-[-.035em] [font-family:var(--serif)]">{stage.title}</h3>
                <p className="mt-3 max-w-[260px] text-sm leading-[1.75] text-[#565b59]">{stage.text}</p>
              </li>)}
            </ol>
          </div>
        </section>

        {/* 04 — Photographic portfolio */}
        <section aria-labelledby="service-gallery-title" className={pageSection}>
          <div className="mx-auto max-w-[1400px]">
            <div data-service-reveal className="flex flex-wrap items-end justify-between gap-5">
              <h2 id="service-gallery-title" className={headingClass}>The <em className="font-normal text-[#77383b]">artistry.</em></h2>
              <Link href={galleryHref} className="flex min-h-11 items-center gap-3 border-b border-[#77383b] py-2 text-sm text-[#77383b]">Explore the gallery<Arrow/></Link>
            </div>
            <Portfolio galleryHref={galleryHref}/>
            <p className="mt-3 text-xs text-[#655f58]">Illustrative concept photography, not verified client work.</p>
          </div>
        </section>

        {/* 05 — FAQ */}
        <section aria-labelledby="service-faq-title" className={pageSection+" border-t border-[#cfc5b7]"}>
          <div className="mx-auto grid max-w-[1400px] grid-cols-[minmax(0,.75fr)_minmax(0,1.25fr)] gap-[clamp(30px,6vw,90px)] max-[850px]:grid-cols-1">
            <div data-service-reveal><MaskTitle id="service-faq-title" first="Good to" second="know."/></div>
            <div className="border-t border-[#cfc5b7]" data-service-reveal>{FAQ.map(([question,answer],i)=><FaqItem key={question} index={i} question={question} answer={answer}/>)}</div>
          </div>
        </section>

        {/* 06 — Closing booking CTA */}
        <section aria-labelledby="service-cta-title" className={pageSection+" service-dark bg-[#101c2a] text-[#f7f3eb]"}>
          <div className="service-cta-grid mx-auto grid max-w-[1400px] grid-cols-[minmax(0,1.1fr)_minmax(0,.9fr)] items-center gap-[clamp(30px,6vw,95px)]">
            <div data-service-reveal>
              <MaskTitle id="service-cta-title" first="Let’s create" second="your look." gold/>
              <p className="mt-5 max-w-[450px] text-[#e2dbd0]">Share your occasion, date and makeup requirements.</p>
              <div className="mt-7 flex flex-wrap items-center gap-5">
                <Link href={contactHref} className={actionClass}>Request availability<Arrow/></Link>
                <Link href={galleryHref} className="inline-flex min-h-11 items-center gap-2 border-b border-[#e0c795] py-2 text-sm text-[#e0c795]">Explore the gallery<Arrow/></Link>
              </div>
            </div>
            <figure data-service-reveal="mask" className="m-0 min-w-0">
              <div className="relative aspect-[5/4] overflow-hidden bg-[#49392f]"><Image src={ASSETS+"/3a5a4d7a8a44.jpg"} alt="Illustrative close-up of makeup pigments and textures" fill sizes="(max-width:850px) 90vw, 42vw" className="object-cover"/></div>
              <figcaption className="mt-3 text-xs text-[#c8c2b9]">Illustrative makeup textures</figcaption>
            </figure>
          </div>
        </section>
      </main>
      <Footer/>
    </div>
  );
}
