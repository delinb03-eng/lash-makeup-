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
  type FormEvent,
  type MouseEvent,
  type RefObject,
} from "react";

// Register only in the browser; the page remains readable during SSR.
if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger, CustomEase);
}

/* ------------------------------------------------------------------ */
/*  Typed content constants                                            */
/* ------------------------------------------------------------------ */
const IMG = {
  portrait: "/assets/about-v24/3a5a4d7a8a44.jpg",
  editorial: "/assets/about-v24/3f9c0b81ea42.jpg",
  texture: "/assets/about-v24/3b94f4ec0cae.jpg",
  bridal: "/assets/about-v24/6c831e7e3db2.jpg",
  bts: "/assets/about-v24/2874b621c758.jpg",
} as const;

const services = [
  {
    href: "/service#bridal",
    title: "Bridal makeup",
    image: IMG.bridal,
    description:
      "Wedding-morning artistry and finished portraits.",
  },
  {
    href: "/service#editorial",
    title: "Editorial & commercial",
    image: IMG.editorial,
    description:
      "Editorial, commercial and campaign beauty.",
  },
  {
    href: "/service#film",
    title: "Film & television",
    image: IMG.bts,
    description:
      "On-set makeup for film and television.",
  },
] as const;

const BEHIND_ITEMS = [
  {
    id: "bts-1",
    src: IMG.texture,
    alt: "Illustrative makeup pigments and textures",
    caption: "Illustrative palette & pigment textures.",
  },
  {
    id: "bts-2",
    src: IMG.bts,
    alt: "Illustrative behind-the-scenes makeup application",
    caption: "Illustrative behind-the-scenes application.",
  },
  {
    id: "bts-3",
    src: IMG.portrait,
    alt: "Illustrative finished beauty portrait",
    caption: "Illustrative finished look.",
  },
] as const;

/* Verified facts — reused from the existing About page content.        */
/* Do not invent additional entries.                                   */
const TRUST_FACTS: [string, string][] = [
  ["Artist", "Sammie Peterson"],
  ["Based", "Dallas–Fort Worth, Texas"],
  [
    "Experience",
    "Over 15 years reported in public vendor profiles",
  ],
  [
    "Disciplines",
    "Bridal, editorial, commercial, film and television",
  ],
];
const KNOT_URL =
  "https://www.theknot.com/marketplace/lash-makeup-fort-worth-tx-2076178";

/* Philosophy copy — sourced from prompt, no invented quotations.      */
const PHILOSOPHY_HEADING = "Makeup that looks like you.";
const PHILOSOPHY_BODY =
  "The look begins with the individual’s features, personal style and occasion.";

