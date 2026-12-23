"use client";

import Header from "../components/header";
import Footer from "../components/footer";
import { serviceArea, vendorProfiles, verifiedMapsUrl, mapsSearchUrl } from "../local-business";
import Link from "next/link";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";
import { CustomEase } from "gsap/dist/CustomEase";
import {
  useEffect, useRef, useState,
  type FormEvent, type RefObject, type ReactNode,
} from "react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger, CustomEase);
}

/* ----- Data and integration contract -------------------------------- */
const ASSETS = "/assets/about-v24";
const SERVICES = [
  { id: "bridal", label: "Bridal makeup", photo: "6c831e7e3db2.jpg", alt: "Illustrative bridal beauty portrait" },
  { id: "trial", label: "Bridal trial", photo: "6c831e7e3db2.jpg", alt: "Illustrative bridal makeup" },
  { id: "party", label: "Wedding party", photo: "6c831e7e3db2.jpg", alt: "Illustrative wedding makeup" },
  { id: "editorial", label: "Editorial & commercial", photo: "3f9c0b81ea42.jpg", alt: "Illustrative editorial beauty portrait" },
  { id: "film", label: "Film & television", photo: "2874b621c758.jpg", alt: "Illustrative on-set makeup artistry" },
  { id: "event", label: "Special event", photo: "3b94f4ec0cae.jpg", alt: "Illustrative beauty photography" },
] as const;

type ServiceId = (typeof SERVICES)[number]["id"];
type Step = 1 | 2 | 3;
type Enquiry = {
  service: ServiceId | ""; date: string; location: string; party: string;
  time: string; name: string; email: string; phone: string;
  method: "email" | "phone"; venue: string; inspiration: string;
  style: string; notes: string; consent: boolean;
};
type Field = keyof Enquiry;
type Errors = Partial<Record<Field, string>>;
type Result = { kind: "preview" } | { kind: "accepted"; enquiryId: string };
type ContactInfo = {
  email?: string; phone?: string; address?: string; hours?: string;
  directionsUrl?: string; instagramUrl?: string; facebookUrl?: string;
  privacyUrl?: string;
};
export type ContactProps = {
  /** Only pass owner-confirmed contact details. Empty values are omitted. */
  contactInfo?: ContactInfo;
  /** Optional SAME-ORIGIN POST endpoint, e.g. /api/enquiries. Default: local preview. */
  endpoint?: string;
  galleryHref?: string;
};
const INITIAL: Enquiry = {
  service: "", date: "", location: "", party: "1", time: "",
  name: "", email: "", phone: "", method: "email", venue: "",
  inspiration: "", style: "", notes: "", consent: false,
};
const STEP_FIELDS: Record<Step, Field[]> = {
  1: ["service", "date", "location", "party", "time"],
  2: ["name", "email", "phone", "method", "venue"],
  3: ["style", "inspiration", "notes", "consent"],
};
const STEP_NAMES = ["Your occasion", "Your details", "Your vision"] as const;
const FAQ = [
  ["How do I check availability?", "Share your preferred date, location and makeup requirements using the enquiry form. Availability must be confirmed directly by the studio."],
  ["Can I enquire about a bridal trial?", "Select Bridal trial and include your wedding date and inspiration. Ask the studio to confirm trial availability and arrangements."],
  ["Can I include my wedding party?", "Choose Wedding party or Bridal makeup and enter the estimated party size. The studio can confirm whether it can accommodate your requirements."],
  ["Do you travel outside Dallas–Fort Worth?", "Share your event location when enquiring. Travel availability, fees and arrangements need to be confirmed by the studio."],
  ["Can I enquire about a production or editorial shoot?", "Choose Editorial & commercial or Film & television, then share your brief, shoot dates and location."],
  ["How do I request pricing?", "Include your service, location, date and party size. Request an individual quote; pricing and inclusions are subject to studio confirmation."],
  ["Does submitting an enquiry confirm my booking?", "No. An enquiry is a request for availability. A booking is only confirmed through the studio's own confirmation process."],
] as const;

function localToday() {
  const d = new Date();
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
}
function serviceLabel(id: Enquiry["service"]) {
  return SERVICES.find(s => s.id === id)?.label ?? "Not selected";
}
function validEndpoint(value?: string): boolean {
  // Only a root-relative API route, not protocol-relative or external.
  return !!value && /^\/(?!\/)[a-zA-Z0-9/_-]+$/.test(value);
}
function validate(data: Enquiry, step: Step): Errors {
  const errors: Errors = {};
  if (step === 1) {
    if (!SERVICES.some(s => s.id === data.service)) errors.service = "Choose a makeup service.";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date) || data.date < localToday()) errors.date = "Choose today or a future date.";
    if (!data.location.trim()) errors.location = "Enter the event city or location.";
    const size = Number(data.party);
    if (!Number.isInteger(size) || size < 1 || size > 100) errors.party = "Enter a party size between 1 and 100.";
  }
  if (step === 2) {
    if (!data.name.trim()) errors.name = "Enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) errors.email = "Enter a valid email address.";
    if (data.method === "phone" && !data.phone.trim()) errors.phone = "Enter a phone number to receive a call.";
    if (data.phone.trim() && !/^[+()\d\s.-]{7,25}$/.test(data.phone.trim())) errors.phone = "Enter a valid phone number.";
  }
  if (step === 3 && !data.consent) errors.consent = "Please acknowledge the enquiry terms.";
  return errors;
}
function formatDate(date: string) {
  if (!date) return "—";
  const d = new Date(date + "T00:00:00Z");
  return Number.isNaN(d.getTime()) ? date : new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" }).format(d);
}

