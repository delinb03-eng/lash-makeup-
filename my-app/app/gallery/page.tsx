"use client";
import Header from "../components/header";
import Footer from "../components/footer";
import Link from "next/link";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";
import { CustomEase } from "gsap/dist/CustomEase";
import {
  useEffect,
  useRef,
  useState,
  useCallback,
  type RefObject,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";

// Register only in the browser; the page remains readable during SSR.
if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger, CustomEase);
}

/* ------------------------------------------------------------------ */
/*  Types & typed gallery data                                         */
/* ------------------------------------------------------------------ */
type Category = "bridal" | "editorial" | "commercial" | "film";
type FilterCategory = Category | "all";
type Aspect = "portrait" | "square" | "landscape" | "wide" | "tall";
type ColSpan = 4 | 5 | 6 | 7 | 8 | 12;

interface GalleryItem {
  id: string;
  src: string;
  alt: string;
  category: Category;
  title?: string;
  description?: string;
  aspect: Aspect;
  colSpan: ColSpan;
  objectPosition?: string;
  illustrative: true;
}

interface LightboxState {
  open: boolean;
  index: number;
  direction: 1 | -1 | 0;
}

/* Available local image assets — do not invent paths. */
const IMG = {
  portrait: "/assets/about-v24/3a5a4d7a8a44.jpg",
  editorial: "/assets/about-v24/3f9c0b81ea42.jpg",
  texture: "/assets/about-v24/3b94f4ec0cae.jpg",
  bridal: "/assets/about-v24/6c831e7e3db2.jpg",
  film: "/assets/about-v24/2874b621c758.jpg",
} as const;

const CATEGORIES: { value: FilterCategory; label: string }[] = [
  { value: "all", label: "All work" },
  { value: "bridal", label: "Bridal" },
  { value: "editorial", label: "Editorial" },
  { value: "commercial", label: "Commercial" },
  { value: "film", label: "Film and television" },
];

const MASONRY_ITEMS: GalleryItem[] = [
  {
    id: "m-bridal-01",
    src: IMG.bridal,
    alt: "Illustrative bridal makeup concept portrait",
    category: "bridal",
    title: "Bridal · Soft Glow",
    description: "Illustrative bridal concept",
    aspect: "portrait",
    colSpan: 6,
    objectPosition: "center 30%",
    illustrative: true,
  },
  {
    id: "m-editorial-01",
    src: IMG.editorial,
    alt: "Illustrative editorial beauty concept with studio lighting",
    category: "editorial",
    title: "Editorial · Studio Light",
    description: "Illustrative editorial concept",
    aspect: "portrait",
    colSpan: 6,
    objectPosition: "center 40%",
    illustrative: true,
  },
  {
    id: "m-film-01",
    src: IMG.film,
    alt: "Illustrative film and television makeup concept",
    category: "film",
    title: "On Set",
    description: "Illustrative production concept",
    aspect: "landscape",
    colSpan: 7,
    objectPosition: "center 45%",
    illustrative: true,
  },
  {
    id: "m-commercial-01",
    src: IMG.texture,
    alt: "Illustrative commercial beauty texture concept",
    category: "commercial",
    title: "Commercial · Texture",
    description: "Illustrative commercial concept",
    aspect: "portrait",
    colSpan: 5,
    objectPosition: "center 55%",
    illustrative: true,
  },
  {
    id: "m-bridal-02",
    src: IMG.portrait,
    alt: "Illustrative bridal morning makeup concept",
    category: "bridal",
    title: "Bridal · Morning",
    aspect: "portrait",
    colSpan: 4,
    objectPosition: "center 25%",
    illustrative: true,
  },
  {
    id: "m-editorial-02",
    src: IMG.editorial,
    alt: "Illustrative editorial color concept",
    category: "editorial",
    title: "Editorial · Color",
    aspect: "portrait",
    colSpan: 4,
    objectPosition: "center 60%",
    illustrative: true,
  },
  {
    id: "m-film-02",
    src: IMG.film,
    alt: "Illustrative film character makeup concept",
    category: "film",
    title: "Film · Character",
    aspect: "portrait",
    colSpan: 4,
    objectPosition: "center 20%",
    illustrative: true,
  },
  {
    id: "m-editorial-03",
    src: IMG.editorial,
    alt: "Illustrative wide editorial beauty concept",
    category: "editorial",
    title: "Editorial · Wide",
    description: "A wide editorial moment",
    aspect: "landscape",
    colSpan: 12,
    objectPosition: "center 50%",
    illustrative: true,
  },
  {
    id: "m-commercial-02",
    src: IMG.texture,
    alt: "Illustrative commercial detail concept",
    category: "commercial",
    title: "Commercial · Detail",
    aspect: "portrait",
    colSpan: 5,
    objectPosition: "center 35%",
    illustrative: true,
  },
  {
    id: "m-bridal-03",
    src: IMG.bridal,
    alt: "Illustrative bridal celebration makeup concept",
    category: "bridal",
    title: "Bridal · Celebration",
    aspect: "landscape",
    colSpan: 7,
    objectPosition: "center 45%",
    illustrative: true,
  },
  {
    id: "m-film-03",
    src: IMG.film,
    alt: "Illustrative television scene makeup concept",
    category: "film",
    title: "Television · Scene",
    aspect: "portrait",
    colSpan: 6,
    objectPosition: "center 50%",
    illustrative: true,
  },
  {
    id: "m-bridal-04",
    src: IMG.portrait,
    alt: "Illustrative bridal portrait concept",
    category: "bridal",
    title: "Bridal · Portrait",
    aspect: "portrait",
    colSpan: 6,
    objectPosition: "center 30%",
    illustrative: true,
  },
];

const FEATURED_ITEMS: GalleryItem[] = [
  {
    id: "f-main",
    src: IMG.editorial,
    alt: "Illustrative featured editorial beauty photograph",
    category: "editorial",
    title: "Selected Work",
    description: "Illustrative concept photography",
    aspect: "portrait",
    colSpan: 7,
    objectPosition: "center 40%",
    illustrative: true,
  },
  {
    id: "f-side-1",
    src: IMG.bridal,
    alt: "Illustrative bridal concept photograph",
    category: "bridal",
    title: "Bridal",
    description: "Illustrative bridal concept",
    aspect: "landscape",
    colSpan: 5,
    objectPosition: "center 35%",
    illustrative: true,
  },
  {
    id: "f-side-2",
    src: IMG.film,
    alt: "Illustrative film and television concept photograph",
    category: "film",
    title: "On Set",
    description: "Illustrative production concept",
    aspect: "landscape",
    colSpan: 5,
    objectPosition: "center 50%",
    illustrative: true,
  },
];

const SHOWCASE_ITEMS: GalleryItem[] = [
  {
    id: "s-1",
    src: IMG.bridal,
    alt: "Illustrative bridal makeup concept",
    category: "bridal",
    title: "Bridal",
    aspect: "portrait",
    colSpan: 4,
    objectPosition: "center 30%",
    illustrative: true,
  },
  {
    id: "s-2",
    src: IMG.editorial,
    alt: "Illustrative editorial beauty concept",
    category: "editorial",
    title: "Editorial",
    aspect: "portrait",
    colSpan: 4,
    objectPosition: "center 45%",
    illustrative: true,
  },
  {
    id: "s-3",
    src: IMG.film,
    alt: "Illustrative film makeup concept",
    category: "film",
    title: "Film",
    aspect: "portrait",
    colSpan: 4,
    objectPosition: "center 40%",
    illustrative: true,
  },
  {
    id: "s-4",
    src: IMG.texture,
    alt: "Illustrative commercial beauty texture concept",
    category: "commercial",
    title: "Commercial",
    aspect: "portrait",
    colSpan: 4,
    objectPosition: "center 55%",
    illustrative: true,
  },
  {
    id: "s-5",
    src: IMG.portrait,
    alt: "Illustrative bridal portrait concept",
    category: "bridal",
    title: "Bridal",
    aspect: "portrait",
    colSpan: 4,
    objectPosition: "center 25%",
    illustrative: true,
  },
];