/* ------------------------------------------------------------------ */
/*  Residual CSS — only what Tailwind can't inline                     */
/* ------------------------------------------------------------------ */
const residualStyles = `
@font-face{font-family:StudioSerif;src:url('/assets/about-v24/7b99138ffa3b.ttf') format('truetype');font-style:normal;font-weight:400;font-display:swap}
@font-face{font-family:StudioSerif;src:url('/assets/about-v24/64af109bd585.ttf') format('truetype');font-style:italic;font-weight:400;font-display:swap}
@font-face{font-family:StudioSans;src:url('/assets/about-v24/b5e3105945aa.ttf') format('truetype');font-style:normal;font-weight:400;font-display:swap}
@font-face{font-family:StudioSans;src:url('/assets/about-v24/42f1d9457585.ttf') format('truetype');font-style:normal;font-weight:600 800;font-display:swap}

.about-page{--serif:StudioSerif,Georgia,serif;--sans:StudioSans,Arial,sans-serif;--artist-header-height:120px;--artist-header-space:120px}
.about-page a{color:inherit;text-decoration:none}
.about-page .header{position:absolute;inset:0 0 auto;z-index:5;color:#f5f0e6;display:flex;align-items:center;justify-content:space-between;margin:0 5.5%;padding:28px 0;border-bottom:1px solid #fff3;gap:40px}
.about-page .header .brand-with-svg{display:inline-flex;align-items:center;flex:0 0 auto;line-height:1;max-width:180px;min-width:90px;overflow:visible}
.about-page .header .lash-brand-svg{display:block;width:clamp(110px,12vw,170px);height:auto;max-height:100px;overflow:visible;filter:drop-shadow(0 2px 4px rgba(0,0,0,.18))}
.about-page .header nav{display:flex;gap:34px;font-size:14px}
.about-page .header nav a{padding:10px 0;position:relative}
.about-page .header nav a::after{content:"";height:1px;background:currentColor;position:absolute;left:0;bottom:3px;right:100%;transition:right .35s}
.about-page .header nav a:hover::after{right:0}
.about-page .header-cta{color:#fff;background:none;border:1px solid #e0c6909c;border-radius:100px;padding:12px 24px;display:flex;align-items:center;gap:18px}
.about-page .menu-toggle{display:none;width:44px;height:44px;border:0;background:none;padding:11px}
.about-page .menu-toggle span{display:block;height:1px;background:#fff;margin:7px 0}
.about-page .footer{background:#101c2a;color:#e9e4d9;padding:45px 6% 24px;border-top:1px solid #ffffff30;display:grid;grid-template-columns:1fr 1fr;gap:30px}
.about-page .footer .brand{display:inline-flex}
.about-page .footer p{color:#c2beb6;font-size:13px;margin-top:13px}
.about-page .footer>p{grid-column:1/-1;border-top:1px solid #ffffff30;padding-top:18px}
.about-page .footer-links{display:flex;align-items:flex-start;justify-content:flex-end;flex-wrap:wrap;gap:24px;font-size:14px}
.about-page .footer a:hover{color:#e0c795}
html:has(.about-page){scrollbar-gutter:stable}
body:has(.about-page #enquiry[open]){overflow:hidden}
.about-page :is(.about-page-main,#enquiry) button{cursor:pointer}
.about-page :is(.about-page-main,#enquiry) :is(button,a,input,select,textarea):focus-visible{outline:2px solid #77383b;outline-offset:4px}
.about-page .artist-hero :is(a,button):focus-visible{outline-color:#e0c795}
.about-page #main{scroll-margin-top:var(--artist-header-height)}
.about-page #enquiry .enquiry-inner{padding-top:58px}
.about-page #enquiry :is(input:not([type="checkbox"]),select,textarea){scroll-margin-top:12px}
.about-page #enquiry :is(input,select,textarea):user-invalid{border-color:#9c4343}
.about-page #enquiry .enquiry-close:hover{background:#e7ddcf}
.about-page #enquiry .form-actions button:hover{border-color:#77383b}
@media print{
 .about-page .about-page-main *{opacity:1!important;transform:none!important;clip-path:none!important}
 .about-page .artist-curtain,.about-page .artist-detail-transition{display:none!important}
}

.about-page #enquiry::backdrop{background:#08151dcc;backdrop-filter:blur(4px)}

/* Physical curtain layers allow GSAP to animate them directly. */
.about-page .artist-curtain{position:absolute;inset:0;pointer-events:none;background:#b69b83;transform:scaleX(0);transform-origin:right;z-index:2}
.about-page .artist-image-mask .artist-curtain{background:#d8bd8b}
.about-page .artist-hero-photo{scale:var(--hero-zoom,1)}
.about-page .artist-detail-transition{clip-path:inset(0 100% 0 0)}
/* Transformation overlay — hidden by default, revealed on scroll. */
.about-page .artist-transform-overlay{clip-path:inset(0 100% 0 0);will-change:clip-path}
/* Focus must always be visible, even before a scroll animation has fired. */
.about-page [data-about-reveal]:focus-visible,
.about-page [data-about-hero]:focus-visible{opacity:1!important;transform:none!important}
.about-page .artist-services a:focus-visible .artist-service-image{clip-path:none!important}

.about-page .artist-contact .studio-cta::before{content:"";position:absolute;inset:0;background:#77383b;z-index:-1;transform:scaleX(0);transform-origin:left;transition:transform .38s cubic-bezier(.2,.75,.2,1)}
.about-page .artist-contact .studio-cta:hover,.about-page .artist-contact .studio-cta:focus-visible{color:#fff}
.about-page .artist-contact .studio-cta:hover::before,.about-page .artist-contact .studio-cta:focus-visible::before{transform:scaleX(1)}

.about-page .text-link{position:relative}
.about-page .text-link::after{content:"";height:1px;background:currentColor;position:absolute;left:0;bottom:-1px;right:100%;transition:right .35s}
.about-page .text-link:hover::after,.about-page .text-link:focus-visible::after{right:0}

.about-page .artist-services a::after{content:"";position:absolute;inset:auto 0 -1px;height:1px;background:#77383b;transform:scaleX(0);transform-origin:left;transition:transform .38s ease}
.about-page .artist-services a:hover::after,.about-page .artist-services a:focus-visible::after{transform:scaleX(1)}

/* Panels — GSAP owns flexGrow. Base sizing here. */
.about-page .artist-panel{flex:1 1 0;min-width:0}

/* Layout guards for long headings and small screens */
.about-page :is(.artist-hero,.artist-story,.artist-contact,.artist-transform,.artist-philosophy,.artist-panels,.artist-behind,.artist-trust) h1,
.about-page :is(.artist-hero,.artist-story,.artist-contact,.artist-transform,.artist-philosophy,.artist-panels,.artist-behind,.artist-trust) h2{overflow-wrap:break-word}
.about-page .artist-specialties-heading{flex-wrap:wrap}
.about-page #main:focus,.about-page #artist-story:focus{outline:none}
.about-page #enquiry .enquiry-inner{padding-inline:clamp(16px,5vw,35px)}
.about-page #enquiry .form-actions{grid-template-columns:minmax(0,1fr) minmax(0,2fr)}
.about-page #enquiry .form-actions button{padding-inline:10px}

/* Responsive (complex multi-property rules kept here) */
@media(max-width:1050px){
 .about-page .artist-hero-inner,.about-page .artist-story-inner{gap:clamp(28px,4vw,50px)}
 .about-page .artist-hero h1{font-size:clamp(70px,9.5vw,112px)}
 .about-page .artist-story h2,.about-page .artist-transform h2,.about-page .artist-philosophy h2{font-size:clamp(55px,6.7vw,85px)}
 .about-page .artist-contact h2{font-size:clamp(58px,7vw,90px)}
}
@media(max-width:900px){
 .about-page .artist-service-image{height:clamp(180px,28vw,260px)}
}
@media(max-width:850px){
 .about-page .artist-hero{padding-top:calc(var(--artist-header-space,76px) + 32px);padding-bottom:66px}
 .about-page .artist-hero-inner,.about-page .artist-story-inner{grid-template-columns:minmax(0,1fr);gap:33px}
 .about-page .artist-hero h1{font-size:clamp(58px,14vw,108px)}
 .about-page .artist-kicker{font-size:11px;margin-bottom:20px}
 .about-page .artist-hero-lede{font-size:17px;line-height:1.6;margin-top:20px}
 .about-page .artist-location{font-size:13px;margin-top:12px}
 .about-page .artist-jump{margin-top:18px}
 .about-page .artist-image-mask{aspect-ratio:5 / 4.25;max-height:none}
 .about-page .artist-hero-photo{inset:0;transform:none}
 .about-page .artist-story h2,.about-page .artist-transform h2,.about-page .artist-philosophy h2,.about-page .artist-contact h2{font-size:clamp(49px,11.5vw,78px);line-height:1.07;margin-bottom:24px}
 .about-page .artist-story p{font-size:15px;line-height:1.75;margin-bottom:15px}
 .about-page .artist-specialties{margin-top:42px}
 .about-page .artist-specialties-heading{margin-bottom:17px;align-items:center}
 .about-page .artist-specialties-heading h3{font-size:clamp(31px,8vw,45px)}
 .about-page .artist-specialties-heading>a{font-size:12px}
 .about-page .artist-contact{padding-block:65px}
 .about-page .artist-contact-inner{flex-direction:column;align-items:flex-start;gap:32px}
 .about-page .artist-contact-action{width:100%;align-items:flex-start}
 .about-page .artist-detail,.about-page .artist-detail-transition{transform:none}
 .about-page .artist-detail-transition{display:none}
}
@media(max-width:700px){
 .about-page .header{min-height:76px;padding:9px 5%;gap:12px}
 .about-page .header nav{display:none}
 .about-page .header .brand-with-svg{max-width:115px;min-width:0}
 .about-page .header .lash-brand-svg{width:110px;max-height:78px}
 .about-page .header-cta{padding:9px 14px;font-size:12px}
 .about-page .menu-toggle{display:block}
 .about-page .header nav.open{position:absolute;display:flex;top:76px;left:0;right:0;margin:0;padding:16px 5%;background:#101c2a;flex-direction:column;gap:4px}
 .about-page .footer{grid-template-columns:1fr;gap:20px;font-size:14px;padding-block:35px 24px}
 .about-page .footer-links{justify-content:flex-start;gap:18px}
}
@media(max-width:620px){
 .about-page .artist-contact-action .studio-cta{width:100%}
}
@media (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference){
 .about-page .artist-services a:hover .photo{transform:scale(1.06)}
 .about-page .artist-services a:hover .artist-service-arrow{transform:translateX(4px)}
}
.about-page .artist-service-arrow{transition:transform .25s ease}

/* Reduced motion: transform section shows both photos stacked; */
/* the overlay is not clipped, and no scroll animation runs.    */
@media(prefers-reduced-motion:reduce){
 .about-page :is(.about-page-main,#enquiry) *,
 .about-page :is(.about-page-main,#enquiry) *::after,
 .about-page :is(.about-page-main,#enquiry) *::before{animation:none!important;transition:none!important;scroll-behavior:auto!important}
 .about-page .about-page-main [data-about-reveal],.about-page .about-page-main [data-about-hero]{opacity:1!important;transform:none!important}
 .about-page .artist-detail-mask,.about-page .artist-image-mask{clip-path:none!important}
 .about-page .artist-hero-photo{transform:none!important;scale:1!important}
 .about-page .artist-detail-transition{clip-path:inset(0 100% 0 0)!important}
 .about-page .artist-curtain{transform:scaleX(0)!important}
 .about-page .about-page-main .artist-title-line>*{transform:none!important;opacity:1!important}
 .about-page .artist-service-image{clip-path:none!important}
 .about-page .artist-detail{transform:none!important;scale:1!important}
 .about-page .artist-services .photo{transform:none!important;scale:1!important}
 .about-page .artist-transform-overlay{clip-path:inset(0 0 0 0)!important}
 .about-page .artist-transform-reveal{display:none!important}
 .about-page .artist-transform-stack{display:grid!important}
 .about-page [data-philosophy-word]{opacity:1!important;transform:none!important}
}
@media(prefers-reduced-motion:no-preference){
 .about-page .artist-transform-stack{display:none}
}
@media(min-width:1024px) and (prefers-reduced-motion:no-preference){
 .about-page .artist-transform-stack{display:none}
 .about-page .artist-transform-reveal{display:block}
}
@media(max-width:1023px){
 .about-page .artist-transform-reveal{display:none}
 .about-page .artist-transform-stack{display:grid}
}
`;