/* ----- Residual CSS: only scoped rules that Tailwind cannot express conveniently ----- */
const residualStyles = `
@font-face{font-family:StudioSerif;src:url('/assets/about-v24/7b99138ffa3b.ttf') format('truetype');font-style:normal;font-weight:400;font-display:swap}
@font-face{font-family:StudioSerif;src:url('/assets/about-v24/64af109bd585.ttf') format('truetype');font-style:italic;font-weight:400;font-display:swap}
@font-face{font-family:StudioSans;src:url('/assets/about-v24/b5e3105945aa.ttf') format('truetype');font-style:normal;font-weight:400;font-display:swap}
@font-face{font-family:StudioSans;src:url('/assets/about-v24/42f1d9457585.ttf') format('truetype');font-style:normal;font-weight:600 800;font-display:swap}
.contact-page{--serif:StudioSerif,Georgia,serif;--sans:StudioSans,Arial,sans-serif;--contact-header-height:120px;--contact-header-space:120px;--gutter:clamp(22px,5.5vw,96px)}
.contact-page *,.contact-page *::before,.contact-page *::after{box-sizing:border-box}
.contact-page a{color:inherit;text-decoration:none}
.contact-page button{cursor:pointer}
.contact-page .header{position:absolute;inset:0 0 auto;z-index:5;color:#f5f0e6;display:flex;align-items:center;justify-content:space-between;margin:0 5.5%;padding:28px 0;border-bottom:1px solid #fff3;gap:40px}
.contact-page .brand{display:flex;align-items:center;gap:12px;white-space:nowrap;letter-spacing:.16em;font-size:12px;line-height:1.45}
.contact-page .header .brand-with-svg{display:inline-flex;align-items:center;flex:0 0 auto;line-height:1;max-width:180px;min-width:90px;overflow:visible}
.contact-page .header .lash-brand-svg{display:block;width:clamp(110px,12vw,170px);height:auto;max-height:100px;overflow:visible;filter:drop-shadow(0 2px 4px rgba(0,0,0,.18))}
.contact-page .brand .mark{font:italic 47px/1 var(--serif);letter-spacing:-.16em;color:#e0c795;padding-right:7px}
.contact-page .brand small{display:block;letter-spacing:.36em;text-align:center;font-size:10px}
.contact-page .header nav{display:flex;gap:34px;font-size:14px}
.contact-page .header nav a{padding:10px 0;position:relative}
.contact-page .header nav a::after{content:"";height:1px;background:currentColor;position:absolute;left:0;bottom:3px;right:100%;transition:right .35s}
.contact-page .header nav a:hover::after,.contact-page .header nav a[aria-current=page]::after{right:0}
.contact-page .header-cta{color:#fff;background:none;border:1px solid #e0c6909c;border-radius:100px;padding:12px 24px;display:flex;align-items:center;gap:18px}
.contact-page .menu-toggle{display:none;width:44px;height:44px;border:0;background:none;padding:11px}
.contact-page .menu-toggle span{display:block;height:1px;background:#fff;margin:7px 0}
.contact-page .footer{background:#101c2a;color:#e9e4d9;padding:45px 6% 24px;border-top:1px solid #ffffff30;display:grid;grid-template-columns:1fr 1fr;gap:30px}
.contact-page .footer .brand{display:inline-flex}
.contact-page .footer p{color:#c2beb6;font-size:13px;margin-top:13px}
.contact-page .footer>p{grid-column:1/-1;border-top:1px solid #ffffff30;padding-top:18px}
.contact-page .footer-links{display:flex;align-items:flex-start;justify-content:flex-end;flex-wrap:wrap;gap:24px;font-size:14px}
.contact-page .footer a:hover{color:#e0c795}
.contact-page section[id]{scroll-margin-top:calc(var(--contact-header-height) + 24px)}
.contact-page #main{scroll-margin-top:var(--contact-header-height)}
.contact-page :is(button,a,input,select,textarea):focus-visible{outline:2px solid #77383b;outline-offset:4px}
.contact-page .contact-hero :is(a,button):focus-visible{outline-color:#e0c795}
.contact-page .contact-hero h1,.contact-page h2{overflow-wrap:break-word}
.contact-page .contact-mask{overflow:hidden;display:block;padding:.03em 0 .10em}
.contact-page .contact-curtain{position:absolute;inset:0;background:#d8bd8b;transform:scaleX(0);transform-origin:right;z-index:2;pointer-events:none}
.contact-page .contact-action{isolation:isolate;position:relative;overflow:hidden}
.contact-page .contact-action::before{content:"";position:absolute;inset:0;background:#77383b;z-index:-1;transform:scaleX(0);transform-origin:left;transition:transform .35s cubic-bezier(.2,.75,.2,1)}
.contact-page .contact-action:hover,.contact-page .contact-action:focus-visible{color:#fff}
.contact-page .contact-action:hover::before,.contact-page .contact-action:focus-visible::before{transform:scaleX(1)}
.contact-page .contact-link{position:relative}
.contact-page .contact-link::after{content:"";height:1px;background:currentColor;position:absolute;left:0;right:100%;bottom:-2px;transition:right .3s ease}
.contact-page .contact-link:hover::after,.contact-page .contact-link:focus-visible::after{right:0}
.contact-page .contact-field[aria-invalid=true]{border-color:#9c4343}.contact-page header a[aria-current=page]{color:#e0c795}
.contact-page .contact-faq-panel{overflow:hidden;height:0}
.contact-page .contact-faq-icon{transition:transform .25s ease}
.contact-page [aria-expanded=true] .contact-faq-icon{transform:rotate(45deg)}
.contact-page .contact-arrow{display:inline-block;position:relative;width:12px;height:12px;flex:none;vertical-align:middle;transition:transform .25s ease}
.contact-page .contact-arrow::before{content:"";position:absolute;top:5px;left:0;width:11px;height:1px;background:currentColor;transform:rotate(-45deg)}
.contact-page .contact-arrow::after{content:"";position:absolute;right:1px;top:0;width:6px;height:6px;border-top:1px solid currentColor;border-right:1px solid currentColor}
.contact-page .contact-arrow-right{rotate:45deg}
.contact-page .contact-check{display:inline-block;width:7px;height:13px;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg)}
.contact-page [data-step-heading]{scroll-margin-top:calc(var(--contact-header-height) + 24px)}
.contact-page a:hover .contact-arrow,.contact-page button:hover .contact-arrow{transform:translate(3px,-2px)}
.contact-page :is([data-reveal],[data-hero]):focus-within{opacity:1!important;visibility:visible!important}
.contact-page [data-contact-step] input,.contact-page [data-contact-step] textarea,.contact-page [data-contact-step] select{scroll-margin-top:calc(var(--contact-header-height) + 16px)}
@media(max-width:850px){
 .contact-page{--gutter:clamp(20px,5vw,32px)}
 .contact-page .contact-hero{padding-top:calc(var(--contact-header-space) + 40px)}
 .contact-page .contact-hero-grid,.contact-page .contact-location-grid{grid-template-columns:minmax(0,1fr)}
}
@media(max-width:700px){
 .contact-page .header{min-height:76px;padding:9px 5%;gap:12px}
 .contact-page .header .brand-with-svg{max-width:115px;min-width:0}
 .contact-page .header .lash-brand-svg{width:110px;max-height:78px}
 .contact-page .header nav{display:none}
 .contact-page .header-cta{padding:9px 14px;font-size:12px}
 .contact-page .menu-toggle{display:block}
 .contact-page .header nav.open{position:absolute;display:flex;top:76px;left:0;right:0;margin:0;padding:16px 5%;background:#101c2a;flex-direction:column;gap:4px}
 .contact-page .footer{grid-template-columns:1fr;gap:20px;font-size:14px;padding-block:35px 24px}
 .contact-page .footer-links{justify-content:flex-start;gap:18px}
}
@media(prefers-reduced-motion:reduce){
 .contact-page *,.contact-page *::before,.contact-page *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}
 .contact-page [data-reveal],.contact-page [data-hero],.contact-page .contact-mask>*{opacity:1!important;visibility:visible!important;transform:none!important;clip-path:none!important}
 .contact-page .contact-curtain{transform:scaleX(0)!important}
}
@media print{.contact-page [data-reveal],.contact-page [data-hero]{opacity:1!important;transform:none!important;visibility:visible!important}.contact-page .contact-curtain{display:none!important}}
`;