const PANELS: {
  id: string;
  href: string;
  title: string;
  description: string;
  src: string;
}[] = [
  {
    id: "p-bridal",
    href: "/service#bridal",
    title: "Bridal",
    description:
      "Illustrative bridal concepts for wedding mornings and portraits.",
    src: IMG.bridal,
  },
  {
    id: "p-editorial",
    href: "/service#editorial",
    title: "Editorial & Commercial",
    description:
      "Illustrative editorial and commercial beauty concepts.",
    src: IMG.editorial,
  },
  {
    id: "p-film",
    href: "/service#film",
    title: "Film & Television",
    description:
      "Illustrative film and television makeup concepts.",
    src: IMG.film,
  },
];

/* ------------------------------------------------------------------ */
/*  Residual CSS — only what Tailwind can't inline                     */
/* ------------------------------------------------------------------ */
const residualStyles = `
@font-face{font-family:StudioSerif;src:url('/assets/about-v24/7b99138ffa3b.ttf') format('truetype');font-style:normal;font-weight:400;font-display:swap}
@font-face{font-family:StudioSerif;src:url('/assets/about-v24/64af109bd585.ttf') format('truetype');font-style:italic;font-weight:400;font-display:swap}
@font-face{font-family:StudioSans;src:url('/assets/about-v24/b5e3105945aa.ttf') format('truetype');font-style:normal;font-weight:400;font-display:swap}
@font-face{font-family:StudioSans;src:url('/assets/about-v24/42f1d9457585.ttf') format('truetype');font-style:normal;font-weight:600 800;font-display:swap}

.gallery-page{--serif:StudioSerif,Georgia,serif;--sans:StudioSans,Arial,sans-serif;--artist-header-height:120px;--artist-header-space:120px}
.gallery-page a{color:inherit;text-decoration:none}
.gallery-page button{cursor:pointer}
.gallery-page .header{position:absolute;inset:0 0 auto;z-index:5;color:#f5f0e6;display:flex;align-items:center;justify-content:space-between;margin:0 5.5%;padding:28px 0;border-bottom:1px solid #fff3;gap:40px}
.gallery-page .brand{display:flex;align-items:center;gap:12px;white-space:nowrap;letter-spacing:.16em;font-size:12px;line-height:1.45}
.gallery-page .header .brand-with-svg{display:inline-flex;align-items:center;flex:0 0 auto;line-height:1;max-width:180px;min-width:90px;overflow:visible}
.gallery-page .header .lash-brand-svg{display:block;width:clamp(110px,12vw,170px);height:auto;max-height:100px;overflow:visible;filter:drop-shadow(0 2px 4px rgba(0,0,0,.18))}
.gallery-page .brand .mark{font:italic 47px/1 var(--serif);letter-spacing:-.16em;color:#e0c795;padding-right:7px}
.gallery-page .brand small{display:block;letter-spacing:.36em;text-align:center;font-size:10px}
.gallery-page .header nav{display:flex;gap:34px;font-size:14px}
.gallery-page .header nav a{padding:10px 0;position:relative}
.gallery-page .header nav a::after{content:"";height:1px;background:currentColor;position:absolute;left:0;bottom:3px;right:100%;transition:right .35s}
.gallery-page .header nav a:hover::after{right:0}
.gallery-page .header-cta{color:#fff;background:none;border:1px solid #e0c6909c;border-radius:100px;padding:12px 24px;display:flex;align-items:center;gap:18px}
.gallery-page .menu-toggle{display:none;width:44px;height:44px;border:0;background:none;padding:11px}
.gallery-page .menu-toggle span{display:block;height:1px;background:#fff;margin:7px 0}
.gallery-page .footer{background:#101c2a;color:#e9e4d9;padding:45px 6% 24px;border-top:1px solid #ffffff30;display:grid;grid-template-columns:1fr 1fr;gap:30px}
.gallery-page .footer .brand{display:inline-flex}
.gallery-page .footer p{color:#c2beb6;font-size:13px;margin-top:13px}
.gallery-page .footer>p{grid-column:1/-1;border-top:1px solid #ffffff30;padding-top:18px}
.gallery-page .footer-links{display:flex;align-items:flex-start;justify-content:flex-end;flex-wrap:wrap;gap:24px;font-size:14px}
.gallery-page .footer a:hover{color:#e0c795}
html:has(.gallery-page){scrollbar-gutter:stable}
body:has(.gallery-page .gallery-lightbox[open]){overflow:hidden}
.gallery-page :is(.gallery-page-main) :is(button,a,input,select,textarea):focus-visible{outline:2px solid #77383b;outline-offset:4px}
.gallery-page .gallery-hero :is(a,button):focus-visible{outline-color:#e0c795}
.gallery-page #main{scroll-margin-top:var(--artist-header-height)}
.gallery-page #main:focus{outline:none}

/* Physical curtain layers allow GSAP to animate them directly. */
.gallery-page .artist-curtain{position:absolute;inset:0;pointer-events:none;background:#b69b83;transform:scaleX(0);transform-origin:right;z-index:2}
/* FIX: --hero-zoom now actually affects the hero photo. */
.gallery-page .gallery-hero-photo{scale:var(--hero-zoom,1)}

/* Focus must always be visible, even before a scroll animation fires. */
.gallery-page [data-gallery-reveal]:focus-visible,
.gallery-page [data-gallery-hero]:focus-visible{opacity:1!important;transform:none!important}

/* Text link underline */
.gallery-page .text-link{position:relative}
.gallery-page .text-link::after{content:"";height:1px;background:currentColor;position:absolute;left:0;bottom:-1px;right:100%;transition:right .35s}
.gallery-page .text-link:hover::after,.gallery-page .text-link:focus-visible::after{right:0}

/* Category underline */
.gallery-page .gallery-underline{pointer-events:none;transform:translateX(0);width:0}

/* Panel flex-grow — GSAP owns the value, CSS keeps base sizing. */
.gallery-page .gallery-panel{flex:1 1 0;min-width:0}

/* Lightbox dialog reset */
.gallery-page .gallery-lightbox{border:0;padding:0;margin:0;max-width:100vw;max-height:100dvh;width:100vw;height:100dvh;background:transparent}
.gallery-page .gallery-lightbox::backdrop{background:transparent}

/* Loading spinner */
.gallery-page .gallery-spinner{width:18px;height:18px;border:2px solid rgba(255,255,255,0.4);border-top-color:#fff;border-radius:50%;animation:gallerySpin 0.7s linear infinite}
@keyframes gallerySpin{to{transform:rotate(360deg)}}

/* Layout guards for long headings and small screens */
.gallery-page :is(.gallery-hero,.gallery-featured,.gallery-masonry-section,.gallery-showcase,.gallery-panels,.gallery-cta) h1,
.gallery-page :is(.gallery-hero,.gallery-featured,.gallery-masonry-section,.gallery-showcase,.gallery-panels,.gallery-cta) h2{overflow-wrap:break-word}

/* Responsive */
@media(max-width:1050px){
 .gallery-page .gallery-hero-inner{gap:clamp(28px,4vw,50px)}
 .gallery-page .gallery-hero h1{font-size:clamp(70px,9.5vw,112px)}
 .gallery-page .gallery-section h2{font-size:clamp(55px,6.7vw,85px)}
}
@media(max-width:850px){
 .gallery-page .gallery-hero{padding-top:calc(var(--artist-header-space,76px) + 32px);padding-bottom:66px}
 .gallery-page .gallery-hero-inner{grid-template-columns:minmax(0,1fr);gap:33px}
 .gallery-page .gallery-hero h1{font-size:clamp(58px,14vw,108px)}
 .gallery-page .gallery-section h2{font-size:clamp(49px,11.5vw,78px);line-height:1.07;margin-bottom:24px}
}
@media(max-width:700px){
 .gallery-page .header{min-height:76px;padding:9px 5%;gap:12px}
 .gallery-page .header .brand-with-svg{max-width:115px;min-width:0}
 .gallery-page .header .lash-brand-svg{width:110px;max-height:78px}
 .gallery-page .header nav{display:none}
 .gallery-page .header-cta{padding:9px 14px;font-size:12px}
 .gallery-page .menu-toggle{display:block}
 .gallery-page .header nav.open{position:absolute;display:flex;top:76px;left:0;right:0;margin:0;padding:16px 5%;background:#101c2a;flex-direction:column;gap:4px}
 .gallery-page .footer{grid-template-columns:1fr;gap:20px;font-size:14px;padding-block:35px 24px}
 .gallery-page .footer-links{justify-content:flex-start;gap:18px}
}
@media(max-width:380px){
 .gallery-page .gallery-hero h1{font-size:clamp(48px,15vw,61px)}
 .gallery-page .gallery-section h2{font-size:clamp(38px,11vw,56px)}
 .gallery-page .gallery-hero{padding-top:calc(var(--artist-header-space,76px) + 24px)}
}
@media(prefers-reduced-motion:reduce){
 .gallery-page .gallery-page-main *,
 .gallery-page .gallery-page-main *::after,
 .gallery-page .gallery-page-main *::before{animation:none!important;transition:none!important;scroll-behavior:auto!important}
 .gallery-page .gallery-page-main [data-gallery-reveal],
 .gallery-page .gallery-page-main [data-gallery-hero]{opacity:1!important;transform:none!important}
 .gallery-page .artist-curtain{transform:scaleX(0)!important}
 .gallery-page .gallery-title-line>*{transform:none!important;opacity:1!important}
 .gallery-page .gallery-hero-photo{scale:1!important}
}
`;