/* ------------------------------------------------------------------ */
/*  Motion controller                                                  */
/* ------------------------------------------------------------------ */
function useAboutMotion(
  rootRef: RefObject<HTMLDivElement | null>,
  headerRef: RefObject<HTMLElement | null>,
) {
  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;
      const main = root.querySelector<HTMLElement>(".about-page-main");
      if (!main) return;
      const header = headerRef.current ?? root.querySelector<HTMLElement>("header");

      const titleEase = CustomEase.create("lashAboutTitle", ".16,1,.3,1");
      const maskEase = CustomEase.create("lashAboutMask", ".76,0,.24,1");
      const photoEase = CustomEase.create("lashAboutPhoto", ".2,.75,.2,1");
      const detailEase = CustomEase.create("lashAboutDetail", ".72,0,.15,1");
      const cssEase = CustomEase.create("lashAboutCssEase", ".25,.1,.25,1");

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

      /* ---------- DESKTOP: hero + scroll reveals ---------- */
      motion.add("(min-width: 851px) and (prefers-reduced-motion: no-preference)", () => {
        const cleanup = new AbortController();
        const { signal } = cleanup;
        const atTop = !heroPlayed && window.scrollY < 80 && !window.location.hash;
        const intro = gsap.timeline({ paused: true, defaults: { immediateRender: false } });

        const fade = (selector: string, duration: number, at: number) => {
          const el = find(selector);
          if (el)
            intro.fromTo(
              el,
              { opacity: 0, y: 18 },
              { opacity: 1, y: 0, duration, ease: cssEase },
              at
            );
        };

        if (atTop) {
          heroPlayed = true;
          fade('[data-about-hero="intro"]', 0.4, 0);
          const heroTitle = find(".artist-hero .artist-title-line > span");
          const heroItalic = find(".artist-hero .artist-title-line > em");
          if (heroTitle)
            intro.fromTo(
              heroTitle,
              { yPercent: 108, opacity: 0 },
              { yPercent: 0, opacity: 1, duration: 0.65, ease: titleEase },
              0.02
            );
          if (heroItalic)
            intro.fromTo(
              heroItalic,
              { yPercent: 108, opacity: 0 },
              { yPercent: 0, opacity: 1, duration: 0.7, ease: titleEase },
              0.12
            );
          fade('[data-about-hero="lede"]', 0.4, 0.18);
          fade('[data-about-hero="location"]', 0.4, 0.24);

          const heroCurtain = find(".artist-image-mask .artist-curtain");
          const heroPhoto = find(".artist-hero-photo");
          if (heroCurtain)
            intro.fromTo(
              heroCurtain,
              { scaleX: 0.3 },
              { scaleX: 0, duration: 0.6, ease: maskEase },
              0
            );
          if (heroPhoto)
            intro.fromTo(
              heroPhoto,
              { "--hero-zoom": 1.04 },
              { "--hero-zoom": 1, duration: 0.85, ease: photoEase },
              0
            );
          fade(".artist-hero-figure figcaption", 0.35, 0.15);
          intro.play(0);
        }
        find(".artist-hero")?.addEventListener(
          "focusin",
          () => {
            if (intro.duration()) intro.progress(1).pause();
          },
          { signal }
        );

        const revealed = main.querySelectorAll<HTMLElement>("[data-about-reveal]");
        revealed.forEach((item) => {
          const tl = gsap.timeline({ paused: true, defaults: { immediateRender: false } });
          const service = item.matches(".artist-services > a");
          const serviceIndex = service
            ? Array.from(item.parentElement?.children ?? []).indexOf(item)
            : 0;
          const delay = service ? Math.max(0, serviceIndex) * 0.08 : 0;

          tl.fromTo(item, { y: 10 }, { y: 0, duration: 0.45, ease: titleEase }, delay);

          const title = item.querySelector<HTMLElement>(".artist-title-line > span");
          const italic = item.querySelector<HTMLElement>(".artist-title-line > em");
          if (title)
            tl.fromTo(
              title,
              { yPercent: 24, opacity: 0.75 },
              { yPercent: 0, opacity: 1, duration: 0.52, ease: titleEase },
              0
            );
          if (italic)
            tl.fromTo(
              italic,
              { yPercent: 24, opacity: 0.75 },
              { yPercent: 0, opacity: 1, duration: 0.55, ease: titleEase },
              0.05
            );

          const storyMask = item.querySelector<HTMLElement>(".artist-detail-mask");
          const storyCurtain = storyMask?.querySelector<HTMLElement>(".artist-curtain");
          if (storyMask)
            tl.fromTo(
              storyMask,
              { clipPath: "inset(0% 18% 0% 0%)" },
              { clipPath: "inset(0% 0% 0% 0%)", duration: 0.65, ease: detailEase },
              0
            );
          if (storyCurtain)
            tl.fromTo(storyCurtain, { scaleX: 0.25 }, { scaleX: 0, duration: 0.55, ease: maskEase }, 0);

          const serviceImage = item.querySelector<HTMLElement>(".artist-service-image");
          if (serviceImage)
            tl.fromTo(
              serviceImage,
              { clipPath: "inset(12% 0% 0% 0%)" },
              { clipPath: "inset(0% 0% 0% 0%)", duration: 0.55, ease: maskEase },
              delay
            );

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

        // Horizontal divider draw
        main
          .querySelectorAll<HTMLElement>("[data-about-divider]")
          .forEach((divider) => {
            gsap.fromTo(divider, { scaleX: 0 }, {
              scaleX: 1,
              ease: "none",
              scrollTrigger: {
                trigger: divider,
                start: "top 92%",
                once: true,
              },
            });
          });

        // Story detail overlay scrub (existing pattern)
        const detailMask = find(".artist-detail-mask");
        const detailOverlay = find(".artist-detail-transition");
        if (detailMask && detailOverlay) {
          gsap.fromTo(detailOverlay,
            { clipPath: "inset(0% 100% 0% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              ease: "none",
              scrollTrigger: {
                trigger: detailMask,
                start: "40% 83%",
                end: "40% 38%",
                scrub: true,
                invalidateOnRefresh: true,
              },
            }
          );
        }

        // ---------- Transformation section scrub ----------
        const transformSection = find(".artist-transform");
        const transformOverlay = find(".artist-transform-overlay");
        if (transformSection && transformOverlay) {
          gsap.fromTo(transformOverlay,
            { clipPath: "inset(0% 100% 0% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              ease: "none",
              scrollTrigger: {
                trigger: transformSection,
                start: "top 75%",
                end: "bottom 25%",
                scrub: 0.6,
                invalidateOnRefresh: true,
              },
            }
          );
          const base = find(".artist-transform-base");
          if (base) {
            gsap.fromTo(base,
              { "--transform-shift": "-14px" },
              {
                "--transform-shift": "14px",
                ease: "none",
                scrollTrigger: {
                  trigger: transformSection,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: true,
                  invalidateOnRefresh: true,
                },
              }
            );
          }
        }

        // ---------- Philosophy: word-level reveal ----------
        const philosophySection = find(".artist-philosophy");
        const words = main.querySelectorAll<HTMLElement>("[data-philosophy-word]");
        if (philosophySection && words.length) {
          const wordTl = gsap.timeline({
            paused: true,
            defaults: { immediateRender: false },
          });
          wordTl.fromTo(
            words,
            { yPercent: 100, opacity: 0 },
            {
              yPercent: 0,
              opacity: 1,
              duration: 0.55,
              stagger: 0.035,
              ease: titleEase,
            }
          );
          ScrollTrigger.create({
            trigger: philosophySection,
            start: "top 75%",
            once: true,
            onEnter: () => wordTl.play(0),
          });
        }

        refresh();
        return () => cleanup.abort();
      });

      /* ---------- DESKTOP: parallax ---------- */
      motion.add(
        "(min-width: 901px) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
        () => {
          const hero = find(".artist-hero");
          const heroPhoto = find(".artist-hero-photo");
          const detailMask = find(".artist-detail-mask");
          if (hero && heroPhoto)
            gsap.fromTo(heroPhoto,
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
          if (detailMask)
            gsap.fromTo(detailMask,
              { "--detail-drift": "-10px" },
              {
                "--detail-drift": "10px",
                ease: "none",
                scrollTrigger: {
                  trigger: detailMask,
                  start: "center center+=400",
                  end: "center center-=400",
                  scrub: true,
                  invalidateOnRefresh: true,
                },
              }
            );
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
/*  Internal components                                                */
/* ------------------------------------------------------------------ */
function WordReveal({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((word, i) => (
        <span
          key={`${word}-${i}`}
          className="inline-block overflow-hidden [padding:.02em_0_.08em] [vertical-align:top]"
        >
          <span data-philosophy-word className="inline-block">
            {word}
          </span>
          {i < words.length - 1 ? "\u00A0" : ""}
        </span>
      ))}
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */
export default function About() {
  const rootRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [step, setStep] = useState(1);
  const [minDate, setMinDate] = useState("");
  const [summary, setSummary] = useState<[string, string][]>([]);
  const [formMessage, setFormMessage] = useState("");

  /* ---------- enquiry handlers (unchanged) ---------- */
  function today() {
    const date = new Date();
    return [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0"),
    ].join("-");
  }
  function resetForm() {
    formRef.current?.reset();
    setMinDate(today());
    setStep(1);
    setSummary([]);
    setFormMessage("");
  }
  function openEnquiry() {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    resetForm();
    dialog.showModal();
    (
      formRef.current?.elements.namedItem("service") as HTMLSelectElement | null
    )?.focus();
  }
  function advance() {
    const date = formRef.current?.elements.namedItem("date") as HTMLInputElement | null;
    const currentDate = today();
    if (date?.value && date.value < currentDate) {
      setMinDate(currentDate);
      setFormMessage("The event date must be today or later. Choose a new date.");
      date.focus();
      return;
    }
    const fields = formRef.current?.querySelectorAll<
      HTMLInputElement | HTMLSelectElement
    >(
      'fieldset[data-step="1"] input, fieldset[data-step="1"] select'
    );
    if (fields && Array.from(fields).every((field) => field.reportValidity())) {
      setFormMessage("");
      setStep(2);
    }
  }
  function submitEnquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step === 1) {
      advance();
      return;
    }
    if (step !== 2 || !formRef.current?.reportValidity()) return;
    const fields = formRef.current.elements;
    const get = (name: string) =>
      (
        fields.namedItem(name) as HTMLInputElement | HTMLSelectElement | null
      )?.value ?? "";
    const currentDate = today();
    if (!get("date") || get("date") < currentDate) {
      setMinDate(currentDate);
      setFormMessage("The event date must be today or later. Choose a new date.");
      setStep(1);
      return;
    }
    const party = fields.namedItem("party") as HTMLSelectElement | null;
    setSummary([
      ["Service", get("service")],
      [
        "Event date",
        new Intl.DateTimeFormat("en-US", {
          dateStyle: "medium",
          timeZone: "UTC",
        }).format(new Date(get("date") + "T00:00:00Z")),
      ],
      ["Location", get("venue").trim()],
      ["Party size", party?.selectedOptions[0]?.text ?? get("party")],
    ]);
    setStep(3);
  }
  function handleStoryJump(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const story = rootRef.current?.querySelector<HTMLElement>("#artist-story");
    if (!story) return;
    event.preventDefault();
    if (window.location.hash !== "#artist-story") {
      window.history.pushState(null, "", "#artist-story");
    }
    story.focus({ preventScroll: true });
    story.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
      block: "start",
    });
  }
  function handleBackdrop(event: MouseEvent<HTMLDialogElement>) {
    if (event.target !== event.currentTarget) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    )
      event.currentTarget.close();
  }

  useEffect(() => {
    if (!dialogRef.current?.open) return;
    dialogRef.current.scrollTop = 0;
    if (step === 1)
      (
        formRef.current?.elements.namedItem(
          formMessage ? "date" : "service"
        ) as HTMLElement | null
      )?.focus();
    if (step === 2)
      (formRef.current?.elements.namedItem("name") as HTMLInputElement | null)?.focus();
    if (step === 3)
      rootRef.current
        ?.querySelector<HTMLElement>("#confirmation-title")
        ?.focus();
  }, [step, formMessage]);

  useAboutMotion(rootRef, headerRef);

  /* ---------- interactive panel expansion ---------- */
  useEffect(() => {
    const panels = panelRefs.current.filter(Boolean) as HTMLDivElement[];
    if (!panels.length) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const desktop = window.matchMedia("(min-width: 1024px)");
    if (reduced) return;

    function activate(index: number) {
      if (!desktop.matches) return;
      gsap.to(panels, {
        flexGrow: (i: number) => (i === index ? 2.4 : 0.8),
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

  /* ---------- JSX ---------- */
  return (
    <div
      ref={rootRef}
      className="about-page min-h-screen overflow-x-clip bg-[#faf7f0] [font-family:var(--sans)] text-base leading-[1.65] tracking-[-.012em] text-[#18232c] [--artist-header-height:120px]"
    >
      <style>{residualStyles}</style>

      <a
        className="skip fixed -top-[100px] left-[15px] z-[100] bg-[#faf7f0] p-3 focus:top-[15px]"
        href="#main"
      >
        Skip to content
      </a>

      <Header ref={headerRef} onEnquire={openEnquiry} />

      <main id="main" tabIndex={-1} className="about-page-main block">
        {/* ============ SECTION 02 — HERO ============ */}
        <section
          className="artist-hero inner-hero"
          aria-labelledby="artist-title"
        >
          <div className="artist-hero-inner inner-hero-grid w-full">
            <div className="artist-hero-copy min-w-0">
              <p
                data-about-hero="intro"
                className="artist-kicker hidden m-0 mb-[clamp(22px,2.5vw,38px)] text-[13px] font-semibold uppercase leading-[1.5] tracking-[.1em] text-[#e0c795]"
              >
                About Lash Makeup Studios
              </p>

              <h1
                id="artist-title"
                className="m-0 text-[clamp(72px,9.4vw,142px)] font-normal leading-[.98] tracking-[-.057em] [font-family:var(--serif)]"
              >
                <span className="artist-title-line block overflow-hidden [padding:.025em_0_.075em]">
                  <span className="block leading-[1.06]">Meet</span>
                </span>{" "}
                <span className="artist-title-line block overflow-hidden [padding:.025em_0_.075em]">
                  <em className="block italic font-normal leading-[1.06] text-[#e0c795]">
                    Sammie.
                  </em>
                </span>
              </h1>

              <p
                data-about-hero="lede"
                className="artist-hero-lede inner-hero-lede"
              >
                Professional makeup artistry for bridal, editorial, commercial,
                film and television.
              </p>

              <p
                data-about-hero="location"
                className="artist-location m-0 mt-3 text-sm leading-[1.65] text-[#c7c7be]"
              >
                Based in Dallas–Fort Worth, Texas.
              </p>

              <div className="mt-[clamp(20px,2.6vw,32px)] flex flex-wrap items-center gap-x-5 gap-y-3">
                <button
                  type="button"
                  onClick={openEnquiry}
                  className="inline-flex min-h-[48px] items-center justify-center rounded-[2px] bg-[#dfc28b] px-5 py-3 text-sm font-bold text-[#13202a] transition-colors hover:bg-[#f1d6a5]"
                >
                  Preview an enquiry
                </button>
                <a
                  data-about-hero="jump"
                  className="artist-jump inline-flex min-h-[44px] items-center gap-3 border-b border-[#e0c795] py-2 text-sm text-[#e0c795]"
                  href="#artist-story"
                  onClick={handleStoryJump}
                >
                  Discover the artist <span aria-hidden="true">↓</span>
                </a>
              </div>
            </div>

            <figure className="artist-hero-figure m-0 w-full min-w-0">
              <div className="artist-image-mask inner-hero-frame">
                <div className="artist-hero-photo absolute -inset-[14px] [transform:translate3d(0,var(--portrait-shift,0px),0)_scale(1.025)]">
                  <Image
                    src={IMG.bts}
                    alt="Illustrative behind-the-scenes makeup artistry"
                    fill
                    sizes="(max-width: 850px) 90vw, (max-width: 1600px) 43vw, 680px"
                    loading="eager"
                    fetchPriority="high"
                    className="object-cover object-center"
                  />
                </div>
                <div className="artist-curtain" aria-hidden="true" />
              </div>
              <figcaption className="mt-3 text-[11px] leading-[1.55] text-[#c8c2b9]">
                Illustrative concept photography — not a portrait of Sammie.
              </figcaption>
            </figure>
          </div>
        </section>

        {/* ============ SECTION 03 — STORY ============ */}
        <section
          id="artist-story"
          tabIndex={-1}
          className="artist-story scroll-mt-[calc(var(--artist-header-height,120px)_+_22px)] bg-[#f7f3eb] px-[clamp(22px,5.5vw,96px)] py-[clamp(72px,8vw,124px)] text-[#242b2e]"
          aria-labelledby="artist-story-title"
        >
          <div className="artist-story-inner mx-auto grid w-full max-w-[1400px] grid-cols-[minmax(0,1.08fr)_minmax(0,.92fr)] items-center gap-[clamp(42px,5.5vw,88px)]">
            <div className="min-w-0">
              <h2
                id="artist-story-title"
                data-about-reveal=""
                className="m-0 mb-[clamp(24px,3vw,40px)] text-[clamp(58px,6vw,94px)] font-normal leading-[1.06] tracking-[-.05em] [font-family:var(--serif)]"
              >
                <span className="artist-title-line block overflow-hidden [padding:.015em_0_.065em]">
                  <span className="block leading-[1.06]">Artistry for</span>
                </span>
                <span className="artist-title-line block overflow-hidden [padding:.015em_0_.065em]">
                  <em className="block italic font-normal leading-[1.06] text-[#77383b]">
                    every occasion.
                  </em>
                </span>
              </h2>

              <p
                data-about-reveal=""
                className="m-0 mb-[18px] max-w-[510px] text-base leading-[1.8] text-[#555957]"
              >
                Sammie Peterson is a professional makeup artist working across
                bridal, editorial, commercial and television, with over 15 years
                of experience reported in public vendor profiles.
              </p>

              <p
                data-about-reveal=""
                className="m-0 mb-[18px] max-w-[510px] text-base leading-[1.8] text-[#555957]"
              >
                From wedding mornings to creative productions, explore a makeup
                style shaped around the occasion and your own features.
              </p>

              <a
                className="artist-source text-link relative mt-[10px] inline-flex min-h-[44px] items-center border-0 border-b border-solid border-b-[#8d5654] bg-transparent py-[7px] text-sm font-bold text-[#77383b] [font-family:var(--sans)]"
                href={KNOT_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                View the artist’s public profile
              </a>
            </div>

            <figure data-about-reveal="" className="artist-story-figure m-0 w-full min-w-0">
              <div className="artist-detail-mask relative isolate overflow-hidden bg-[#cfc0af]">
                <div className="artist-detail relative aspect-[5/4] max-h-[530px] [transform:translate3d(0,var(--detail-drift,0px),0)_scale(1.05)]">
                  <Image
                    src={IMG.portrait}
                    alt="Illustrative makeup pigments and editorial beauty textures"
                    fill
                    sizes="(max-width: 850px) 90vw, (max-width: 1600px) 41vw, 650px"
                    loading="lazy"
                    className="object-cover object-center"
                  />
                </div>
                <div
                  className="artist-detail-transition pointer-events-none absolute inset-0 [transform:translate3d(0,var(--detail-drift,0px),0)_scale(1.05)]"
                  aria-hidden="true"
                >
                  <Image
                    src={IMG.editorial}
                    alt=""
                    fill
                    sizes="(max-width: 850px) 90vw, (max-width: 1600px) 41vw, 650px"
                    loading="lazy"
                    className="object-cover object-center"
                  />
                </div>
                <div className="artist-curtain" aria-hidden="true" />
              </div>
              <figcaption className="mt-3 text-[11px] leading-[1.55] text-[#64615c]">
                Illustrative makeup textures & editorial beauty
              </figcaption>
            </figure>
          </div>
        </section>

        {/* ============ SECTION 04 — SIGNATURE TRANSFORMATION ============ */}
        <section
          className="artist-transform bg-[#101c2a] px-[clamp(22px,5.5vw,96px)] py-[clamp(72px,8vw,124px)] text-[#f7f3eb]"
          aria-labelledby="artist-transform-title"
        >
          <div className="mx-auto grid w-full max-w-[1400px] grid-cols-1 items-start gap-[clamp(32px,5vw,64px)] lg:grid-cols-[1fr_1.1fr]">
            {/* Sticky copy on desktop */}
            <div className="lg:min-h-[140vh]">
              <div className="lg:sticky lg:top-[calc(var(--artist-header-height,120px)_+_48px)]">
                <p className="m-0 mb-5 text-xs font-bold uppercase tracking-[.12em] text-[#e0c795]">
                  The process
                </p>
                <h2
                  id="artist-transform-title"
                  className="m-0 mb-6 text-[clamp(58px,6vw,94px)] font-normal leading-[1.06] tracking-[-.05em] [font-family:var(--serif)]"
                >
                  <span className="artist-title-line block overflow-hidden [padding:.015em_0_.065em]">
                    <span className="block leading-[1.06]">From palette</span>
                  </span>
                  <span className="artist-title-line block overflow-hidden [padding:.015em_0_.065em]">
                    <em className="block italic font-normal leading-[1.06] text-[#e0c795]">
                      to portrait.
                    </em>
                  </span>
                </h2>
                <p className="m-0 max-w-[420px] text-base leading-[1.8] text-[#c7c7be]">
                  A look is built from pigment, light and the features it sits
                  on. As you scroll, the composition moves from palette
                  textures toward a finished beauty portrait.
                </p>
              </div>
            </div>

            {/* Mobile / reduced-motion: stacked photographs */}
            <div className="artist-transform-stack grid gap-4 lg:hidden" aria-hidden="true">
              <figure className="relative aspect-[4/5] overflow-hidden bg-[#3e3632] m-0">
                <Image
                  src={IMG.texture}
                  alt="Illustrative makeup pigments and textures"
                  fill
                  sizes="90vw"
                  loading="lazy"
                  className="object-cover object-center"
                />
              </figure>
              <figure className="relative aspect-[4/5] overflow-hidden bg-[#3e3632] m-0">
                <Image
                  src={IMG.portrait}
                  alt="Illustrative finished editorial beauty portrait"
                  fill
                  sizes="90vw"
                  loading="lazy"
                  className="object-cover object-center"
                />
              </figure>
            </div>

            {/* Desktop reveal — base image + clip-path overlay */}
            <div className="artist-transform-reveal relative hidden lg:block lg:min-h-[140vh]">
              <div className="lg:sticky lg:top-[calc(var(--artist-header-height,120px)_+_48px)]">
                <div className="relative aspect-[4/5] max-h-[78vh] overflow-hidden bg-[#3e3632]">
                  <div className="artist-transform-base absolute inset-0 [transform:translate3d(0,var(--transform-shift,0px),0)_scale(1.02)]">
                    <Image
                      src={IMG.texture}
                      alt="Illustrative makeup pigments and textures"
                      fill
                      sizes="(max-width: 1600px) 50vw, 700px"
                      loading="lazy"
                      className="object-cover object-center"
                    />
                  </div>
                  <div className="artist-transform-overlay absolute inset-0">
                    <Image
                      src={IMG.portrait}
                      alt="Illustrative finished editorial beauty portrait"
                      fill
                      sizes="(max-width: 1600px) 50vw, 700px"
                      loading="lazy"
                      className="object-cover object-center"
                    />
                  </div>
                  <div className="artist-curtain" aria-hidden="true" />
                </div>
                <figcaption className="mt-3 text-[11px] leading-[1.55] text-[#c8c2b9]">
                  Illustrative concept photography.
                </figcaption>
              </div>
            </div>
          </div>
        </section>

        {/* ============ SECTION 05 — PHILOSOPHY ============ */}
        <section
          className="artist-philosophy bg-[#f7f3eb] px-[clamp(22px,5.5vw,96px)] py-[clamp(72px,8vw,124px)] text-[#242b2e]"
          aria-labelledby="artist-philosophy-title"
        >
          <div className="mx-auto w-full max-w-[1400px]">
            <p className="m-0 mb-5 text-xs font-bold uppercase tracking-[.12em] text-[#713c3e]">
              Philosophy
            </p>
            <h2
              id="artist-philosophy-title"
              className="m-0 mb-8 max-w-[1100px] text-[clamp(56px,7vw,120px)] font-normal leading-[1.05] tracking-[-.05em] [font-family:var(--serif)]"
            >
              <WordReveal text={PHILOSOPHY_HEADING} />
            </h2>
            <p className="m-0 max-w-[560px] text-[clamp(17px,1.8vw,22px)] leading-[1.6] text-[#555957]">
              {PHILOSOPHY_BODY}
            </p>
          </div>
        </section>

        {/* ============ SECTION 06 — EXPLORE THE ARTISTRY (PANELS) ============ */}
        <section
          className="artist-panels bg-[#e7ddcf] text-[#242b2e]"
          aria-labelledby="artist-panels-title"
        >
          <div className="mx-auto w-full max-w-[1400px] px-[clamp(22px,5.5vw,96px)] py-[clamp(72px,8vw,124px)]">
            <div className="artist-specialties-heading mb-[22px] flex items-end justify-between gap-4">
              <h2
                id="artist-panels-title"
                data-about-reveal=""
                className="m-0 text-[clamp(34px,4vw,60px)] font-normal leading-none tracking-[-.045em] [font-family:var(--serif)]"
              >
                Explore the artistry.
              </h2>
              <Link
                href="/service"
                className="flex min-h-[44px] items-center gap-[10px] border-b border-[#77383b] py-2 text-sm whitespace-nowrap text-[#77383b]"
              >
                All services <span aria-hidden="true">→</span>
              </Link>
            </div>

            <div className="flex flex-col gap-4 lg:h-[70vh] lg:flex-row lg:gap-0">
              {services.map((service, i) => (
                <div
                  key={service.href}
                  ref={(el) => {
                    panelRefs.current[i] = el;
                  }}
                  className="artist-panel relative isolate overflow-hidden bg-[#101c2a] lg:flex-1"
                >
                  <Link
                    href={service.href}
                    data-about-reveal=""
                    className="group relative block h-full w-full"
                    aria-label={`Explore ${service.title} services`}
                  >
                    <div className="relative h-[60vh] lg:h-full">
                      <Image
                        src={service.image}
                        alt={`Illustrative ${service.title} makeup concept`}
                        fill
                        sizes="(max-width: 1024px) 100vw, 33vw"
                        loading="lazy"
                        className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.06] group-focus-visible:scale-[1.06]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#101c2a] via-[#101c2a66] to-transparent" />
                    </div>
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 p-6 lg:p-8">
                      <h3 className="m-0 text-[clamp(24px,2.4vw,36px)] font-normal leading-[1.15] tracking-[-.03em] text-[#f7f3eb] [font-family:var(--serif)]">
                        {service.title}
                      </h3>
                      <p className="m-0 mt-2 max-w-[320px] text-sm leading-[1.6] text-[#c7c7be]">
                        {service.description}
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

            <p className="artist-gallery-note m-0 mt-4 text-xs text-[#655f56]">
              Illustrative concept photography. Hover or focus a panel to expand
              it on desktop.
            </p>
          </div>
        </section>

        {/* ============ SECTION 07 — BEHIND THE ARTISTRY ============ */}
        <section
          className="artist-behind bg-[#f7f3eb] px-[clamp(22px,5.5vw,96px)] py-[clamp(72px,8vw,124px)] text-[#242b2e]"
          aria-labelledby="artist-behind-title"
        >
          <div className="mx-auto w-full max-w-[1400px]">
            <h2
              id="artist-behind-title"
              data-about-reveal=""
              className="m-0 mb-10 max-w-[1000px] text-[clamp(56px,6vw,94px)] font-normal leading-[1.06] tracking-[-.05em] [font-family:var(--serif)]"
            >
              <span className="artist-title-line block overflow-hidden [padding:.015em_0_.065em]">
                <span className="block leading-[1.06]">Behind</span>
              </span>
              <span className="artist-title-line block overflow-hidden [padding:.015em_0_.065em]">
                <em className="block italic font-normal leading-[1.06] text-[#77383b]">
                  the artistry.
                </em>
              </span>
            </h2>

            <div className="grid grid-cols-12 items-end gap-4 lg:gap-6">
              <figure
                data-about-reveal=""
                className="col-span-12 m-0 lg:col-span-4"
              >
                <div className="relative aspect-[3/4] overflow-hidden bg-[#cfc0af]">
                  <Image
                    src={BEHIND_ITEMS[0].src}
                    alt={BEHIND_ITEMS[0].alt}
                    fill
                    sizes="(max-width: 1024px) 90vw, 33vw"
                    loading="lazy"
                    className="object-cover object-center"
                  />
                </div>
                <figcaption className="mt-2 text-[11px] leading-[1.55] text-[#64615c]">
                  {BEHIND_ITEMS[0].caption}
                </figcaption>
              </figure>

              <figure
                data-about-reveal=""
                className="col-span-12 m-0 lg:col-span-5"
              >
                <div className="relative aspect-[4/5] overflow-hidden bg-[#cfc0af]">
                  <Image
                    src={BEHIND_ITEMS[1].src}
                    alt={BEHIND_ITEMS[1].alt}
                    fill
                    sizes="(max-width: 1024px) 90vw, 42vw"
                    loading="lazy"
                    className="object-cover object-center"
                  />
                </div>
                <figcaption className="mt-2 text-[11px] leading-[1.55] text-[#64615c]">
                  {BEHIND_ITEMS[1].caption}
                </figcaption>
              </figure>

              <figure
                data-about-reveal=""
                className="col-span-12 m-0 lg:col-span-3"
              >
                <div className="relative aspect-[3/4] overflow-hidden bg-[#cfc0af]">
                  <Image
                    src={BEHIND_ITEMS[2].src}
                    alt={BEHIND_ITEMS[2].alt}
                    fill
                    sizes="(max-width: 1024px) 90vw, 25vw"
                    loading="lazy"
                    className="object-cover object-center"
                  />
                </div>
                <figcaption className="mt-2 text-[11px] leading-[1.55] text-[#64615c]">
                  {BEHIND_ITEMS[2].caption}
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        {/* ============ SECTION 08 — TRUST & CREDIBILITY ============ */}
        <section
          className="artist-trust bg-[#e7ddcf] px-[clamp(22px,5.5vw,96px)] py-[clamp(72px,8vw,124px)] text-[#242b2e]"
          aria-labelledby="artist-trust-title"
        >
          <div className="mx-auto grid w-full max-w-[1400px] grid-cols-1 items-start gap-[clamp(32px,5vw,64px)] lg:grid-cols-[1fr_1fr]">
            <div data-about-reveal="" className="min-w-0">
              <p className="m-0 mb-5 text-xs font-bold uppercase tracking-[.12em] text-[#713c3e]">
                Public record
              </p>
              <h2
                id="artist-trust-title"
                className="m-0 mb-6 text-[clamp(48px,5.5vw,84px)] font-normal leading-[1.06] tracking-[-.05em] [font-family:var(--serif)]"
              >
                <span className="artist-title-line block overflow-hidden [padding:.015em_0_.065em]">
                  <span className="block leading-[1.06]">Confirmed</span>
                </span>
                <span className="artist-title-line block overflow-hidden [padding:.015em_0_.065em]">
                  <em className="block italic font-normal leading-[1.06] text-[#77383b]">
                    information.
                  </em>
                </span>
              </h2>
              <p className="m-0 max-w-[440px] text-base leading-[1.8] text-[#555957]">
                The details below are drawn from public vendor profiles. Any
                further figures, ratings or reviews should be confirmed with the
                studio before they are published here.
              </p>
            </div>

            <div className="w-full min-w-0">
              <dl className="m-0 w-full">
                {TRUST_FACTS.map(([label, value]) => (
                  <div
                    key={label}
                    className="relative grid grid-cols-[140px_minmax(0,1fr)] gap-6 py-5 max-[850px]:grid-cols-1 max-[850px]:gap-1"
                  >
                    <span
                      data-about-divider
                      className="absolute left-0 right-0 top-0 h-px origin-left bg-[#cfc5b7]"
                      aria-hidden="true"
                    />
                    <dt className="m-0 text-xs font-bold uppercase tracking-[.1em] text-[#713c3e]">
                      {label}
                    </dt>
                    <dd className="m-0 text-base leading-[1.7] text-[#242b2e]">
                      {value}
                    </dd>
                  </div>
                ))}
                <div className="relative grid grid-cols-[140px_minmax(0,1fr)] gap-6 py-5 max-[850px]:grid-cols-1 max-[850px]:gap-1">
                  <span
                    data-about-divider
                    className="absolute left-0 right-0 top-0 h-px origin-left bg-[#cfc5b7]"
                    aria-hidden="true"
                  />
                  <dt className="m-0 text-xs font-bold uppercase tracking-[.1em] text-[#713c3e]">
                    Source
                  </dt>
                  <dd className="m-0 text-base leading-[1.7]">
                    <a
                      className="text-link inline-flex min-h-[44px] items-center border-b border-[#8d5654] text-sm font-bold text-[#77383b]"
                      href={KNOT_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      View the artist’s public profile
                    </a>
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        {/* ============ SECTION 09 — PERSONAL CLOSING CTA ============ */}
        <section
          className="artist-contact bg-[#101c2a] px-[clamp(22px,5.5vw,96px)] py-[clamp(72px,7vw,112px)] text-[#f7f3eb]"
          aria-labelledby="artist-contact-title"
        >
          <div className="artist-contact-inner mx-auto flex max-w-[1400px] items-center justify-between gap-[clamp(32px,5vw,84px)]">
            <div data-about-reveal="" className="min-w-0">
              <h2
                id="artist-contact-title"
                className="m-0 mb-[22px] text-[clamp(58px,6.6vw,96px)] font-normal leading-[1.05] tracking-[-.055em] [font-family:var(--serif)]"
              >
                <span className="artist-title-line block overflow-hidden [padding:.015em_0_.065em]">
                  <span className="block leading-[1.06]">Let’s plan</span>
                </span>
                <span className="artist-title-line block overflow-hidden [padding:.015em_0_.065em]">
                  <em className="block italic font-normal leading-[1.06] text-[#e0c795]">
                    your look.
                  </em>
                </span>
              </h2>
              <p className="m-0 max-w-[480px] text-base leading-[1.7] text-[#c7c7be]">
                Share your occasion, date and makeup requirements.
              </p>
            </div>

            <div className="artist-contact-action flex max-w-full min-w-0 flex-none flex-col items-start gap-[14px]">
              <button
                onClick={openEnquiry}
                type="button"
                className="studio-cta relative isolate inline-flex min-h-[52px] items-center justify-center overflow-hidden rounded-[2px] border border-[#dfc28b] bg-[#dfc28b] px-[25px] py-[15px] text-sm font-bold leading-[1.25] text-[#13202a] transition-colors duration-300 [font-family:var(--sans)]"
              >
                Request availability
              </button>
              <span className="text-xs text-[#c7c7be]">
                Demo enquiry · No booking is made
              </span>
              <div className="flex flex-wrap gap-x-6 gap-y-2">
                <Link
                  href="/gallery"
                  className="text-link inline-flex min-h-[44px] items-center border-b border-[#e0c795] text-sm text-[#e0c795]"
                >
                  Explore the gallery
                </Link>
                <Link
                  href="/service"
                  className="text-link inline-flex min-h-[44px] items-center border-b border-[#e0c795] text-sm text-[#e0c795]"
                >
                  View services
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      {/* ============ ENQUIRY DIALOG (UNCHANGED) ============ */}
      <dialog
        ref={dialogRef}
        onClose={resetForm}
        onClick={handleBackdrop}
        id="enquiry"
        aria-labelledby="enquiry-title"
        aria-describedby="enquiry-note"
        className="enquiry m-auto w-[min(570px,94vw)] max-h-[92dvh] overflow-auto border-0 bg-[#faf7f0] p-0 text-[#18232c] shadow-[0_18px_80px_#0005]"
        style={{ overscrollBehavior: "contain" }}
      >
        <div className="enquiry-inner relative px-[35px] pt-[35px] pb-[30px]">
          <button
            onClick={() => dialogRef.current?.close()}
            type="button"
            className="enquiry-close absolute right-[14px] top-[10px] z-[2] grid h-[44px] w-[44px] place-items-center rounded-full border border-[#c6bda7] bg-[#faf7f0] text-[27px] leading-none text-[#18232c]"
            aria-label="Close enquiry"
          >
            ×
          </button>

          <div className="eyebrow text-xs font-bold uppercase leading-[1.4] tracking-[.12em] text-[#713c3e] [font-family:var(--sans)]">
            ENQUIRY PREVIEW
          </div>

          <h2
            id="enquiry-title"
            className="m-0 my-3 text-[clamp(32px,6vw,46px)] font-normal leading-[.95] tracking-[-.035em] [font-family:var(--serif)]"
          >
            Tell us about{" "}
            <em className="italic font-normal text-[#713c3e]">
              your occasion.
            </em>
          </h2>

          <p id="enquiry-note" className="demo-note m-0 text-[13px] text-[#64666a]">
            Preview only. Nothing is sent or booked. Please use sample
            information.
          </p>

          <p className="mt-4 text-xs font-semibold text-[#64666a]" aria-live="polite">
            {step === 3 ? "Preview complete" : `Step ${step} of 2`}
          </p>
          <div
            className="step-track mb-5 mt-2 h-1 bg-[#e2dccc]"
            aria-hidden="true"
          >
            <span
              className="block h-full bg-[#98734b] transition-[width] duration-200"
              style={{ width: step === 1 ? "50%" : "100%" }}
            />
          </div>

          {formMessage && (
            <p
              role="alert"
              className="mb-4 border-l-2 border-[#9c4343] bg-[#f5e5df] p-3 text-sm text-[#77383b]"
            >
              {formMessage}
            </p>
          )}

          <form
            ref={formRef}
            onSubmit={submitEnquiry}
            id="enquiry-form"
            className={step === 3 ? "hidden" : "block"}
          >
            <fieldset
              disabled={step !== 1}
              hidden={step !== 1}
              data-step="1"
              className={step !== 1 ? "hidden" : "m-0 grid gap-[13px] border-0 p-0"}
            >
              <legend className="mb-[14px] p-0 text-[21px] font-bold leading-[1.02] tracking-[-.035em] [font-family:var(--serif)]">
                Event details
              </legend>

              <label className="grid gap-[5px] text-sm font-bold">
                Service
                <select
                  name="service"
                  required
                  className="min-h-[44px] w-full min-w-0 rounded-[2px] border border-[#d5cbbd] bg-white px-3 py-[11px] text-base text-[#18232c]"
                >
                  <option value="">Select a service</option>
                  <option>Bridal makeup</option>
                  <option>Editorial / commercial</option>
                  <option>Film / television</option>
                  <option>Special event</option>
                </select>
              </label>

              <label className="grid gap-[5px] text-sm font-bold">
                Event date
                <input
                  min={minDate}
                  name="date"
                  type="date"
                  required
                  className="min-h-[44px] w-full min-w-0 rounded-[2px] border border-[#d5cbbd] bg-white px-3 py-[11px] text-base text-[#18232c]"
                />
              </label>

              <label className="grid gap-[5px] text-sm font-bold">
                Event location
                <input
                  name="venue"
                  pattern={String.raw`.*\S.*`}
                  title="Enter a city or venue, not only spaces."
                  placeholder="City or venue"
                  required
                  maxLength={120}
                  className="min-h-[44px] w-full min-w-0 rounded-[2px] border border-[#d5cbbd] bg-white px-3 py-[11px] text-base text-[#18232c]"
                />
              </label>

              <label className="grid gap-[5px] text-sm font-bold">
                Party size
                <select
                  name="party"
                  required
                  className="min-h-[44px] w-full min-w-0 rounded-[2px] border border-[#d5cbbd] bg-white px-3 py-[11px] text-base text-[#18232c]"
                >
                  <option value="1">Just me</option>
                  <option>2–3 people</option>
                  <option>4–6 people</option>
                  <option>7+ people</option>
                </select>
              </label>

              <button
                type={step === 1 ? "submit" : "button"}
                id="continue"
                className="inline-flex min-h-[48px] w-full items-center justify-center border border-[#18232c] bg-[#18232c] px-5 py-[13px] text-sm text-white transition-colors duration-300"
              >
                Continue
              </button>
            </fieldset>

            <fieldset
              disabled={step !== 2}
              hidden={step !== 2}
              data-step="2"
              className={step !== 2 ? "hidden" : "m-0 grid gap-[13px] border-0 p-0"}
            >
              <legend className="mb-[14px] p-0 text-[21px] font-bold leading-[1.02] tracking-[-.035em] [font-family:var(--serif)]">
                Contact &amp; vision
              </legend>

              <label className="grid gap-[5px] text-sm font-bold">
                Name
                <input
                  name="name"
                  autoComplete="off"
                  pattern={String.raw`.*\S.*`}
                  title="Enter a sample name, not only spaces."
                  placeholder="Demo name"
                  required
                  maxLength={80}
                  className="min-h-[44px] w-full min-w-0 rounded-[2px] border border-[#d5cbbd] bg-white px-3 py-[11px] text-base text-[#18232c]"
                />
              </label>

              <label className="grid gap-[5px] text-sm font-bold">
                Email
                <input
                  name="email"
                  type="email"
                  autoComplete="off"
                  inputMode="email"
                  placeholder="demo@example.com"
                  required
                  maxLength={120}
                  className="min-h-[44px] w-full min-w-0 rounded-[2px] border border-[#d5cbbd] bg-white px-3 py-[11px] text-base text-[#18232c]"
                />
              </label>

              <label className="grid gap-[5px] text-sm font-bold">
                Tell us about your vision (optional)
                <textarea
                  name="notes"
                  placeholder="Style, timeline, inspiration…"
                  rows={3}
                  maxLength={500}
                  className="min-h-[44px] w-full min-w-0 resize-y rounded-[2px] border border-[#d5cbbd] bg-white px-3 py-[11px] text-base text-[#18232c]"
                />
              </label>

              <label className="check flex items-start gap-[10px] text-sm font-normal">
                <input
                  name="demoConsent"
                  type="checkbox"
                  required
                  className="mt-[3px] h-[19px] min-h-0 w-[19px] accent-[#18232c]"
                />
                I understand this is a local demonstration, not a real enquiry.
              </label>

              <div className="form-actions grid grid-cols-[1fr_2fr] gap-[10px]">
                <button
                  onClick={() => setStep(1)}
                  type="button"
                  id="back"
                  className="inline-flex min-h-[48px] items-center justify-center border border-[#18232c] bg-transparent px-5 py-[13px] text-sm text-[#18232c] transition-colors duration-300"
                >
                  Back
                </button>
                <button
                  type={step === 2 ? "submit" : "button"}
                  className="inline-flex min-h-[48px] items-center justify-center border border-[#18232c] bg-[#18232c] px-5 py-[13px] text-sm text-white transition-colors duration-300"
                >
                  Preview enquiry
                </button>
              </div>
            </fieldset>
          </form>

          <div id="confirmation" className={step !== 3 ? "hidden" : "block text-center"}>
            <div
              aria-hidden="true"
              className="success-mark mx-auto mb-4 grid h-[52px] w-[52px] place-items-center rounded-full border border-[#49765a] text-[28px] text-[#49765a]"
            >
              ✓
            </div>
            <h3
              id="confirmation-title"
              tabIndex={-1}
              className="m-0 text-[29px] font-normal [font-family:var(--serif)]"
            >
              Your demo request is ready.
            </h3>
            <p className="my-3 text-sm text-[#625c57]">
              See how the studio could receive structured event details. Nothing
              has been transmitted.
            </p>

            <dl id="summary" className="m-0 border border-[#d4c7b6] p-[15px] text-left">
              {summary.map(([label, value]) => (
                <div
                  key={label}
                  className="flex justify-between gap-3 py-[5px] [overflow-wrap:anywhere]"
                >
                  <dt className="text-sm text-[#625c57]">{label}</dt>
                  <dd className="m-0 max-w-[65%] text-right text-sm font-semibold">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>

            <button
              onClick={() => setStep(1)}
              type="button"
              className="mt-4 inline-flex min-h-[48px] w-full items-center justify-center border border-[#18232c] bg-transparent px-5 py-3 text-sm text-[#18232c] hover:bg-[#e7ddcf]"
            >
              Edit event details
            </button>
            <button
              onClick={resetForm}
              type="button"
              id="new-enquiry"
              className="mt-4 inline-flex min-h-[48px] w-full items-center justify-center border border-[#18232c] bg-[#18232c] px-5 py-[13px] text-sm text-white transition-colors duration-300"
            >
              Start another demo
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