/* ----- Scoped motion, separate from form state ------------------------ */
function useContactMotion(rootRef: RefObject<HTMLDivElement | null>, headerRef: RefObject<HTMLElement | null>) {
  useGSAP(() => {
    const root = rootRef.current;
    if (!root) return;
    const main = root.querySelector<HTMLElement>(".contact-main");
    if (!main) return;
    const header = headerRef.current ?? root.querySelector<HTMLElement>("header");
    const q = <T extends HTMLElement = HTMLElement,>(selector: string) => main.querySelector<T>(selector);
    const all = (selector: string) => [...main.querySelectorAll<HTMLElement>(selector)];
    const titleEase = CustomEase.create("lashContactTitle", ".16,1,.3,1");
    const maskEase = CustomEase.create("lashContactMask", ".76,0,.24,1");
    let disposed = false, frame = 0, last = "", heroPlayed = false;
    const refresh = () => {
      if (disposed || frame) return;
      frame = requestAnimationFrame(() => { frame = 0; if (!disposed) ScrollTrigger.refresh(); });
    };
    const measure = () => {
      const height = Math.ceil(header?.getBoundingClientRect().height ?? 0);
      let position = "static";
      for (let el = header; el && el !== root; el = el.parentElement) {
        const p = getComputedStyle(el).position;
        if (p === "fixed" || p === "sticky") { position = p; break; }
      }
      const offset = position === "static" ? 0 : height;
      const space = position === "fixed" ? height : 0;
      const key = offset + ":" + space;
      if (key !== last) {
        last = key;
        root.style.setProperty("--contact-header-height", offset + "px");
        root.style.setProperty("--contact-header-space", space + "px");
        refresh();
      }
    };
    measure();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : undefined;
    if (header) ro?.observe(header);
    window.addEventListener("resize", measure, { passive: true });
    document.fonts?.ready.then(() => { if (!disposed) refresh(); });

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const abort = new AbortController();
      const hero = q(".contact-hero");
      const intro = gsap.timeline({ paused: true, defaults: { ease: titleEase } });
      if (hero && !heroPlayed && window.scrollY < 80 && !location.hash) {
        heroPlayed = true;
        const title = all(".contact-hero .contact-mask > *");
        const copy = all(".contact-hero [data-hero]");
        const curtain = q(".contact-hero .contact-curtain");
        const image = q(".contact-hero-photo");
        intro.fromTo(title, { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .82, stagger: .13 }, .06);
        intro.fromTo(copy, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .55, stagger: .10 }, .28);
        if (curtain) intro.fromTo(curtain, { scaleX: 1 }, { scaleX: 0, duration: .95, ease: maskEase }, .10);
        if (image) intro.fromTo(image, { scale: 1.05 }, { scale: 1, duration: 1.3 }, 0);
        intro.play(0);
        hero.addEventListener("focusin", () => intro.progress(1), { signal: abort.signal });
      }

      // Offscreen content is never pre-hidden: an entrance starts only when
      // its trigger enters view. Fast scrolling or hash navigation still works.
      for (const el of all("[data-reveal]")) {
        if (el.getBoundingClientRect().bottom < 0) continue;
        const tl = gsap.timeline({ paused: true });
        if (el.dataset.reveal === "title") {
          const lines = el.querySelectorAll(".contact-mask > *");
          tl.fromTo(lines, { yPercent: 108, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .8, stagger: .12, ease: titleEase, immediateRender: false });
        } else if (el.dataset.reveal === "mask") {
          tl.fromTo(el, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: .9, ease: maskEase, immediateRender: false });
        } else if (el.dataset.reveal === "rule") {
          tl.fromTo(el, { scaleX: 0, transformOrigin: "left" }, { scaleX: 1, duration: .65, ease: titleEase, immediateRender: false });
        } else {
          tl.fromTo(el, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .65, ease: titleEase, immediateRender: false });
        }
        ScrollTrigger.create({ trigger: el, start: "top 94%", once: true, onEnter: () => tl.play(), onEnterBack: () => tl.progress(1) });
        el.addEventListener("focusin", () => tl.progress(1), { signal: abort.signal });
      }
      const options = all("[data-service-option]");
      if (options.length) {
        const list = q(".contact-service-list");
        const tl = gsap.timeline({ paused: true });
        tl.fromTo(options, { opacity: 0, x: -12 }, { opacity: 1, x: 0, stagger: .07, duration: .45, ease: titleEase, immediateRender: false });
        if (list) {
          ScrollTrigger.create({ trigger: list, start: "top 90%", once: true, onEnter: () => tl.play(), onEnterBack: () => tl.progress(1) });
          list.addEventListener("focusin", () => tl.progress(1), { signal: abort.signal });
        }
      }
      return () => abort.abort();
    });
    mm.add("(min-width: 851px) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      const wrapper = q(".contact-parallax");
      if (wrapper) gsap.fromTo(wrapper, { yPercent: -2 }, { yPercent: 2, ease: "none",
        scrollTrigger: { trigger: q(".contact-hero") ?? wrapper, start: "top top", end: "bottom top", scrub: .7 } });
    });

    return () => {
      disposed = true; if (frame) cancelAnimationFrame(frame);
      ro?.disconnect(); window.removeEventListener("resize", measure);
      mm.revert();
      root.style.removeProperty("--contact-header-height");
      root.style.removeProperty("--contact-header-space");
    };
  }, { scope: rootRef });
}