/* ------------------------------------------------------------------ */
/*  Motion hook — scroll & one-time animations                         */
/* ------------------------------------------------------------------ */
function useGalleryMotion(
  rootRef: RefObject<HTMLDivElement | null>,
  headerRef: RefObject<HTMLElement | null>,
) {
  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;
      const main = root.querySelector<HTMLElement>(".gallery-page-main");
      if (!main) return;
      const header = headerRef.current ?? root.querySelector<HTMLElement>("header");

      const titleEase = CustomEase.create("lashGalleryTitle", ".16,1,.3,1");
      const maskEase = CustomEase.create("lashGalleryMask", ".76,0,.24,1");
      const photoEase = CustomEase.create("lashGalleryPhoto", ".2,.75,.2,1");
      const cssEase = CustomEase.create("lashGalleryCssEase", ".25,.1,.25,1");

      const find = (selector: string) => main.querySelector<HTMLElement>(selector);
      const getHeaderHeight = () => header?.getBoundingClientRect().height || 120;
      const headerPosition = () => {
        for (let el = header; el && el !== root; el = el.parentElement) {
          const position = getComputedStyle(el).position;
          if (position === "fixed" || position === "sticky") return position;
        }
        return header ? "static" : "fixed";
      };
      let lastMetrics = "";
      let disposed = false;
      let refreshFrame = 0;

      function refresh() {
        if (disposed || refreshFrame) return;
        refreshFrame = requestAnimationFrame(() => {
          refreshFrame = 0;
          if (!disposed) ScrollTrigger.refresh();
        });
      }
      function measureHeader() {
        const height = Math.ceil(getHeaderHeight());
        const position = headerPosition();
        const offset = position === "static" ? 0 : height;
        const space = position === "fixed" ? height : 0;
        const metrics = offset + ":" + space;
        if (metrics !== lastMetrics) {
          lastMetrics = metrics;
          rootRef.current?.style.setProperty("--artist-header-height", offset + "px");
          rootRef.current?.style.setProperty("--artist-header-space", space + "px");
          refresh();
        }
      }
      measureHeader();
      const resizeObserver =
        typeof ResizeObserver !== "undefined" ? new ResizeObserver(measureHeader) : undefined;
      if (header) resizeObserver?.observe(header);
      window.addEventListener("resize", measureHeader, { passive: true });
      document.fonts?.ready.then(() => {
        if (!disposed) refresh();
      });

      let heroPlayed = false;
      const motion = gsap.matchMedia();

      /* ---------- HERO + SCROLL REVEALS ---------- */
      motion.add("(min-width: 851px) and (prefers-reduced-motion: no-preference)", () => {
        const cleanup = new AbortController();
        const { signal } = cleanup;
        const atTop = !heroPlayed && window.scrollY < 80 && !window.location.hash;

        // FIX: `immediateRender: true` (the default) is required here.
        // With `immediateRender: false`, delayed tweens (lede, CTA, scroll
        // indicator) don't get their "from" states applied until their
        // position in the timeline, so the SSR-rendered elements stay
        // visible for 320–600 ms and then suddenly jump to hidden before
        // fading back in — a visible flicker. Removing the default means
        // every element is snapped to its hidden "from" state the moment
        // the timeline is built, and `intro.play(0)` immediately below
        // starts the sequence cleanly.
        const intro = gsap.timeline({ paused: true });

        if (atTop) {
          heroPlayed = true;

          const kicker = find('[data-gallery-hero="kicker"]');
          if (kicker)
            intro.fromTo(
              kicker,
              { opacity: 0, y: 14 },
              { opacity: 1, y: 0, duration: 0.45, ease: cssEase },
              0
            );

          const titleEls = main.querySelectorAll<HTMLElement>(
            ".gallery-hero .gallery-title-line > *"
          );
          titleEls.forEach((el, i) => {
            intro.fromTo(
              el,
              { yPercent: 108, opacity: 0 },
              { yPercent: 0, opacity: 1, duration: 0.75, ease: titleEase },
              i === 0 ? 0.05 : 0.2
            );
          });

          // Curtains: main image first, then the two support crops staggered.
          const curtains = main.querySelectorAll<HTMLElement>(
            ".gallery-hero .artist-curtain"
          );
          curtains.forEach((c, i) => {
            intro.fromTo(
              c,
              { scaleX: 0.4 },
              { scaleX: 0, duration: 0.7, ease: maskEase },
              i === 0 ? 0 : 0.15 + i * 0.1
            );
          });

          const heroPhoto = find(".gallery-hero-photo");
          if (heroPhoto)
            intro.fromTo(
              heroPhoto,
              { "--hero-zoom": 1.05 },
              { "--hero-zoom": 1, duration: 1.2, ease: photoEase },
              0
            );

          const lede = find('[data-gallery-hero="lede"]');
          if (lede)
            intro.fromTo(
              lede,
              { opacity: 0, y: 16 },
              { opacity: 1, y: 0, duration: 0.45, ease: cssEase },
              0.38
            );

          const cta = find('[data-gallery-hero="cta"]');
          if (cta)
            intro.fromTo(
              cta,
              { opacity: 0, y: 14 },
              { opacity: 1, y: 0, duration: 0.45, ease: cssEase },
              0.48
            );

          intro.play(0);
        }

        find(".gallery-hero")?.addEventListener(
          "focusin",
          () => {
            if (intro.duration()) intro.progress(1).pause();
          },
          { signal }
        );

        // Scroll reveals (masonry, featured, panels, CTA).
        const revealed = main.querySelectorAll<HTMLElement>("[data-gallery-reveal]");
        revealed.forEach((item) => {
          const tl = gsap.timeline({ paused: true, defaults: { immediateRender: false } });
          tl.fromTo(item, { y: 10 }, { y: 0, duration: 0.45, ease: titleEase }, 0);

          const lines = item.querySelectorAll<HTMLElement>(".gallery-title-line > *");
          lines.forEach((el, i) => {
            tl.fromTo(
              el,
              { yPercent: 24, opacity: 0.75 },
              { yPercent: 0, opacity: 1, duration: 0.52, ease: titleEase },
              i * 0.05
            );
          });

          const mask = item.querySelector<HTMLElement>(".gallery-mask");
          const curtain = mask?.querySelector<HTMLElement>(".artist-curtain");
          if (mask)
            tl.fromTo(
              mask,
              { clipPath: "inset(0% 18% 0% 0%)" },
              { clipPath: "inset(0% 0% 0% 0%)", duration: 0.65, ease: maskEase },
              0
            );
          if (curtain)
            tl.fromTo(curtain, { scaleX: 0.25 }, { scaleX: 0, duration: 0.55, ease: maskEase }, 0);

          ScrollTrigger.create({
            trigger: item,
            start: "top 97%",
            once: true,
            onEnter: () => {
              if (tl.progress() === 1) return;
              const rect = item.getBoundingClientRect();
              if (rect.top < window.innerHeight * 0.55 || rect.bottom <= 0)
                tl.progress(1).pause();
              else tl.play(0);
            },
          });
          item.addEventListener(
            "focusin",
            () => {
              tl.progress(1).pause();
            },
            { signal }
          );
        });

        // Divider drawing.
        const dividers = main.querySelectorAll<HTMLElement>("[data-gallery-divider]");
        dividers.forEach((divider) => {
          gsap.fromTo(divider, { scaleX: 0 }, {
            scaleX: 1,
            ease: "none",
            scrollTrigger: { trigger: divider, start: "top 90%", once: true },
          });
        });

        refresh();
        return () => cleanup.abort();
      });

      /* ---------- HORIZONTAL SHOWCASE (desktop pin) ---------- */
      motion.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const section = find(".gallery-showcase");
        const track = find(".gallery-showcase-track");
        const progress = find(".gallery-showcase-progress-fill");
        if (!section || !track) return;

        const getDistance = () =>
          Math.max(0, track.scrollWidth - window.innerWidth);

        const distance = getDistance();
        if (distance < 10) return;

        const tween = gsap.to(track, {
          x: () => -getDistance(),
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: () => "+=" + getDistance(),
            pin: true,
            scrub: 1,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (progress) {
                progress.style.transform = `scaleX(${self.progress})`;
              }
            },
          },
        });

        refresh();
        return () => {
          tween.scrollTrigger?.kill();
          tween.kill();
          gsap.set(track, { clearProps: "transform" });
        };
      });

      /* ---------- PARALLAX (desktop fine-pointer) ---------- */
      motion.add(
        "(min-width: 901px) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
        () => {
          const hero = find(".gallery-hero");
          const heroPhoto = find(".gallery-hero-photo");
          if (hero && heroPhoto) {
            gsap.fromTo(
              heroPhoto,
              { "--portrait-shift": "-12px" },
              {
                "--portrait-shift": "12px",
                ease: "none",
                scrollTrigger: {
                  trigger: hero,
                  start: () => "top " + (getHeaderHeight() + 12 / 0.045) + "px",
                  end: () => "top " + (getHeaderHeight() - 12 / 0.045) + "px",
                  scrub: true,
                  invalidateOnRefresh: true,
                },
              }
            );
          }
        }
      );

      return () => {
        disposed = true;
        if (refreshFrame) cancelAnimationFrame(refreshFrame);
        resizeObserver?.disconnect();
        window.removeEventListener("resize", measureHeader);
        motion.revert();
        root.style.removeProperty("--artist-header-height");
        root.style.removeProperty("--artist-header-space");
      };
    },
    { scope: rootRef }
  );
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */
export default function Gallery() {
  const rootRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const underlineRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const lightboxRef = useRef<HTMLDialogElement>(null);
  const lightboxBackdropRef = useRef<HTMLDivElement>(null);
  const lightboxImageRef = useRef<HTMLDivElement>(null);
  const lightboxCaptionRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [activeFilter, setActiveFilter] = useState<FilterCategory>("all");
  const [displayedFilter, setDisplayedFilter] = useState<FilterCategory>("all");
  const [transitioning, setTransitioning] = useState(false);
  const transitioningRef = useRef(false);
  const firstFilterRef = useRef(true);

  const [lightbox, setLightbox] = useState<LightboxState>({
    open: false,
    index: 0,
    direction: 0,
  });
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  /* ---------- category counts ---------- */
  const countCategory = useCallback((cat: FilterCategory) => {
    if (cat === "all") return MASONRY_ITEMS.length;
    return MASONRY_ITEMS.filter((i) => i.category === cat).length;
  }, []);

  /* ---------- filter change ---------- */
  const handleFilterChange = useCallback((next: FilterCategory) => {
    setActiveFilter(next);
    if (next === displayedFilter) return;

    const items = rootRef.current?.querySelectorAll<HTMLElement>(
      "[data-masonry-item]:not([hidden])"
    );
    if (!items || !items.length) {
      setDisplayedFilter(next);
      return;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setDisplayedFilter(next);
      return;
    }
    if (transitioningRef.current) {
      gsap.killTweensOf(items);
    }
    transitioningRef.current = true;
    setTransitioning(true);
    gsap.to(items, {
      opacity: 0,
      y: 12,
      duration: 0.22,
      stagger: 0.015,
      ease: "power2.in",
      onComplete: () => {
        transitioningRef.current = false;
        setTransitioning(false);
        setDisplayedFilter(next);
      },
    });
  }, [displayedFilter]);

  /* ---------- animate underline to active category ---------- */
  useEffect(() => {
    const btn = buttonRefs.current[activeFilter];
    const underline = underlineRef.current;
    if (!btn || !underline || !btn.parentElement) return;
    const rect = btn.getBoundingClientRect();
    const parentRect = btn.parentElement.getBoundingClientRect();
    const x = rect.left - parentRect.left;
    const width = rect.width;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      underline.style.transform = `translateX(${x}px)`;
      underline.style.width = `${width}px`;
      return;
    }
    gsap.to(underline, {
      x,
      width,
      duration: 0.4,
      ease: "power2.out",
    });
  }, [activeFilter]);

  /* ---------- on displayedFilter change: fade in new items ---------- */
  useEffect(() => {
    if (firstFilterRef.current) {
      firstFilterRef.current = false;
      return;
    }
    const items = rootRef.current?.querySelectorAll<HTMLElement>(
      "[data-masonry-item]:not([hidden])"
    );
    if (!items || !items.length) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      requestAnimationFrame(() => ScrollTrigger.refresh());
      return;
    }
    gsap.fromTo(
      items,
      { opacity: 0, y: 20 },
      {
        opacity: 1,
        y: 0,
        duration: 0.5,
        stagger: 0.05,
        ease: "power3.out",
        clearProps: "opacity,transform",
      }
    );
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, [displayedFilter]);

  /* ---------- lightbox items filtered by current view ---------- */
  const lightboxItems = MASONRY_ITEMS.filter(
    (i) => displayedFilter === "all" || i.category === displayedFilter
  );
  const currentLightboxItem = lightbox.open ? lightboxItems[lightbox.index] : null;

  /* ---------- lightbox: open / close / navigate ---------- */
  const openLightbox = useCallback((index: number, trigger: HTMLElement) => {
    lastTriggerRef.current = trigger;
    setLightbox({ open: true, index, direction: 0 });
  }, []);

  const closeLightbox = useCallback(() => {
    const dialog = lightboxRef.current;
    if (!dialog) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      dialog.close();
      return;
    }
    gsap.to([lightboxBackdropRef.current, lightboxImageRef.current], {
      opacity: 0,
      duration: 0.25,
      ease: "power2.in",
      onComplete: () => dialog.close(),
    });
  }, []);

  const navigateLightbox = useCallback(
    (dir: 1 | -1) => {
      setLightbox((prev) => {
        if (!lightboxItems.length) return prev;
        const next = (prev.index + dir + lightboxItems.length) % lightboxItems.length;
        return { ...prev, index: next, direction: dir };
      });
    },
    [lightboxItems.length]
  );

  /* ---------- lightbox open: showModal + animate in ---------- */
  useEffect(() => {
    const dialog = lightboxRef.current;
    if (!dialog) return;
    if (lightbox.open) {
      if (!dialog.open) {
        try {
          dialog.showModal();
        } catch {
          dialog.setAttribute("open", "");
        }
      }
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!reduced) {
        gsap.fromTo(
          lightboxBackdropRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.3, ease: "power2.out" }
        );
        gsap.fromTo(
          lightboxImageRef.current,
          { opacity: 0, scale: 0.96 },
          { opacity: 1, scale: 1, duration: 0.35, ease: "power3.out" }
        );
        if (lightboxCaptionRef.current) {
          gsap.fromTo(
            lightboxCaptionRef.current,
            { opacity: 0, y: 8 },
            { opacity: 1, y: 0, duration: 0.3, delay: 0.1, ease: "power2.out" }
          );
        }
      }
    }
  }, [lightbox.open]);

  /* ---------- lightbox index change: direction-aware transition ---------- */
  useEffect(() => {
    if (!lightbox.open || lightbox.direction === 0) return;
    const img = lightboxImageRef.current;
    const cap = lightboxCaptionRef.current;
    if (!img) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    gsap.fromTo(
      img,
      { opacity: 0, x: 24 * lightbox.direction },
      { opacity: 1, x: 0, duration: 0.35, ease: "power3.out" }
    );
    if (cap) {
      gsap.fromTo(
        cap,
        { opacity: 0, y: 8 },
        { opacity: 1, y: 0, duration: 0.3, delay: 0.06, ease: "power2.out" }
      );
    }
  }, [lightbox.index, lightbox.direction, lightbox.open]);

  /* ---------- lightbox close: restore focus ---------- */
  useEffect(() => {
    if (lightbox.open) return;
    const dialog = lightboxRef.current;
    if (dialog?.open) return;
    if (lastTriggerRef.current) {
      try {
        lastTriggerRef.current.focus({ preventScroll: true });
      } catch {
        // ignore
      }
      lastTriggerRef.current = null;
    }
  }, [lightbox.open]);

  /* ---------- lightbox keyboard: arrows + escape ---------- */
  useEffect(() => {
    const dialog = lightboxRef.current;
    if (!dialog) return;
    function handleKey(e: KeyboardEvent) {
      if (!lightbox.open) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        navigateLightbox(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        navigateLightbox(-1);
      } else if (e.key === "Escape") {
        e.preventDefault();
        closeLightbox();
      }
    }
    dialog.addEventListener("keydown", handleKey);
    return () => dialog.removeEventListener("keydown", handleKey);
  }, [lightbox.open, navigateLightbox, closeLightbox]);

  /* ---------- lightbox cancel (Escape via dialog) ---------- */
  useEffect(() => {
    const dialog = lightboxRef.current;
    if (!dialog) return;
    function handleCancel(e: Event) {
      e.preventDefault();
      closeLightbox();
    }
    function handleClose() {
      setLightbox((prev) => ({ ...prev, open: false, direction: 0 }));
    }
    dialog.addEventListener("cancel", handleCancel);
    dialog.addEventListener("close", handleClose);
    return () => {
      dialog.removeEventListener("cancel", handleCancel);
      dialog.removeEventListener("close", handleClose);
    };
  }, [closeLightbox]);

  /* ---------- panel hover (desktop only) ---------- */
  useEffect(() => {
    const panels = panelRefs.current.filter(Boolean) as HTMLDivElement[];
    if (!panels.length) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const desktop = window.matchMedia("(min-width: 1024px)");
    if (reduced) return;

    function activate(index: number) {
      if (!desktop.matches) return;
      gsap.to(panels, {
        flexGrow: (i: number) => (i === index ? 2.6 : 0.7),
        duration: 0.55,
        ease: "power2.out",
        overwrite: "auto",
      });
    }
    function reset() {
      if (!desktop.matches) return;
      gsap.to(panels, {
        flexGrow: 1,
        duration: 0.45,
        ease: "power2.out",
        overwrite: "auto",
      });
    }

    const cleanups: (() => void)[] = [];
    panels.forEach((panel, i) => {
      const onEnter = () => activate(i);
      const onLeave = () => reset();
      const onFocus = () => activate(i);
      const onBlur = () => reset();
      panel.addEventListener("pointerenter", onEnter);
      panel.addEventListener("pointerleave", onLeave);
      panel.addEventListener("focusin", onFocus);
      panel.addEventListener("focusout", onBlur);
      cleanups.push(() => {
        panel.removeEventListener("pointerenter", onEnter);
        panel.removeEventListener("pointerleave", onLeave);
        panel.removeEventListener("focusin", onFocus);
        panel.removeEventListener("focusout", onBlur);
      });
    });
    return () => {
      cleanups.forEach((fn) => fn());
      gsap.killTweensOf(panels);
      gsap.set(panels, { clearProps: "flexGrow" });
    };
  }, []);

  /* ---------- scroll to masonry (hero CTA) ---------- */
  const scrollToMasonry = useCallback(() => {
    const el = rootRef.current?.querySelector<HTMLElement>(".gallery-masonry-section");
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  }, []);

  /* ---------- motion hook ---------- */
  useGalleryMotion(rootRef, headerRef);

  /* ---------- helpers for rendering ---------- */
  function colSpanClass(colSpan: ColSpan): string {
    const map: Record<ColSpan, string> = {
      4: "col-span-12 sm:col-span-6 lg:col-span-4",
      5: "col-span-12 sm:col-span-6 lg:col-span-5",
      6: "col-span-12 sm:col-span-6 lg:col-span-6",
      7: "col-span-12 sm:col-span-12 lg:col-span-7",
      8: "col-span-12 sm:col-span-12 lg:col-span-8",
      12: "col-span-12",
    };
    return map[colSpan];
  }
  function aspectClass(aspect: Aspect): string {
    const map: Record<Aspect, string> = {
      portrait: "aspect-[3/4]",
      square: "aspect-square",
      landscape: "aspect-[4/3]",
      wide: "aspect-[16/9]",
      tall: "aspect-[2/3]",
    };
    return map[aspect];
  }

  const visibleMasonry = MASONRY_ITEMS.filter(
    (i) => displayedFilter === "all" || i.category === displayedFilter
  );

  /* ---------- JSX ---------- */
  return (
    <div
      ref={rootRef}
      className="gallery-page min-h-screen overflow-x-clip bg-[#faf7f0] [font-family:var(--sans)] text-base leading-[1.65] tracking-[-.012em] text-[#18232c] [--artist-header-height:120px]"
    >
      <style>{residualStyles}</style>

      <a
        className="skip fixed -top-[100px] left-[15px] z-[100] bg-[#faf7f0] p-3 focus:top-[15px]"
        href="#main"
      >
        Skip to content
      </a>

      <Header ref={headerRef} onEnquire={scrollToMasonry} />

      <main id="main" tabIndex={-1} className="gallery-page-main block">
        {/* ============ SECTION 02 — HERO ============ */}
        <section
          className="gallery-hero inner-hero"
          aria-labelledby="gallery-title"
        >
          <div className="gallery-hero-inner inner-hero-grid w-full">
            <div className="min-w-0">
              <p
                data-gallery-hero="kicker"
                className="m-0 mb-[clamp(22px,2.5vw,38px)]  hidden text-[13px] font-semibold uppercase leading-[1.5] tracking-[.1em] text-[#e0c795]"
              >
                The Lookbook
              </p>

              <h1
                id="gallery-title"
                className="m-0 text-[clamp(72px,9.4vw,142px)] font-normal leading-[.98] tracking-[-.057em] [font-family:var(--serif)]"
              >
                <span className="gallery-title-line block overflow-hidden [padding:.025em_0_.075em]">
                  <span className="block leading-[1.06]">The</span>
                </span>{" "}
                <span className="gallery-title-line block overflow-hidden [padding:.025em_0_.075em]">
                  <em className="block italic font-normal leading-[1.06] text-[#e0c795]">
                    lookbook.
                  </em>
                </span>
              </h1>

              <p
                data-gallery-hero="lede"
                className="inner-hero-lede"
              >
                A closer look at the art of makeup.
              </p>

              <div
                data-gallery-hero="cta"
                className="mt-[clamp(20px,2.6vw,32px)] flex flex-wrap items-center gap-x-5 gap-y-3"
              >
                <button
                  type="button"
                  onClick={scrollToMasonry}
                  className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-[2px] bg-[#dfc28b] px-6 py-3 text-sm font-bold text-[#13202a] transition-colors hover:bg-[#f1d6a5]"
                >
                  Explore the collection
                  <span aria-hidden="true" className="inline-block text-lg">
                    →
                  </span>
                </button>
                <Link
                  href="/service"
                  className="text-link inline-flex min-h-[44px] items-center border-b border-[#e0c795] text-sm text-[#e0c795]"
                >
                  Explore services
                </Link>
              </div>
            </div>

            <figure className="gallery-hero-media m-0 min-w-0">
              <div className="inner-hero-frame">
                <div className="gallery-hero-photo absolute -inset-[14px] [transform:translate3d(0,var(--portrait-shift,0px),0)_scale(1.025)]">
                  <Image
                    src={IMG.editorial}
                    alt="Illustrative editorial beauty portrait"
                    fill
                    sizes="(max-width: 850px) 90vw, (max-width: 1600px) 43vw, 680px"
                    loading="eager"
                    fetchPriority="high"
                    className="object-cover object-center"
                  />
                </div>
                <div className="artist-curtain" aria-hidden="true" />
              </div>
              <figcaption>Illustrative beauty photography</figcaption>
            </figure>
          </div>

        </section>

        {/* ============ SECTION 03 — CATEGORY NAV ============ */}
        <section className="gallery-category-section bg-[#f7f3eb] text-[#242b2e]">
          <div className="mx-auto w-full max-w-[1400px] px-[clamp(22px,5.5vw,96px)]">
            <nav
              aria-label="Filter gallery by category"
              className="gallery-categories sticky top-[var(--artist-header-height,120px)] z-30 -mx-[clamp(22px,5.5vw,96px)] bg-[#f7f3eb]/95 px-[clamp(22px,5.5vw,96px)] backdrop-blur-sm"
            >
              <div className="relative flex items-center gap-1 overflow-x-auto py-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {CATEGORIES.map((cat) => {
                  const count = countCategory(cat.value);
                  const isActive = activeFilter === cat.value;
                  return (
                    <button
                      key={cat.value}
                      ref={(el) => {
                        buttonRefs.current[cat.value] = el;
                      }}
                      type="button"
                      onClick={() => handleFilterChange(cat.value)}
                      aria-pressed={isActive}
                      disabled={transitioning && isActive}
                      className={`flex min-h-[44px] flex-none items-center gap-2 whitespace-nowrap px-4 py-2 text-sm tracking-[-.01em] transition-colors ${
                        isActive ? "text-[#77383b]" : "text-[#555957] hover:text-[#242b2e]"
                      }`}
                    >
                      {cat.label}
                      <span className="text-xs text-[#8d7f6e]" aria-hidden="true">
                        {count}
                      </span>
                    </button>
                  );
                })}
                <div
                  ref={underlineRef}
                  aria-hidden="true"
                  className="gallery-underline absolute bottom-2 h-px bg-[#77383b]"
                />
              </div>
            </nav>
          </div>
        </section>

        {/* ============ SECTION 04 — FEATURED ============ */}
        <section
          className="gallery-featured gallery-section bg-[#f7f3eb] px-[clamp(22px,5.5vw,96px)] py-[clamp(72px,8vw,124px)] text-[#242b2e]"
          aria-labelledby="gallery-featured-title"
        >
          <div className="mx-auto w-full max-w-[1400px]">
            <h2
              id="gallery-featured-title"
              data-gallery-reveal=""
              className="m-0 mb-[clamp(24px,3vw,40px)] text-[clamp(58px,6vw,94px)] font-normal leading-[1.06] tracking-[-.05em] [font-family:var(--serif)]"
            >
              <span className="gallery-title-line block overflow-hidden [padding:.015em_0_.065em]">
                <span className="block leading-[1.06]">Selected</span>
              </span>
              <span className="gallery-title-line block overflow-hidden [padding:.015em_0_.065em]">
                <em className="block italic font-normal leading-[1.06] text-[#77383b]">
                  work.
                </em>
              </span>
            </h2>

            <div className="grid grid-cols-12 gap-4 lg:gap-6">
              <figure
                data-gallery-reveal=""
                className="col-span-12 lg:col-span-7 m-0"
              >
                <div className="gallery-mask relative isolate aspect-[4/5] overflow-hidden bg-[#cfc0af]">
                  <Image
                    src={FEATURED_ITEMS[0].src}
                    alt={FEATURED_ITEMS[0].alt}
                    fill
                    sizes="(max-width: 1024px) 90vw, (max-width: 1600px) 55vw, 800px"
                    loading="lazy"
                    className="object-cover object-center"
                    style={{
                      objectPosition: FEATURED_ITEMS[0].objectPosition,
                    }}
                  />
                  <div className="artist-curtain" aria-hidden="true" />
                </div>
                <figcaption className="mt-3 text-[11px] leading-[1.55] text-[#64615c]">
                  {FEATURED_ITEMS[0].title} · {FEATURED_ITEMS[0].description}
                </figcaption>
              </figure>

              <div className="col-span-12 lg:col-span-5 flex flex-col gap-4 lg:gap-6">
                {FEATURED_ITEMS.slice(1).map((item, i) => (
                  <figure
                    key={item.id}
                    data-gallery-reveal=""
                    className="m-0"
                  >
                    <div className="gallery-mask relative isolate aspect-[4/3] overflow-hidden bg-[#cfc0af]">
                      <Image
                        src={item.src}
                        alt={item.alt}
                        fill
                        sizes="(max-width: 1024px) 90vw, (max-width: 1600px) 38vw, 560px"
                        loading="lazy"
                        className="object-cover object-center"
                        style={{ objectPosition: item.objectPosition }}
                      />
                      <div className="artist-curtain" aria-hidden="true" />
                    </div>
                    <figcaption className="mt-2 text-[11px] leading-[1.55] text-[#64615c]">
                      {item.title}
                    </figcaption>
                    {i === 0 && (
                      <span
                        className="sr-only"
                        aria-hidden="true"
                      ></span>
                    )}
                  </figure>
                ))}
              </div>
            </div>

            <p className="mt-6 max-w-[640px] text-xs leading-[1.7] text-[#64615c]">
              Illustrative concept photography. Replace with the studio's portfolio
              for launch.
            </p>
          </div>
        </section>

        {/* ============ SECTION 05 — MASONRY ============ */}
        <section
          className="gallery-masonry-section gallery-section bg-[#e7ddcf] px-[clamp(22px,5.5vw,96px)] py-[clamp(72px,8vw,124px)] text-[#242b2e]"
          aria-labelledby="gallery-masonry-title"
        >
          <div className="mx-auto w-full max-w-[1400px]">
            <h2
              id="gallery-masonry-title"
              data-gallery-reveal=""
              className="m-0 mb-[clamp(24px,3vw,40px)] text-[clamp(58px,6vw,94px)] font-normal leading-[1.06] tracking-[-.05em] [font-family:var(--serif)]"
            >
              <span className="gallery-title-line block overflow-hidden [padding:.015em_0_.065em]">
                <span className="block leading-[1.06]">The</span>
              </span>
              <span className="gallery-title-line block overflow-hidden [padding:.015em_0_.065em]">
                <em className="block italic font-normal leading-[1.06] text-[#77383b]">
                  collection.
                </em>
              </span>
            </h2>

            <div
              className="gallery-masonry grid grid-cols-12 items-start gap-4 lg:gap-6"
              aria-live="polite"
            >
              {visibleMasonry.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  data-masonry-item
                  data-gallery-reveal=""
                  onClick={(e) => openLightbox(index, e.currentTarget)}
                  aria-label={`Open ${item.title ?? "gallery image"} in lightbox`}
                  className={`gallery-masonry-item group relative isolate m-0 cursor-pointer overflow-hidden bg-[#d4c4b3] p-0 text-left ${colSpanClass(
                    item.colSpan
                  )} ${aspectClass(item.aspect)}`}
                >
                  <Image
                    src={item.src}
                    alt={item.alt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1600px) 33vw, 480px"
                    loading="lazy"
                    className="object-cover object-center transition-transform duration-500 ease-out [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.06]"
                    style={{ objectPosition: item.objectPosition }}
                  />
                  <div className="artist-curtain" aria-hidden="true" />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#101c2acc] via-transparent to-transparent p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                    {item.title && (
                      <p className="m-0 text-sm font-semibold text-[#f7f3eb]">
                        {item.title}
                      </p>
                    )}
                    {item.description && (
                      <p className="m-0 mt-1 text-xs text-[#c7c7be]">
                        {item.description}
                      </p>
                    )}
                  </div>
                </button>
              ))}
            </div>

            <p className="mt-6 max-w-[640px] text-xs leading-[1.7] text-[#64615c]">
              Illustrative concept photography — not client work. Replace with real
              portfolio images before launch.
            </p>
          </div>
        </section>

        {/* ============ SECTION 06 — HORIZONTAL SHOWCASE ============ */}
        <section
          className="gallery-showcase bg-[#101c2a] text-[#f7f3eb] overflow-hidden"
          aria-labelledby="gallery-showcase-title"
        >
          <div className="mx-auto flex w-full max-w-[1400px] flex-col px-[clamp(22px,5.5vw,96px)] pt-[clamp(72px,8vw,124px)]">
            <h2
              id="gallery-showcase-title"
              data-gallery-reveal=""
              className="m-0 mb-8 text-[clamp(48px,5.2vw,78px)] font-normal leading-[1.06] tracking-[-.05em] [font-family:var(--serif)]"
            >
              <span className="gallery-title-line block overflow-hidden [padding:.015em_0_.065em]">
                <span className="block leading-[1.06]">A closer</span>
              </span>
              <span className="gallery-title-line block overflow-hidden [padding:.015em_0_.065em]">
                <em className="block italic font-normal leading-[1.06] text-[#e0c795]">
                  look.
                </em>
              </span>
            </h2>
          </div>

          <div className="gallery-showcase-scroll relative">
            <div
              className="gallery-showcase-track flex w-max snap-x snap-mandatory gap-4 px-[clamp(22px,5.5vw,96px)] pb-[clamp(72px,8vw,124px)] lg:snap-none lg:gap-6"
            >
              {SHOWCASE_ITEMS.map((item) => (
                <figure
                  key={item.id}
                  data-gallery-reveal=""
                  className="m-0 flex-none w-[78vw] sm:w-[60vw] lg:w-[44vw] snap-center"
                >
                  <div className="relative isolate aspect-[3/4] overflow-hidden bg-[#3e3632]">
                    <Image
                      src={item.src}
                      alt={item.alt}
                      fill
                      sizes="(max-width: 640px) 78vw, (max-width: 1024px) 60vw, 44vw"
                      loading="lazy"
                      className="object-cover object-center"
                      style={{ objectPosition: item.objectPosition }}
                    />
                  </div>
                  <figcaption className="mt-3 flex items-baseline justify-between gap-4 text-xs text-[#c7c7be]">
                    <span className="font-semibold uppercase tracking-[.1em] text-[#e0c795]">
                      {item.title}
                    </span>
                    <span className="text-[11px]">Illustrative concept</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>

          <div
            className="gallery-showcase-progress mx-auto mt-2 flex w-full max-w-[1400px] items-center gap-3 px-[clamp(22px,5.5vw,96px)] pb-[clamp(72px,8vw,124px)] text-[11px] uppercase tracking-[.12em] text-[#c7c7be] lg:mb-[clamp(72px,8vw,124px)] lg:pb-0"
            aria-hidden="true"
          >
            <span>Scroll</span>
            <div className="relative h-px flex-1 bg-[#3e3632]">
              <div className="gallery-showcase-progress-fill absolute inset-y-0 left-0 w-full origin-left bg-[#e0c795] scale-x-0" />
            </div>
          </div>
        </section>

        {/* ============ SECTION 07 — EXPANDING PANELS ============ */}
        <section
          className="gallery-panels gallery-section bg-[#f7f3eb] text-[#242b2e]"
          aria-labelledby="gallery-panels-title"
        >
          <div className="mx-auto w-full max-w-[1400px] px-[clamp(22px,5.5vw,96px)] py-[clamp(72px,8vw,124px)]">
            <h2
              id="gallery-panels-title"
              data-gallery-reveal=""
              className="m-0 mb-[clamp(24px,3vw,40px)] text-[clamp(58px,6vw,94px)] font-normal leading-[1.06] tracking-[-.05em] [font-family:var(--serif)]"
            >
              <span className="gallery-title-line block overflow-hidden [padding:.015em_0_.065em]">
                <span className="block leading-[1.06]">Explore</span>
              </span>
              <span className="gallery-title-line block overflow-hidden [padding:.015em_0_.065em]">
                <em className="block italic font-normal leading-[1.06] text-[#77383b]">
                  the artistry.
                </em>
              </span>
            </h2>

            <div className="flex flex-col gap-4 lg:flex-row lg:h-[70vh] lg:gap-0">
              {PANELS.map((panel, i) => (
                <div
                  key={panel.id}
                  ref={(el) => {
                    panelRefs.current[i] = el;
                  }}
                  className="gallery-panel relative isolate overflow-hidden bg-[#101c2a] lg:flex-1"
                >
                  <Link
                    href={panel.href}
                    className="group relative block h-full w-full"
                    aria-label={`Explore ${panel.title} services`}
                  >
                    <div className="relative h-[60vh] lg:h-full">
                      <Image
                        src={panel.src}
                        alt={`Illustrative ${panel.title} makeup concept`}
                        fill
                        sizes="(max-width: 1024px) 100vw, 33vw"
                        loading="lazy"
                        className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.06] group-focus-visible:scale-[1.06]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#101c2a] via-[#101c2a66] to-transparent" />
                    </div>
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 p-6 lg:p-8">
                      <h3 className="m-0 text-[clamp(24px,2.4vw,36px)] font-normal leading-[1.15] tracking-[-.03em] text-[#f7f3eb] [font-family:var(--serif)]">
                        {panel.title}
                      </h3>
                      <p className="m-0 mt-2 max-w-[320px] text-sm leading-[1.6] text-[#c7c7be]">
                        {panel.description}
                      </p>
                      <span
                        aria-hidden="true"
                        className="mt-4 inline-flex items-center gap-2 text-sm text-[#e0c795] transition-transform duration-300 group-hover:translate-x-1 group-focus-visible:translate-x-1"
                      >
                        Explore <span>→</span>
                      </span>
                    </div>
                  </Link>
                </div>
              ))}
            </div>

            <p className="mt-6 max-w-[640px] text-xs leading-[1.7] text-[#64615c]">
              Illustrative concept photography. Hover or focus a panel to expand it
              on desktop.
            </p>
          </div>
        </section>

        {/* ============ SECTION 09 — FINAL CTA ============ */}
        <section
          className="gallery-cta gallery-section bg-[#101c2a] px-[clamp(22px,5.5vw,96px)] py-[clamp(72px,8vw,124px)] text-[#f7f3eb]"
          aria-labelledby="gallery-cta-title"
        >
          <div className="mx-auto flex w-full max-w-[1400px] flex-col items-start justify-between gap-[clamp(32px,5vw,84px)] lg:flex-row lg:items-center">
            <div data-gallery-reveal="" className="min-w-0">
              <h2
                id="gallery-cta-title"
                className="m-0 mb-[22px] text-[clamp(58px,6.6vw,96px)] font-normal leading-[1.05] tracking-[-.055em] [font-family:var(--serif)]"
              >
                <span className="gallery-title-line block overflow-hidden [padding:.015em_0_.065em]">
                  <span className="block leading-[1.06]">Let&rsquo;s create</span>
                </span>
                <span className="gallery-title-line block overflow-hidden [padding:.015em_0_.065em]">
                  <em className="block italic font-normal leading-[1.06] text-[#e0c795]">
                    your look.
                  </em>
                </span>
              </h2>
              <p className="m-0 max-w-[480px] text-base leading-[1.7] text-[#c7c7be]">
                Explore makeup artistry for your wedding, creative project or
                special occasion.
              </p>
            </div>

            <div className="flex max-w-full min-w-0 flex-none flex-col items-start gap-[14px]">
              <Link
                href="/contact"
                className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-[2px] border border-[#dfc28b] bg-[#dfc28b] px-[25px] py-[15px] text-sm font-bold text-[#13202a] transition-colors hover:bg-[#f1d6a5]"
              >
                Check availability
                <span aria-hidden="true">→</span>
              </Link>
              <Link
                href="/service"
                className="text-link inline-flex min-h-[44px] items-center border-b border-[#e0c795] text-sm text-[#e0c795]"
              >
                Explore services
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      {/* ============ LIGHTBOX ============ */}
      <dialog
        ref={lightboxRef}
        className="gallery-lightbox fixed inset-0 z-[80]"
        aria-label="Gallery lightbox"
        aria-modal="true"
        style={{ background: "transparent" }}
      >
        {currentLightboxItem && (
          <>
            <div
              ref={lightboxBackdropRef}
              className="absolute inset-0 bg-[#08151d]/85 backdrop-blur-sm"
              onClick={(e) => {
                if (e.target === e.currentTarget) closeLightbox();
              }}
              aria-hidden="true"
            />

            <div className="relative z-10 flex h-full w-full flex-col">
              {/* Top bar */}
              <div className="flex items-center justify-between p-4 lg:p-6">
                <div className="text-xs uppercase tracking-[.12em] text-[#c7c7be]">
                  {lightbox.index + 1} / {lightboxItems.length}
                </div>
                <button
                  type="button"
                  onClick={closeLightbox}
                  aria-label="Close lightbox"
                  className="grid h-11 w-11 place-items-center rounded-full border border-[#4a5a6a] bg-[#101c2a] text-2xl leading-none text-[#f7f3eb]"
                >
                  ×
                </button>
              </div>

              {/* Image area */}
              <div className="relative flex flex-1 items-center justify-center overflow-hidden px-4 lg:px-16">
                <button
                  type="button"
                  onClick={() => navigateLightbox(-1)}
                  aria-label="Previous image"
                  className="absolute left-2 top-1/2 z-20 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-[#4a5a6a] bg-[#101c2a] text-xl text-[#f7f3eb] lg:left-6"
                >
                  ←
                </button>

                <div
                  ref={lightboxImageRef}
                  className="relative flex h-full max-h-[80vh] w-full items-center justify-center"
                >
                  <div className="relative max-h-[80vh] max-w-[90vw] aspect-[4/3] lg:aspect-[5/4]">
                    <Image
                      key={currentLightboxItem.id}
                      src={currentLightboxItem.src}
                      alt={currentLightboxItem.alt}
                      fill
                      sizes="90vw"
                      className="object-contain"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => navigateLightbox(1)}
                  aria-label="Next image"
                  className="absolute right-2 top-1/2 z-20 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-[#4a5a6a] bg-[#101c2a] text-xl text-[#f7f3eb] lg:right-6"
                >
                  →
                </button>
              </div>

              {/* Caption */}
              <div
                ref={lightboxCaptionRef}
                className="p-4 lg:p-6 text-center lg:text-left"
              >
                {currentLightboxItem.title && (
                  <p className="m-0 text-base font-semibold text-[#f7f3eb]">
                    {currentLightboxItem.title}
                  </p>
                )}
                <p className="m-0 mt-1 text-xs uppercase tracking-[.1em] text-[#e0c795]">
                  {currentLightboxItem.category}
                </p>
                {currentLightboxItem.description && (
                  <p className="m-0 mt-2 text-sm text-[#c7c7be]">
                    {currentLightboxItem.description}
                  </p>
                )}
              </div>
            </div>
          </>
        )}
      </dialog>
    </div>
  );
}