/* ----- Accessible, interruption-safe FAQ ------------------------------- */
function FaqItem({ index, question, answer }: { index: number; question: string; answer: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const openRef = useRef(false);
  const { contextSafe } = useGSAP({ scope: rootRef });
  const toggle = contextSafe(() => {
    const panel = panelRef.current;
    if (!panel) return;
    const next = !openRef.current;
    openRef.current = next;
    setOpen(next);
    gsap.killTweensOf(panel);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) { gsap.set(panel, { height: next ? "auto" : 0 }); return; }
    gsap.set(panel, { height: panel.getBoundingClientRect().height });
    gsap.to(panel, { height: next ? panel.scrollHeight : 0, duration: .32, ease: "power2.inOut", overwrite: "auto",
      onComplete: () => {
        if (openRef.current) gsap.set(panel, { height: "auto" });
        ScrollTrigger.refresh();
      } });
  });
  return (
    <div ref={rootRef} className="border-b border-[#cfc5b7]">
      <h3 className="m-0">
        <button type="button" id={`contact-faq-trigger-${index}`} aria-expanded={open} aria-controls={`contact-faq-panel-${index}`}
          onClick={toggle} className="flex min-h-16 w-full items-center justify-between gap-5 py-5 text-left text-[clamp(17px,1.8vw,22px)] font-normal">
          {question}<span aria-hidden="true" className="contact-faq-icon shrink-0 text-[26px] text-[#77383b]">+</span>
        </button>
      </h3>
      <div ref={panelRef} id={`contact-faq-panel-${index}`} aria-hidden={!open} role="region" aria-labelledby={`contact-faq-trigger-${index}`} className="contact-faq-panel">
        <p className="m-0 max-w-[700px] pb-6 pr-4 text-[15px] leading-[1.75] text-[#565b59]">{answer}</p>
      </div>
    </div>
  );
}

const inputClass = "contact-field min-h-[50px] w-full min-w-0 rounded-none border border-[#cfc5b7] bg-[#fffdf8] px-3.5 py-3 text-base text-[#18232c] placeholder:text-[#77736d] focus:border-[#77383b]";
const primaryClass = "contact-action inline-flex min-h-[52px] items-center justify-center gap-4 border border-[#c1a36d] bg-[#e0c795] px-6 py-3 text-sm font-semibold text-[#18232c] transition-colors";
const secondaryClass = "inline-flex min-h-[48px] items-center justify-center border border-[#b5a89a] bg-transparent px-5 py-3 text-sm font-semibold text-[#77383b] hover:border-[#77383b]";
const sectionClass = "px-[var(--gutter)] py-[clamp(64px,7vw,110px)]";
const titleClass = "m-0 text-[clamp(43px,6.7vw,102px)] leading-[1.02] font-normal tracking-[-.052em] [font-family:var(--serif)]";

/* ----- Contact page --------------------------------------------------- */
export default function Contact({ contactInfo = {}, endpoint, galleryHref = "/gallery" }: ContactProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const stepRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const previousProgress = useRef(1 / 3);
  const focusNext = useRef(false);
  const pendingRef = useRef(false);
  const direction = useRef(1);
  const requestRef = useRef<AbortController | null>(null);
  const keyRef = useRef("");
  const [ready, setReady] = useState(false);
  const [minDate, setMinDate] = useState("");
  const [data, setData] = useState<Enquiry>({ ...INITIAL });
  const [step, setStep] = useState<Step>(1);
  const [review, setReview] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const live = validEndpoint(endpoint);
  const chosen = SERVICES.find(s => s.id === data.service) ?? SERVICES[0];

  useContactMotion(rootRef, headerRef);

  useEffect(() => {
    setReady(true); setMinDate(localToday());
    return () => requestRef.current?.abort();
  }, []);
  // Mark the shared header's existing Contact link, without adding duplicate navigation.
  useEffect(() => {
    const header = headerRef.current ?? rootRef.current?.querySelector("header");
    const links = Array.from(header?.querySelectorAll<HTMLAnchorElement>('a[href="/contact"],a[href="/contact/"]') ?? []);
    const previous = links.map(a => a.getAttribute("aria-current"));
    links.forEach(a => a.setAttribute("aria-current", "page"));
    return () => links.forEach((a, i) => { if (previous[i] === null) a.removeAttribute("aria-current"); else a.setAttribute("aria-current", previous[i]!); });
  }, []);

  useGSAP(() => {
    const panel = stepRef.current;
    const progress = progressRef.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (progress) { const next = result || review ? 1 : step / 3; gsap.fromTo(progress, { scaleX: previousProgress.current }, { scaleX: next, duration: reduced ? 0 : .35, ease: "power2.out", overwrite: "auto" }); previousProgress.current = next; }
    if (!panel || !focusNext.current) return;
    if (!reduced) {
      gsap.fromTo(panel, { opacity: 0, x: direction.current * 12 }, { opacity: 1, x: 0, duration: .30, ease: "power2.out" });
      gsap.fromTo(panel.querySelectorAll("[data-form-field]"), { opacity: .5, y: 8 }, { opacity: 1, y: 0, duration: .25, stagger: .035, ease: "power2.out" });
    }
    const heading = panel.querySelector<HTMLElement>("[data-step-heading]");
    if (heading) {
      heading.focus({ preventScroll: true });
      const rect = heading.getBoundingClientRect();
      const headerOffset = parseFloat(getComputedStyle(rootRef.current!).getPropertyValue("--contact-header-height")) || 0;
      if (rect.top < headerOffset + 12 || rect.bottom > innerHeight) heading.scrollIntoView({ block: "start", behavior: "instant" });
    }
    ScrollTrigger.refresh();
  }, { scope: rootRef, dependencies: [step, review, result], revertOnUpdate: true });
  useGSAP(() => {
    if (!previewRef.current || !data.service || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(previewRef.current, { opacity: .45, clipPath: "inset(0 0 0 10%)" }, { opacity: 1, clipPath: "inset(0)", duration: .50, ease: "power2.out" });
  }, { scope: rootRef, dependencies: [chosen.photo], revertOnUpdate: true });

  function update<K extends Field>(key: K, value: Enquiry[K]) {
    if (pendingRef.current) return;
    if (result) { setResult(null); setReview(false); setStep(1); setData({ ...INITIAL, [key]: value }); }
    else setData(prev => ({ ...prev, [key]: value }));
    setErrors(prev => ({ ...prev, [key]: undefined }));
    setFailure(""); keyRef.current = "";
  }
  function jumpToForm() {
    const el = rootRef.current?.querySelector<HTMLElement>("#enquiry");
    if (!el) return;
    el.focus({ preventScroll: true });
    el.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  }
  function go(next: Step, showReview = false) {
    focusNext.current = true;
    direction.current = next < step || (review && !showReview) ? -1 : 1;
    setStep(next); setReview(showReview); setErrors({}); setFailure("");
  }
  function showErrors(nextErrors: Errors, onStep: Step) {
    if (onStep !== step || review) { go(onStep); }
    setErrors(nextErrors);
    requestAnimationFrame(() => {
      const first = Object.keys(nextErrors)[0];
      if (first) (formRef.current?.elements.namedItem(first) as HTMLElement | null)?.focus();
    });
  }
  function validateStep(current: Step) {
    const next = validate(data, current);
    for (const key of STEP_FIELDS[current]) {
      const el = formRef.current?.elements.namedItem(key);
      if (el instanceof HTMLInputElement || el instanceof HTMLSelectElement || el instanceof HTMLTextAreaElement) {
        if (!el.checkValidity() && !next[key]) next[key] = el.validationMessage || "Check this field.";
      }
    }
    if (Object.keys(next).length) { showErrors(next, current); return false; }
    return true;
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pendingRef.current || result || !ready) return;
    setMinDate(localToday());
    if (!review) {
      if (!validateStep(step)) return;
      if (step < 3) go((step + 1) as Step);
      else go(3, true);
      return;
    }
    for (const n of [1, 2, 3] as const) {
      const next = validate(data, n);
      if (Object.keys(next).length) { showErrors(next, n); return; }
    }
    if (!live || !endpoint) { focusNext.current = true; setResult({ kind: "preview" }); return; }
    pendingRef.current = true; setPending(true); setFailure("");
    if (!keyRef.current) keyRef.current = crypto.randomUUID?.() ?? (Date.now() + "-" + Math.random().toString(36).slice(2));
    const controller = new AbortController();
    requestRef.current = controller;
    const timeout = window.setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(endpoint, { method: "POST", credentials: "same-origin",
        headers: { "Content-Type": "application/json", "Idempotency-Key": keyRef.current },
        body: JSON.stringify(data), signal: controller.signal });
      const json: unknown = await response.json().catch(() => null);
      if (!response.ok || !json || typeof json !== "object" || !("accepted" in json) || json.accepted !== true ||
          !("enquiryId" in json) || typeof json.enquiryId !== "string" || !json.enquiryId.trim()) {
        throw new Error("Unconfirmed response");
      }
      focusNext.current = true; setResult({ kind: "accepted", enquiryId: json.enquiryId });
    } catch {
      setFailure("We couldn’t confirm receipt of your enquiry. Your details are still here. Please retry; the same request key will be used.");
    } finally {
      clearTimeout(timeout); pendingRef.current = false; setPending(false);
      if (requestRef.current === controller) requestRef.current = null;
    }
  }
  function reset() {
    setData({ ...INITIAL }); setResult(null); setErrors({}); setFailure("");
    keyRef.current = ""; setMinDate(localToday()); go(1);
  }

  const field = (name: Field, label: string, node: ReactNode, required = false) => (
    <div data-form-field className="min-w-0">
      <label htmlFor={`contact-${name}`} className="mb-2 block text-sm font-semibold">{label}{required && <span className="ml-1 text-[#77383b]" aria-hidden="true">*</span>}</label>
      {node}
      {errors[name] && <p id={`contact-${name}-error`} className="mt-1.5 text-xs leading-relaxed text-[#8c3035]">{errors[name]}</p>}
    </div>
  );
  const attrs = (name: Field) => ({
    id: `contact-${name}`, name, className: inputClass,
    "aria-invalid": Boolean(errors[name]), "aria-describedby": errors[name] ? `contact-${name}-error` : undefined,
  });
  const contactRows = [
    { label: "Service area", value: serviceArea, href: "" },
    { label: "Studio", value: contactInfo.address, href: "" },
    { label: "Email", value: contactInfo.email, href: contactInfo.email ? "mailto:" + contactInfo.email : "" },
    { label: "Phone", value: contactInfo.phone, href: contactInfo.phone ? "tel:" + contactInfo.phone.replace(/[^+\d]/g, "") : "" },
    { label: "Hours", value: contactInfo.hours, href: "" },
  ].filter(row => row.value);

  return (
    <div ref={rootRef} className="contact-page min-h-screen overflow-x-clip bg-[#f7f3eb] text-base leading-[1.65] tracking-[-.012em] text-[#18232c] [font-family:var(--sans)]">
      <style>{residualStyles}</style>
      <a href="#main" className="fixed -top-[100px] left-4 z-[100] bg-[#f7f3eb] p-3 focus:top-4">Skip to content</a>
      <Header ref={headerRef} onEnquire={jumpToForm} />
      <main id="main" tabIndex={-1} className="contact-main">

        {/* 01 — Cinematic hero */}
        <section className="contact-hero inner-hero" aria-labelledby="contact-title">
          <div className="contact-hero-grid inner-hero-grid">
            <div className="min-w-0">
              <p data-hero className="mb-6 text-xs font-semibold uppercase tracking-[.13em] text-[#e0c795] hidden">Contact the studio</p>
              <h1 id="contact-title" className="m-0 text-[clamp(55px,7.4vw,116px)] leading-[.98] font-normal tracking-[-.055em] [font-family:var(--serif)]">
                <span className="contact-mask"><span className="block">Let’s create</span></span>
                <span className="contact-mask"><em className="block font-normal text-[#e0c795]">something beautiful.</em></span>
              </h1>
              <p data-hero className="inner-hero-lede">Tell us about your occasion, your vision and the look you have in mind.</p>
              <p data-hero className="mt-3 text-sm text-[#c8c2b9]">Dallas–Fort Worth, Texas</p>
              <button data-hero type="button" onClick={jumpToForm} className={primaryClass + " mt-7"}>Start your enquiry <span aria-hidden="true" className="contact-arrow" /></button>
            </div>
            <figure className="m-0 min-w-0">
              <div className="inner-hero-frame">
                <div className="contact-parallax absolute -inset-[3%]">
                  <Image src={`${ASSETS}/3f9c0b81ea42.jpg`} alt="Illustrative editorial makeup portrait" fill priority sizes="(max-width: 850px) 90vw, 44vw" className="contact-hero-photo object-cover" />
                </div>
                <span className="contact-curtain" aria-hidden="true" />
              </div>
              <figcaption className="mt-3 text-xs text-[#c8c2b9]">Illustrative beauty photography</figcaption>
            </figure>
          </div>
        </section>

        {/* 02 — Contact information */}
        <section className={sectionClass} aria-labelledby="details-title">
          <div className="mx-auto grid max-w-[1400px] grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-[clamp(30px,6vw,90px)] max-[850px]:grid-cols-1">
            <div data-reveal>
              <h2 id="details-title" className={titleClass}>Let’s <em className="font-normal text-[#77383b]">connect.</em></h2>
              <p className="mt-5 max-w-[440px] text-[#565b59]">For weddings, creative projects and on-set makeup, share the details of your occasion.</p>
            </div>
            <div>
              <div data-reveal="rule" className="h-px bg-[#cfc5b7]" />
              {contactRows.map(row => <div data-reveal key={row.label} className="flex flex-wrap items-center justify-between gap-3 border-b border-[#cfc5b7] py-5">
                <span className="text-xs font-semibold uppercase tracking-[.1em] text-[#77383b]">{row.label}</span>
                {row.href ? <a href={row.href} className="contact-link break-all text-right text-[15px]">{row.value}</a> : <span className="min-w-0 break-words text-right text-[15px]">{row.value}</span>}
              </div>)}
              {(contactInfo.instagramUrl || contactInfo.facebookUrl) && <div className="mt-5 flex flex-wrap gap-5 text-sm text-[#77383b]">
                {contactInfo.instagramUrl && <a className="contact-link" href={contactInfo.instagramUrl} target="_blank" rel="noreferrer">Instagram <span aria-hidden="true" className="contact-arrow" /></a>}
                {contactInfo.facebookUrl && <a className="contact-link" href={contactInfo.facebookUrl} target="_blank" rel="noreferrer">Facebook <span aria-hidden="true" className="contact-arrow" /></a>}
              </div>}
            </div>
          </div>
        </section>

        {/* 03 — Service editor / selection */}
        <section className={sectionClass + " bg-[#e7ddcf]"} aria-labelledby="planning-title">
          <div className="mx-auto max-w-[1400px]">
            <h2 data-reveal id="planning-title" className={titleClass}>What are you <em className="font-normal text-[#77383b]">planning?</em></h2>
            <div className="mt-9 grid grid-cols-[minmax(0,1.15fr)_minmax(0,.85fr)] items-start gap-[clamp(28px,6vw,90px)] max-[850px]:grid-cols-1">
              <fieldset className="contact-service-list m-0 min-w-0 border-0 p-0">
                <legend className="mb-3 text-sm text-[#565b59]">Select a service to personalise your enquiry.</legend>
                {SERVICES.map(s => (
                  <label data-service-option key={s.id} className="relative flex min-h-[68px] cursor-pointer items-center gap-4 border-t border-[#bfb1a2] px-3 py-4 transition-colors last:border-b has-checked:bg-[#f7f3eb] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[#77383b]">
                    <input type="radio" name="service-picker" value={s.id} checked={data.service === s.id} onChange={() => update("service", s.id)} disabled={pending} className="h-[18px] w-[18px] shrink-0 accent-[#77383b]" />
                    <span className="flex-1 text-[clamp(16px,1.8vw,23px)]">{s.label}</span>
                    <span aria-hidden="true" className="shrink-0 text-[#77383b]">{data.service === s.id ? <span className="contact-check" /> : <span className="contact-arrow" />}</span>
                  </label>
                ))}
                <button type="button" className={secondaryClass + " mt-6"} onClick={jumpToForm}>Continue to enquiry <span aria-hidden="true" className="ml-3 contact-arrow" /></button>
              </fieldset>
              <figure className="m-0 min-w-0" data-reveal="mask">
                <div ref={previewRef} className="relative aspect-[5/4] overflow-hidden bg-[#cfc5b7]">
                  <Image key={chosen.photo} src={`${ASSETS}/${chosen.photo}`} alt={chosen.alt} fill sizes="(max-width:850px) 90vw, 42vw" className="object-cover" />
                </div>
                <figcaption className="mt-3 flex flex-wrap justify-between gap-2 text-xs text-[#565b59]"><span>{chosen.label}</span><span>Illustrative photography</span></figcaption>
              </figure>
            </div>
          </div>
        </section>

        {/* 04 — Three-step enquiry and review */}
        <section id="enquiry" tabIndex={-1} className={sectionClass + " outline-none"} aria-labelledby="enquiry-title">
          <div className="mx-auto grid max-w-[1400px] grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)] items-start gap-[clamp(28px,6vw,95px)] max-[850px]:grid-cols-1">
            <div data-reveal>
              <h2 id="enquiry-title" className={titleClass}>Tell us about <em className="block font-normal text-[#77383b]">your occasion.</em></h2>
              <p className="mt-6 max-w-[390px] leading-relaxed text-[#565b59]">A few details about your date, location and vision will help you prepare a thoughtful enquiry.</p>
              <p className="mt-5 text-sm text-[#77383b]">{live ? "An enquiry is not a confirmed booking." : "Preview mode — use sample details. Nothing is sent or stored."}</p>
            </div>
            <div className="min-w-0 border-y border-[#cfc5b7] py-6">
              <ol aria-label="Enquiry progress" className="m-0 grid list-none grid-cols-3 gap-2 p-0">
                {STEP_NAMES.map((label, i) => <li key={label} aria-current={!result && i + 1 === step ? "step" : undefined} className={`text-xs font-semibold leading-tight sm:text-sm ${i + 1 <= step ? "text-[#77383b]" : "text-[#77736d]"}`}>{label}</li>)}
              </ol>
              <div className="relative my-5 h-[2px] overflow-hidden bg-[#d8cec1]" aria-hidden="true"><span ref={progressRef} className="absolute inset-0 origin-left scale-x-[.333] bg-[#77383b]" /></div>
              <noscript><p className="text-sm text-[#77383b]">Enable JavaScript to use the enquiry form. No information is submitted without it.</p></noscript>
              <form ref={formRef} method="post" noValidate onSubmit={submit} aria-busy={pending}>
                <div ref={stepRef} data-contact-step>
                  {result ? (
                    <div className="py-4">
                      <h3 data-step-heading tabIndex={-1} className="text-[clamp(35px,4vw,56px)] leading-tight [font-family:var(--serif)]">{result.kind === "preview" ? "Your preview is ready." : "Enquiry received."}</h3>
                      <p className="mt-4 text-sm text-[#565b59]">{result.kind === "preview" ? "This is a local demonstration. No enquiry was transmitted and no booking was made." : `Reference: ${result.enquiryId}. The studio must still confirm availability and booking arrangements.`}</p>
                      <button type="button" onClick={reset} className={secondaryClass + " mt-6"}>Start a new enquiry</button>
                    </div>
                  ) : review ? (
                    <div>
                      <h3 data-step-heading tabIndex={-1} className="mb-5 text-[28px] [font-family:var(--serif)]">Review your enquiry</h3>
                      {([
                        { n: 1, title: "Your occasion", items: [[ "Service", serviceLabel(data.service)], ["Date", formatDate(data.date)], ["Location", data.location], ["People", data.party], ["Preferred time", data.time || "Not specified"]] },
                        { n: 2, title: "Your details", items: [["Name", data.name], ["Email", data.email], ["Phone", data.phone || "Not provided"], ["Contact method", data.method], ["Venue / production", data.venue || "Not provided"]] },
                        { n: 3, title: "Your vision", items: [["Style", data.style || "To be discussed"], ["Inspiration", data.inspiration || "Not provided"], ["Notes", data.notes || "Not provided"], ["Acknowledgement", data.consent ? "Agreed" : "Not agreed"]] },
                      ] as const).map(group => <div key={group.n} className="mb-5 border-b border-[#cfc5b7] pb-4">
                        <div className="flex items-center justify-between gap-3"><h4 className="text-sm font-semibold">{group.title}</h4><button type="button" disabled={pending} onClick={() => go(group.n)} className="min-h-11 text-sm text-[#77383b] underline underline-offset-4">Edit</button></div>
                        <dl className="m-0 space-y-2 text-sm">{group.items.map(([k,v]) => <div key={k} className="grid grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)] gap-4"><dt className="text-[#68645d]">{k}</dt><dd className="m-0 break-words">{v}</dd></div>)}</dl>
                      </div>)}
                      {failure && <p role="alert" className="mb-4 text-sm text-[#8c3035]">{failure}</p>}
                      <div className="flex flex-wrap gap-3">
                        <button type="button" disabled={pending} onClick={() => go(3)} className={secondaryClass}>Back</button>
                        <button type="submit" disabled={!ready || pending} className={primaryClass + " disabled:cursor-not-allowed disabled:opacity-60"}>{pending ? "Sending enquiry…" : live ? (failure ? "Retry enquiry" : "Send enquiry") : "Preview enquiry"}</button>
                      </div>
                      <p role="status" className="mt-3 text-xs text-[#565b59]">{pending ? "Waiting for the studio’s server…" : live ? "Sending a request does not confirm a booking." : "Local preview only — nothing is transmitted."}</p>
                    </div>
                  ) : (
                    <>
                      <h3 data-step-heading tabIndex={-1} className="mb-5 text-[clamp(30px,3vw,42px)] leading-tight [font-family:var(--serif)]">{STEP_NAMES[step - 1]}</h3>
                      <p className="mb-5 text-xs text-[#565b59]">* Required fields</p>
                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        {step === 1 && <>
                          <div className="sm:col-span-2">{field("service", "Makeup service", <select {...attrs("service")} required value={data.service} onChange={e => update("service", e.target.value as Enquiry["service"])}><option value="">Choose a service</option>{SERVICES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}</select>, true)}</div>
                          {field("date", "Event date", <input {...attrs("date")} required type="date" min={minDate || undefined} value={data.date} onChange={e => update("date", e.target.value)} />, true)}
                          {field("party", "Number of people", <input {...attrs("party")} required type="number" min={1} max={100} step={1} inputMode="numeric" value={data.party} onChange={e => update("party", e.target.value)} />, true)}
                          <div className="sm:col-span-2">{field("location", "Event city or location", <input {...attrs("location")} required maxLength={120} autoComplete="address-level2" value={data.location} onChange={e => update("location", e.target.value)} placeholder="City or area" />, true)}</div>
                          <div className="sm:col-span-2">{field("time", "Preferred appointment time (optional)", <input {...attrs("time")} type="time" value={data.time} onChange={e => update("time", e.target.value)} />)}</div>
                        </>}
                        {step === 2 && <>
                          <div className="sm:col-span-2">{field("name", "Full name", <input {...attrs("name")} required autoComplete="name" maxLength={100} value={data.name} onChange={e => update("name", e.target.value)} />, true)}</div>
                          {field("email", "Email address", <input {...attrs("email")} required type="email" autoComplete="email" maxLength={200} value={data.email} onChange={e => update("email", e.target.value)} />, true)}
                          {field("phone", data.method === "phone" ? "Phone number" : "Phone number (optional)", <input {...attrs("phone")} required={data.method === "phone"} type="tel" autoComplete="tel" maxLength={25} value={data.phone} onChange={e => update("phone", e.target.value)} />, data.method === "phone")}
                          {field("method", "Preferred contact method", <select {...attrs("method")} required value={data.method} onChange={e => update("method", e.target.value as Enquiry["method"])}><option value="email">Email</option><option value="phone">Phone call</option></select>, true)}
                          {field("venue", "Venue / production (optional)", <input {...attrs("venue")} maxLength={160} value={data.venue} onChange={e => update("venue", e.target.value)} />)}
                        </>}
                        {step === 3 && <>
                          <div className="sm:col-span-2">{field("style", "Preferred style (optional)", <select {...attrs("style")} value={data.style} onChange={e => update("style", e.target.value)}><option value="">Let’s discuss</option><option>Soft and natural</option><option>Classic glam</option><option>Editorial / statement</option><option>Production-specific</option><option>Other</option></select>)}</div>
                          <div className="sm:col-span-2">{field("inspiration", "Makeup inspiration (optional)", <textarea {...attrs("inspiration")} rows={3} maxLength={600} value={data.inspiration} onChange={e => update("inspiration", e.target.value)} placeholder="Describe the look or share an inspiration link" />)}</div>
                          <div className="sm:col-span-2">{field("notes", "Additional requirements (optional)", <textarea {...attrs("notes")} rows={3} maxLength={800} value={data.notes} onChange={e => update("notes", e.target.value)} />)}</div>
                          <div data-form-field className="sm:col-span-2">
                            <label className="flex items-start gap-3 text-sm leading-relaxed"><input id="contact-consent" name="consent" type="checkbox" required checked={data.consent} onChange={e => update("consent", e.target.checked)} aria-invalid={!!errors.consent} aria-describedby={errors.consent ? "contact-consent-error" : undefined} className="mt-1 h-5 w-5 shrink-0 accent-[#77383b]" /><span>{live ? "I agree to be contacted regarding this enquiry and understand it does not confirm a booking." : "I understand this is a local preview and no booking or message will be sent."} {contactInfo.privacyUrl && <a href={contactInfo.privacyUrl} className="text-[#77383b] underline" target="_blank" rel="noreferrer">Privacy information</a>}</span></label>
                            {errors.consent && <p id="contact-consent-error" className="mt-2 text-xs text-[#8c3035]">{errors.consent}</p>}
                          </div>
                        </>}
                      </div>
                      {Object.values(errors).some(Boolean) && <p role="alert" className="mt-4 text-sm text-[#8c3035]">Please check the highlighted fields.</p>}
                      <div className="mt-7 flex flex-wrap gap-3">
                        {step > 1 && <button type="button" onClick={() => go((step - 1) as Step)} className={secondaryClass}>Previous</button>}
                        <button type="submit" disabled={!ready} className={primaryClass + " disabled:opacity-60"}>{step === 3 ? "Review enquiry" : "Continue"} <span aria-hidden="true" className="contact-arrow contact-arrow-right" /></button>
                      </div>
                    </>
                  )}
                </div>
              </form>
            </div>
          </div>
        </section>

        {/* 05 — Location and service area */}
        <section className={sectionClass + " bg-[#101c2a] text-[#f7f3eb]"} aria-labelledby="location-title">
          <div className="contact-location-grid mx-auto grid max-w-[1400px] grid-cols-[minmax(0,.95fr)_minmax(0,1.05fr)] items-center gap-[clamp(30px,6vw,100px)]">
            <figure data-reveal="mask" className="m-0 min-w-0">
              <div className="relative aspect-[5/4] overflow-hidden">
                <Image src={`${ASSETS}/2874b621c758.jpg`} alt="Illustrative behind-the-scenes makeup application" fill sizes="(max-width:850px) 90vw, 44vw" className="object-cover" />
              </div>
              <figcaption className="mt-3 text-xs text-[#ccc3b8]">Illustrative makeup artistry, not a studio photograph.</figcaption>
            </figure>
            <div data-reveal className="min-w-0">
              <p className="mb-5 text-xs font-semibold uppercase tracking-[.13em] text-[#e0c795]">Service area</p>
              <h2 data-reveal="title" id="location-title" className={titleClass}><span className="contact-mask"><span className="block">Dallas–</span></span><span className="contact-mask"><em className="block font-normal text-[#e0c795]">Fort Worth.</em></span></h2>
              <p className="mt-5 max-w-[440px] text-[#e3dcd1]">Planning a wedding, a shoot or a special event in the area? Include your location in the enquiry so the studio can discuss the arrangements.</p>
              {contactInfo.address && <p className="mt-4 text-sm">{contactInfo.address}</p>}
              <p className="mt-4 max-w-[460px] text-sm leading-relaxed text-[#e3dcd1]">
                For events in Dallas, Fort Worth or nearby communities such as Arlington, Southlake, Grapevine, Weatherford and Aledo, include your venue and date when enquiring so the studio can confirm travel arrangements.
              </p>
              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm text-[#e0c795]">
                <a href={verifiedMapsUrl ?? mapsSearchUrl} target="_blank" rel="noopener noreferrer" className="contact-link inline-flex min-h-11 items-center gap-2">
                  {verifiedMapsUrl ? "View on Google Maps" : "Find Lash Makeup on Google Maps"} <span aria-hidden="true" className="contact-arrow" />
                </a>
                <a href={vendorProfiles.knot} target="_blank" rel="noopener noreferrer" className="contact-link inline-flex min-h-11 items-center gap-2">
                  View wedding vendor profile <span aria-hidden="true" className="contact-arrow" />
                </a>
              </div>
              {contactInfo.address && contactInfo.directionsUrl && <a href={contactInfo.directionsUrl} target="_blank" rel="noreferrer" className="contact-link mt-5 inline-flex min-h-11 items-center gap-3 text-sm text-[#e0c795]">Get directions <span aria-hidden="true" className="contact-arrow" /></a>}
            </div>
          </div>
        </section>

        {/* 06 — FAQ */}
        <section className={sectionClass} aria-labelledby="faq-title">
          <div className="mx-auto grid max-w-[1400px] grid-cols-[minmax(0,.74fr)_minmax(0,1.26fr)] gap-[clamp(30px,6vw,90px)] max-[850px]:grid-cols-1">
            <div data-reveal><h2 id="faq-title" className={titleClass}>Good to <em className="block font-normal text-[#77383b]">know.</em></h2></div>
            <div data-reveal className="border-t border-[#cfc5b7]">{FAQ.map(([question, answer], i) => <FaqItem key={question} index={i} question={question} answer={answer} />)}</div>
          </div>
        </section>

        {/* 07 — Closing CTA */}
        <section className={sectionClass + " bg-[#e7ddcf]"} aria-labelledby="closing-title">
          <div className="mx-auto grid max-w-[1400px] grid-cols-[minmax(0,1fr)_minmax(0,.52fr)] items-center gap-[clamp(28px,6vw,95px)] max-[850px]:grid-cols-1">
            <div data-reveal>
              <h2 data-reveal="title" id="closing-title" className={titleClass}><span className="contact-mask"><span className="block">Your occasion.</span></span><span className="contact-mask"><em className="block font-normal text-[#77383b]">Your look.</em></span></h2>
              <p className="mt-5 max-w-[440px] text-[#565b59]">Share the details of your next occasion.</p>
              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4"><button type="button" onClick={jumpToForm} className={primaryClass}>Start your enquiry <span aria-hidden="true" className="contact-arrow" /></button><Link href={galleryHref} className="contact-link inline-flex min-h-11 items-center gap-2 text-sm text-[#77383b]">Explore the gallery <span aria-hidden="true" className="contact-arrow" /></Link></div>
            </div>
            <figure data-reveal="mask" className="m-0 min-w-0">
              <div className="relative aspect-[5/4] overflow-hidden"><Image src={`${ASSETS}/6c831e7e3db2.jpg`} alt="Illustrative bridal beauty portrait" fill sizes="(max-width:850px) 90vw, 33vw" className="object-cover" /></div>
              <figcaption className="mt-2 text-xs text-[#565b59]">Illustrative bridal photography</figcaption>
            </figure>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
