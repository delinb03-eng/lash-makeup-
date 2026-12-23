"use client";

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
  type RefObject,
  type ChangeEvent,
} from "react";
import Header from "./components/header";
import Footer from "./components/footer";

// Register only in the browser; the page remains readable during SSR.
if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger, CustomEase);
}

/* ------------------------------------------------------------------ */
/*  Residual CSS — only what Tailwind can't inline                     */
/* ------------------------------------------------------------------ */
const residualStyles = `
@font-face{font-family:StudioSerif;src:url('/assets/about-v24/7b99138ffa3b.ttf') format('truetype');font-style:normal;font-weight:400;font-display:swap}
@font-face{font-family:StudioSerif;src:url('/assets/about-v24/64af109bd585.ttf') format('truetype');font-style:italic;font-weight:400;font-display:swap}
@font-face{font-family:StudioSans;src:url('/assets/about-v24/b5e3105945aa.ttf') format('truetype');font-style:normal;font-weight:400;font-display:swap}
@font-face{font-family:StudioSans;src:url('/assets/about-v24/42f1d9457585.ttf') format('truetype');font-style:normal;font-weight:600 800;font-display:swap}

.contact-page{--serif:StudioSerif,Georgia,serif;--sans:StudioSans,Arial,sans-serif;--artist-header-height:120px;--artist-header-space:120px}
html:has(.contact-page){scrollbar-gutter:stable}
.contact-page :is(.contact-page-main) :is(button,a,input,select,textarea):focus-visible{outline:2px solid #77383b;outline-offset:4px}
.contact-page .contact-hero :is(a,button):focus-visible{outline-color:#e0c795}
.contact-page #main{scroll-margin-top:var(--artist-header-height)}
.contact-page #main:focus,.contact-page #contact-form:focus{outline:none}

/* Physical curtain layers allow GSAP to animate them directly. */
.contact-page .artist-curtain{position:absolute;inset:0;pointer-events:none;background:#b69b83;transform:scaleX(0);transform-origin:right;z-index:2}
.contact-page .contact-hero-photo{scale:var(--hero-zoom,1)}

/* Focus must always be visible, even before a scroll animation has fired. */
.contact-page [data-contact-reveal]:focus-visible,
.contact-page [data-contact-hero]:focus-visible{opacity:1!important;transform:none!important}

/* Text link underline */
.contact-page .text-link{position:relative}
.contact-page .text-link::after{content:"";height:1px;background:currentColor;position:absolute;left:0;bottom:-1px;right:100%;transition:right .35s}
.contact-page .text-link:hover::after,.contact-page .text-link:focus-visible::after{right:0}

/* Service option states */
.contact-page .contact-service-option{cursor:pointer;transition:background-color .35s ease}
.contact-page .contact-service-option.is-selected{background-color:#e7ddcf}
.contact-page .contact-service-option .checkmark{opacity:0;transform:scale(0.5)}
.contact-page .contact-service-option.is-selected .checkmark{opacity:1;transform:scale(1)}

/* FAQ panel — GSAP owns the height animation */
.contact-page .faq-panel{height:0;overflow:hidden}

/* Final CTA — burgundy fill on hover */
.contact-page .contact-cta{position:relative;isolation:isolate;overflow:hidden}
.contact-page .contact-cta::before{content:"";position:absolute;inset:0;background:#77383b;z-index:-1;transform:scaleX(0);transform-origin:left;transition:transform .38s cubic-bezier(.2,.75,.2,1)}
.contact-page .contact-cta:hover,.contact-page .contact-cta:focus-visible{color:#fff}
.contact-page .contact-cta:hover::before,.contact-page .contact-cta:focus-visible::before{transform:scaleX(1)}

/* Loading spinner */
.contact-page .contact-spinner{width:16px;height:16px;border:2px solid rgba(255,255,255,0.4);border-top-color:#fff;border-radius:50%;animation:contactSpin 0.7s linear infinite}
@keyframes contactSpin{to{transform:rotate(360deg)}}

/* Layout guards for long headings and small screens */
.contact-page :is(.contact-hero,.contact-info,.contact-services,.contact-form,.contact-location,.contact-final) h1,
.contact-page :is(.contact-hero,.contact-info,.contact-services,.contact-form,.contact-location,.contact-final) h2{overflow-wrap:break-word}

/* Responsive */
@media(max-width:1050px){
 .contact-page .contact-hero-inner{gap:clamp(28px,4vw,50px)}
 .contact-page .contact-hero h1{font-size:clamp(70px,9.5vw,112px)}
 .contact-page .contact-section h2{font-size:clamp(55px,6.7vw,85px)}
}
@media(max-width:850px){
 .contact-page .contact-hero{padding-top:calc(var(--artist-header-space,76px) + 32px);padding-bottom:66px}
 .contact-page .contact-hero-inner{grid-template-columns:minmax(0,1fr);gap:33px}
 .contact-page .contact-hero h1{font-size:clamp(58px,14vw,108px)}
 .contact-page .contact-hero .artist-kicker{font-size:11px;margin-bottom:20px}
 .contact-page .contact-hero .contact-hero-lede{font-size:17px;line-height:1.6;margin-top:20px}
 .contact-page .contact-hero .artist-location{font-size:13px;margin-top:12px}
 .contact-page .contact-hero .contact-hero-cta{margin-top:18px}
 .contact-page .contact-hero .artist-image-mask{aspect-ratio:5 / 4.25;max-height:none}
 .contact-page .contact-hero-photo{inset:0;transform:none}
 .contact-page .contact-section h2{font-size:clamp(49px,11.5vw,78px);line-height:1.07;margin-bottom:24px}
 .contact-page .contact-services-layout{grid-template-columns:minmax(0,1fr)}
 .contact-page .contact-service-preview{max-width:420px}
 .contact-page .contact-form-step-panel{padding:0}
 .contact-page .contact-info-row{grid-template-columns:minmax(0,1fr);gap:4px}
}
@media(max-width:620px){
 .contact-page .contact-final-inner{flex-direction:column;align-items:flex-start;gap:32px}
 .contact-page .contact-final-cta{width:100%}
 .contact-page .contact-final-cta .contact-cta{width:100%}
}
@media(max-width:380px){
 .contact-page .contact-hero h1{font-size:clamp(48px,15vw,61px)}
 .contact-page .contact-section h2{font-size:clamp(38px,11vw,56px)}
 .contact-page .contact-hero{padding-top:calc(var(--artist-header-space,76px) + 24px)}
}
@media(prefers-reduced-motion:reduce){
 .contact-page :is(.contact-page-main) *,
 .contact-page :is(.contact-page-main) *::after,
 .contact-page :is(.contact-page-main) *::before{animation:none!important;transition:none!important;scroll-behavior:auto!important}
 .contact-page .contact-page-main [data-contact-reveal],
 .contact-page .contact-page-main [data-contact-hero]{opacity:1!important;transform:none!important}
 .contact-page .artist-curtain{transform:scaleX(0)!important}
 .contact-page .contact-hero-photo{transform:none!important;scale:1!important}
 .contact-page .contact-title-line>*{transform:none!important;opacity:1!important}
 .contact-page .contact-step-panel{opacity:1!important;transform:none!important}
}
`;

/* ------------------------------------------------------------------ */
/*  Types & constants                                                  */
/* ------------------------------------------------------------------ */
type FormStep = 1 | 2 | 3;
type SubmitState = "idle" | "loading" | "success" | "error";

interface ServiceOption {
  id: string;
  label: string;
  image: string;
  caption: string;
}

interface EnquiryData {
  service: string;
  date: string;
  location: string;
  partySize: string;
  preferredTime: string;
  name: string;
  email: string;
  phone: string;
  contactMethod: string;
  venue: string;
  inspiration: string;
  style: string;
  notes: string;
  privacy: boolean;
}

/**
 * Studio configuration.
 * Fill in verified details only. Rows with an empty string are hidden
 * from the visible interface so unverified contact points are never shown.
 */
const STUDIO: {
  name: string;
  serviceArea: string;
  address: string;
  email: string;
  phone: string;
  hours: string;
  directionsUrl: string;
  socials: { label: string; href: string }[];
} = {
  name: "Lash Makeup Studios",
  serviceArea: "Dallas–Fort Worth, Texas",
  address: "",
  email: "",
  phone: "",
  hours: "",
  directionsUrl: "",
  socials: [],
};

const SERVICES: ServiceOption[] = [
  { id: "bridal", label: "Bridal makeup", image: "/assets/about-v24/6c831e7e3db2.jpg", caption: "Illustrative bridal concept" },
  { id: "trial", label: "Bridal trial", image: "/assets/about-v24/3f9c0b81ea42.jpg", caption: "Illustrative trial concept" },
  { id: "party", label: "Wedding party", image: "/assets/about-v24/3a5a4d7a8a44.jpg", caption: "Illustrative party concept" },
  { id: "editorial", label: "Editorial and commercial", image: "/assets/about-v24/3f9c0b81ea42.jpg", caption: "Illustrative editorial concept" },
  { id: "film", label: "Film and television", image: "/assets/about-v24/2874b621c758.jpg", caption: "Illustrative production concept" },
  { id: "event", label: "Special event", image: "/assets/about-v24/6c831e7e3db2.jpg", caption: "Illustrative event concept" },
];

const FAQS: { question: string; answer: string }[] = [
  {
    question: "How do I enquire about availability?",
    answer:
      "Use the enquiry form on this page to share your occasion, date and location. The studio confirms availability directly by reply — nothing is booked until you receive a written confirmation.",
  },
  {
    question: "Do you offer bridal makeup trials?",
    answer:
      "Yes — bridal trials can be arranged ahead of the wedding date. Trial scheduling and any associated fees are confirmed by the studio once your wedding details are received.",
  },
  {
    question: "Can you accommodate a wedding party?",
    answer:
      "Bridal parties of different sizes can usually be arranged. Share your party size and morning timeline so the studio can confirm timing and whether additional artists are needed.",
  },
  {
    question: "Do you travel for weddings and events?",
    answer:
      "The studio serves Dallas–Fort Worth and surrounding areas. Travel beyond that area is arranged case by case — details and any travel costs are confirmed by the studio.",
  },
  {
    question: "How do editorial and production bookings work?",
    answer:
      "Editorial, commercial and film or television work is scheduled individually. Share the shoot type, dates and any call sheet requirements so the studio can reply with availability.",
  },
  {
    question: "How do I request pricing?",
    answer:
      "Pricing depends on the service, party size, location and date. Send your enquiry and the studio will reply with a personalised quote — no prices are published here because each booking is tailored.",
  },
  {
    question: "How will I know my booking is confirmed?",
    answer:
      "A booking is confirmed only when the studio sends a written confirmation. The form on this page sends an enquiry, not a confirmed booking.",
  },
];

const initialFormData: EnquiryData = {
  service: "",
  date: "",
  location: "",
  partySize: "1",
  preferredTime: "",
  name: "",
  email: "",
  phone: "",
  contactMethod: "Email",
  venue: "",
  inspiration: "",
  style: "",
  notes: "",
  privacy: false,
};

const ENQUIRY_API_ENABLED = false; // set true once /api/enquiry is wired

async function submitEnquiry(data: EnquiryData): Promise<{ mode: "live" | "demo" }> {
  if (!ENQUIRY_API_ENABLED) {
    await new Promise((resolve) => setTimeout(resolve, 900));
    return { mode: "demo" };
  }
  const res = await fetch("/api/enquiry", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const message = await res.text().catch(() => "");
    throw new Error(message || `Request failed (${res.status})`);
  }
  return { mode: "live" };
}

/* ------------------------------------------------------------------ */
/*  Motion hook — scroll / one-time / pointer motion only              */
/* ------------------------------------------------------------------ */
function useContactMotion(
  rootRef: RefObject<HTMLDivElement | null>,
  headerRef: RefObject<HTMLElement | null>,
) {
  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;
      const main = root.querySelector<HTMLElement>(".contact-page-main");
      if (!main) return;
      const header = headerRef.current ?? root.querySelector<HTMLElement>("header");

      const titleEase = CustomEase.create("lashContactTitle", ".16,1,.3,1");
      const maskEase = CustomEase.create("lashContactMask", ".76,0,.24,1");
      const photoEase = CustomEase.create("lashContactPhoto", ".2,.75,.2,1");
      const cssEase = CustomEase.create("lashContactCssEase", ".25,.1,.25,1");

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

      motion.add("(min-width: 851px) and (prefers-reduced-motion: no-preference)", () => {
        const cleanup = new AbortController();
        const { signal } = cleanup;
        const atTop = !heroPlayed && window.scrollY < 80 && !window.location.hash;
        const intro = gsap.timeline({ paused: true, defaults: { immediateRender: false } });

        if (atTop) {
          heroPlayed = true;
          const kicker = find('[data-contact-hero="kicker"]');
          if (kicker)
            intro.fromTo(
              kicker,
              { opacity: 0, y: 14 },
              { opacity: 1, y: 0, duration: 0.45, ease: cssEase },
              0
            );

          const titleEls = main.querySelectorAll<HTMLElement>(
            ".contact-hero .contact-title-line > *"
          );
          titleEls.forEach((el, i) => {
            intro.fromTo(
              el,
              { yPercent: 108, opacity: 0 },
              { yPercent: 0, opacity: 1, duration: i === 0 ? 0.75 : 0.8, ease: titleEase },
              i === 0 ? 0.05 : 0.18
            );
          });

          const lede = find('[data-contact-hero="lede"]');
          if (lede)
            intro.fromTo(
              lede,
              { opacity: 0, y: 16 },
              { opacity: 1, y: 0, duration: 0.45, ease: cssEase },
              0.28
            );

          const location = find('[data-contact-hero="location"]');
          if (location)
            intro.fromTo(
              location,
              { opacity: 0, y: 14 },
              { opacity: 1, y: 0, duration: 0.42, ease: cssEase },
              0.35
            );

          const curtain = find(".contact-hero .artist-curtain");
          const heroPhoto = find(".contact-hero-photo");
          if (curtain)
            intro.fromTo(curtain, { scaleX: 0.35 }, { scaleX: 0, duration: 0.7, ease: maskEase }, 0);
          if (heroPhoto)
            intro.fromTo(
              heroPhoto,
              { "--hero-zoom": 1.05 },
              { "--hero-zoom": 1, duration: 1.2, ease: photoEase },
              0
            );

          const cta = find('[data-contact-hero="cta"]');
          if (cta)
            intro.fromTo(
              cta,
              { opacity: 0, y: 14 },
              { opacity: 1, y: 0, duration: 0.45, ease: cssEase },
              0.42
            );

          const arrow = find(".contact-hero .contact-cta-arrow");
          if (arrow)
            intro.fromTo(arrow, { x: -6 }, { x: 0, duration: 0.4, ease: cssEase }, 0.55);

          const figureCaption = find(".contact-hero figcaption");
          if (figureCaption)
            intro.fromTo(
              figureCaption,
              { opacity: 0 },
              { opacity: 1, duration: 0.4, ease: cssEase },
              0.55
            );

          intro.play(0);
        }

        find(".contact-hero")?.addEventListener(
          "focusin",
          () => {
            if (intro.duration()) intro.progress(1).pause();
          },
          { signal }
        );

        // Scroll reveals — content is never pre-hidden.
        const revealed = main.querySelectorAll<HTMLElement>("[data-contact-reveal]");
        revealed.forEach((item) => {
          const tl = gsap.timeline({ paused: true, defaults: { immediateRender: false } });
          tl.fromTo(item, { y: 10 }, { y: 0, duration: 0.45, ease: titleEase }, 0);

          const titleLines = item.querySelectorAll<HTMLElement>(".contact-title-line > *");
          titleLines.forEach((el, i) => {
            tl.fromTo(
              el,
              { yPercent: 24, opacity: 0.75 },
              { yPercent: 0, opacity: 1, duration: 0.52, ease: titleEase },
              i * 0.05
            );
          });

          const mask = item.querySelector<HTMLElement>(".contact-mask");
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

        // Divider drawing — contact info and location sections.
        const dividers = main.querySelectorAll<HTMLElement>("[data-contact-divider]");
        dividers.forEach((divider) => {
          gsap.fromTo(divider, { scaleX: 0 }, {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: divider,
              start: "top 90%",
              once: true,
            },
          });
        });

        refresh();
        return () => cleanup.abort();
      });

      // Parallax + magnetic pointer only on fine-pointer desktops.
      motion.add(
        "(min-width: 901px) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
        () => {
          const hero = find(".contact-hero");
          const heroPhoto = find(".contact-hero-photo");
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

          // Magnetic CTA — moves the button toward the pointer while the pointer
          // stays inside the hit area. Never moves the hit area away.
          main.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((btn) => {
            const onMove = (e: PointerEvent) => {
              const rect = btn.getBoundingClientRect();
              if (
                e.clientX < rect.left ||
                e.clientX > rect.right ||
                e.clientY < rect.top ||
                e.clientY > rect.bottom
              )
                return;
              const cx = rect.left + rect.width / 2;
              const cy = rect.top + rect.height / 2;
              gsap.to(btn, {
                x: (e.clientX - cx) * 0.15,
                y: (e.clientY - cy) * 0.15,
                duration: 0.35,
                ease: "power2.out",
              });
            };
            const onLeave = () =>
              gsap.to(btn, { x: 0, y: 0, duration: 0.35, ease: "power2.out" });
            btn.addEventListener("pointermove", onMove);
            btn.addEventListener("pointerleave", onLeave);
            // Cleanup via useGSAP context — pointer listeners are removed on revert.
          });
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
export default function Contact() {
  const rootRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const formSectionRef = useRef<HTMLElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const previewImageRef = useRef<HTMLDivElement>(null);
  const faqPanelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const faqIconRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const [formData, setFormData] = useState<EnquiryData>(initialFormData);
  const [step, setStep] = useState<FormStep>(1);
  const [showErrors, setShowErrors] = useState(false);
  const [formError, setFormError] = useState("");
  const [submitState, setSubmitState] = useState<SubmitState>("idle");
  const [submitResult, setSubmitResult] = useState<{ mode: "live" | "demo" } | null>(null);
  const [selectedService, setSelectedService] = useState("");
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const prevStepRef = useRef<FormStep>(1);
  const initialStepRef = useRef(true);

  const [minDate] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate()
    ).padStart(2, "0")}`;
  });

  /* ---------- helpers ---------- */
  function updateField<K extends keyof EnquiryData>(name: K, value: EnquiryData[K]) {
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  function fieldError(name: string): string | null {
    switch (name) {
      case "service":
        return formData.service ? null : "Choose a makeup service.";
      case "date":
        if (!formData.date) return "Choose an event date.";
        return formData.date < minDate ? "Choose a date from today onwards." : null;
      case "location":
        return formData.location.trim() ? null : "Enter the event location.";
      case "partySize":
        return formData.partySize ? null : "Choose the number of people.";
      case "name":
        return formData.name.trim() ? null : "Enter your full name.";
      case "email":
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)
          ? null
          : "Enter a valid email address.";
      case "phone":
        return formData.phone.trim() ? null : "Enter a phone number.";
      case "contactMethod":
        return formData.contactMethod ? null : "Choose a preferred contact method.";
      case "privacy":
        return formData.privacy ? null : "Acknowledge the privacy note to continue.";
      default:
        return null;
    }
  }

  function validateStep(stepNumber: FormStep): string | null {
    if (stepNumber === 1) {
      for (const f of ["service", "date", "location", "partySize"]) {
        const e = fieldError(f);
        if (e) return e;
      }
    }
    if (stepNumber === 2) {
      for (const f of ["name", "email", "phone", "contactMethod"]) {
        const e = fieldError(f);
        if (e) return e;
      }
    }
    if (stepNumber === 3) {
      const e = fieldError("privacy");
      if (e) return e;
    }
    return null;
  }

  function formatDate(dateStr: string): string {
    if (!dateStr) return "Not set";
    try {
      return new Intl.DateTimeFormat("en-US", {
        dateStyle: "long",
        timeZone: "UTC",
      }).format(new Date(dateStr + "T00:00:00Z"));
    } catch {
      return dateStr;
    }
  }

  /* ---------- scroll ---------- */
  const scrollToForm = useCallback(() => {
    const el = formSectionRef.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    el.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });
  }, []);

  /* ---------- service selection ---------- */
  function selectService(id: string) {
    setSelectedService(id);
    const svc = SERVICES.find((s) => s.id === id);
    if (svc) setFormData((prev) => ({ ...prev, service: svc.label }));
  }

  function handleServiceSelect(e: ChangeEvent<HTMLSelectElement>) {
    const label = e.target.value;
    setFormData((prev) => ({ ...prev, service: label }));
    const svc = SERVICES.find((s) => s.label === label);
    setSelectedService(svc ? svc.id : "");
  }

  const selectedServiceData = SERVICES.find((s) => s.id === selectedService) ?? null;

  /* ---------- step navigation ---------- */
  function goNext() {
    setShowErrors(true);
    const err = validateStep(step);
    if (err) {
      setFormError(err);
      return;
    }
    setFormError("");
    setShowErrors(false);
    setStep((step + 1) as FormStep);
  }

  function goBack() {
    setFormError("");
    setShowErrors(false);
    setStep((step - 1) as FormStep);
  }

  function editStep(target: FormStep) {
    setShowErrors(false);
    setFormError("");
    setStep(target);
  }

  async function submitCurrentForm() {
    setShowErrors(true);
    const err = validateStep(3);
    if (err) {
      setFormError(err);
      return;
    }
    setFormError("");
    setSubmitState("loading");
    try {
      const result = await submitEnquiry(formData);
      setSubmitResult(result);
      setSubmitState("success");
    } catch (e) {
      setSubmitState("error");
      setFormError(
        e instanceof Error ? e.message : "Something went wrong. Please try again."
      );
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void submitCurrentForm();
  }

  function startNewEnquiry() {
    setFormData(initialFormData);
    setStep(1);
    setSubmitState("idle");
    setSubmitResult(null);
    setFormError("");
    setShowErrors(false);
    setSelectedService("");
    const el = formSectionRef.current;
    if (el) {
      el.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
        block: "start",
      });
    }
  }

  /* ---------- FAQ ---------- */
  function toggleFaq(index: number) {
    setOpenFaq((prev) => (prev === index ? null : index));
  }

  /* ---------- motion hook ---------- */
  useContactMotion(rootRef, headerRef);

  /* ---------- step transition animation ---------- */
  useEffect(() => {
    if (initialStepRef.current) {
      initialStepRef.current = false;
      prevStepRef.current = step;
      return;
    }
    const panel = rootRef.current?.querySelector<HTMLElement>(
      `.contact-step-panel[data-step="${step}"]`
    );
    if (!panel) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const direction = step > prevStepRef.current ? 1 : -1;
    prevStepRef.current = step;

    gsap.fromTo(
      panel,
      { opacity: 0, x: 24 * direction },
      {
        opacity: 1,
        x: 0,
        duration: 0.5,
        ease: "power3.out",
        clearProps: "transform,opacity",
      }
    );

    const fields = panel.querySelectorAll<HTMLElement>(".contact-field");
    if (fields.length) {
      gsap.fromTo(
        fields,
        { opacity: 0, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: 0.4,
          stagger: 0.05,
          delay: 0.08,
          ease: "power2.out",
          clearProps: "opacity,transform",
        }
      );
    }
  }, [step]);

  /* ---------- progress bar ---------- */
  useEffect(() => {
    if (!progressRef.current) return;
    const width = `${(step / 3) * 100}%`;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      progressRef.current.style.width = width;
      return;
    }
    gsap.to(progressRef.current, { width, duration: 0.5, ease: "power3.out" });
  }, [step]);

  /* ---------- service preview crossfade ---------- */
  useEffect(() => {
    if (!selectedService || !previewImageRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(
      previewImageRef.current,
      { opacity: 0, scale: 1.04 },
      {
        opacity: 1,
        scale: 1,
        duration: 0.55,
        ease: "expo.out",
        clearProps: "transform,opacity",
      }
    );
  }, [selectedService]);

  /* ---------- checkmark reveal ---------- */
  useEffect(() => {
    if (!selectedService) return;
    const el = rootRef.current?.querySelector<HTMLElement>(
      `[data-checkmark="${selectedService}"]`
    );
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(
      el,
      { scale: 0.5, opacity: 0 },
      {
        scale: 1,
        opacity: 1,
        duration: 0.35,
        ease: "back.out(2)",
        clearProps: "transform,opacity",
      }
    );
  }, [selectedService]);

  /* ---------- FAQ accordion animation ---------- */
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    faqPanelRefs.current.forEach((panel, i) => {
      if (!panel) return;
      const isOpen = i === openFaq;

      if (reduced) {
        panel.style.height = isOpen ? "auto" : "0px";
        return;
      }

      gsap.killTweensOf(panel);
      if (isOpen) {
        const targetH = panel.scrollHeight;
        gsap.fromTo(
          panel,
          { height: panel.offsetHeight },
          {
            height: targetH,
            duration: 0.4,
            ease: "power2.inOut",
            onComplete: () => {
              panel.style.height = "auto";
            },
          }
        );
      } else {
        gsap.to(panel, {
          height: 0,
          duration: 0.35,
          ease: "power2.inOut",
        });
      }
    });

    faqIconRefs.current.forEach((icon, i) => {
      if (!icon) return;
      if (reduced) {
        icon.style.transform = i === openFaq ? "rotate(45deg)" : "rotate(0deg)";
        return;
      }
      gsap.to(icon, {
        rotation: i === openFaq ? 45 : 0,
        duration: 0.3,
        ease: "power2.out",
      });
    });
  }, [openFaq]);

  /* ---------- derived errors ---------- */
  const errors: Partial<Record<string, string | null>> = showErrors
    ? {
        service: fieldError("service"),
        date: fieldError("date"),
        location: fieldError("location"),
        partySize: fieldError("partySize"),
        name: fieldError("name"),
        email: fieldError("email"),
        phone: fieldError("phone"),
        contactMethod: fieldError("contactMethod"),
        privacy: fieldError("privacy"),
      }
    : {};

  /* ---------- JSX ---------- */
  return (
    <div
      ref={rootRef}
      className="contact-page min-h-screen overflow-x-clip bg-[#faf7f0] [font-family:var(--sans)] text-base leading-[1.65] tracking-[-.012em] text-[#18232c] [--artist-header-height:120px]"
    >
      <style>{residualStyles}</style>

      <a
        className="skip fixed -top-[100px] left-[15px] z-[100] bg-[#faf7f0] p-3 focus:top-[15px]"
        href="#main"
      >
        Skip to content
      </a>

      <Header ref={headerRef} onEnquire={scrollToForm} />

      <main id="main" tabIndex={-1} className="contact-page-main block">
        {/* ============ SECTION 02 — HERO ============ */}
        <section
          className="contact-hero bg-[#101c2a] px-[clamp(22px,5.5vw,96px)] pt-[calc(var(--artist-header-space,120px)_+_clamp(55px,6.2vw,96px))] pb-[clamp(76px,7.5vw,112px)] text-[#f7f3eb]"
          aria-labelledby="contact-title"
        >
          <div className="contact-hero-inner mx-auto grid w-full max-w-[1400px] grid-cols-[minmax(0,1.04fr)_minmax(0,.96fr)] items-center gap-[clamp(42px,5.5vw,88px)]">
            <div className="min-w-0">
              <p
                data-contact-hero="kicker"
                className="artist-kicker m-0 mb-[clamp(22px,2.5vw,38px)] text-[13px] font-semibold uppercase leading-[1.5] tracking-[.1em] text-[#e0c795]"
              >
                Contact Lash Makeup Studios
              </p>

              <h1
                id="contact-title"
                className="m-0 text-[clamp(72px,9.4vw,142px)] font-normal leading-[.98] tracking-[-.057em] [font-family:var(--serif)]"
              >
                <span className="contact-title-line block overflow-hidden [padding:.025em_0_.075em]">
                  <span className="block leading-[1.06]">Let&rsquo;s create</span>
                </span>{" "}
                <span className="contact-title-line block overflow-hidden [padding:.025em_0_.075em]">
                  <em className="block italic font-normal leading-[1.06] text-[#e0c795]">
                    something beautiful.
                  </em>
                </span>
              </h1>

              <p
                data-contact-hero="lede"
                className="contact-hero-lede m-0 mt-[clamp(22px,2.5vw,36px)] max-w-[480px] text-[clamp(17px,1.7vw,23px)] leading-[1.55] text-[#eee6da]"
              >
                Tell us about your occasion, your vision and the look you have in mind.
              </p>

              <p
                data-contact-hero="location"
                className="artist-location m-0 mt-3 text-sm leading-[1.65] text-[#c7c7be]"
              >
                Dallas–Fort Worth, Texas.
              </p>

              <div
                data-contact-hero="cta"
                className="contact-hero-cta mt-[clamp(20px,2.6vw,32px)] flex flex-wrap items-center gap-x-5 gap-y-3"
              >
                <button
                  type="button"
                  onClick={scrollToForm}
                  className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-[2px] bg-[#dfc28b] px-6 py-3 text-sm font-bold text-[#13202a] transition-colors hover:bg-[#f1d6a5]"
                >
                  Start your enquiry
                  <span
                    aria-hidden="true"
                    className="contact-cta-arrow inline-block text-lg"
                  >
                    →
                  </span>
                </button>
              </div>
            </div>

            <figure className="m-0 w-full min-w-0">
              <div className="artist-image-mask relative isolate aspect-[4/4.65] max-h-[620px] overflow-hidden bg-[#3e3632]">
                <div className="contact-hero-photo absolute -inset-[14px] [transform:translate3d(0,var(--portrait-shift,0px),0)_scale(1.025)]">
                  <Image
                    src="/assets/about-v24/3a5a4d7a8a44.jpg"
                    alt="Illustrative editorial makeup photography"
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
                Illustrative concept photography.
              </figcaption>
            </figure>
          </div>
        </section>

        {/* ============ SECTION 03 — CONTACT INFORMATION ============ */}
        <section
          className="contact-info contact-section bg-[#f7f3eb] px-[clamp(22px,5.5vw,96px)] py-[clamp(72px,8vw,124px)] text-[#242b2e]"
          aria-labelledby="contact-info-title"
        >
          <div className="mx-auto grid w-full max-w-[1400px] grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] items-start gap-[clamp(42px,5.5vw,88px)] max-[850px]:grid-cols-1">
            <div data-contact-reveal="" className="min-w-0">
              <p className="m-0 mb-5 text-xs font-bold uppercase tracking-[.12em] text-[#713c3e]">
                Studio details
              </p>
              <h2
                id="contact-info-title"
                className="m-0 mb-[clamp(24px,3vw,40px)] text-[clamp(58px,6vw,94px)] font-normal leading-[1.06] tracking-[-.05em] [font-family:var(--serif)]"
              >
                <span className="contact-title-line block overflow-hidden [padding:.015em_0_.065em]">
                  <span className="block leading-[1.06]">Reach the</span>
                </span>
                <span className="contact-title-line block overflow-hidden [padding:.015em_0_.065em]">
                  <em className="block italic font-normal leading-[1.06] text-[#77383b]">
                    studio.
                  </em>
                </span>
              </h2>
              <p className="m-0 max-w-[420px] text-base leading-[1.75] text-[#555957]">
                Send an enquiry and the studio will reply with availability, pricing
                and next steps.
              </p>
            </div>

            <dl className="m-0 w-full min-w-0">
              <div className="contact-info-row relative grid grid-cols-[140px_minmax(0,1fr)] gap-6 py-5 max-[850px]:grid-cols-1 max-[850px]:gap-1">
                <span
                  data-contact-divider
                  className="absolute left-0 right-0 top-0 h-px origin-left bg-[#cfc5b7]"
                  aria-hidden="true"
                />
                <dt className="m-0 text-xs font-bold uppercase tracking-[.1em] text-[#713c3e]">
                  Service area
                </dt>
                <dd className="m-0 text-base leading-[1.7] text-[#242b2e]">
                  {STUDIO.serviceArea}
                </dd>
              </div>

              {STUDIO.email && (
                <div className="contact-info-row relative grid grid-cols-[140px_minmax(0,1fr)] gap-6 py-5 max-[850px]:grid-cols-1 max-[850px]:gap-1">
                  <span
                    data-contact-divider
                    className="absolute left-0 right-0 top-0 h-px origin-left bg-[#cfc5b7]"
                    aria-hidden="true"
                  />
                  <dt className="m-0 text-xs font-bold uppercase tracking-[.1em] text-[#713c3e]">
                    Email
                  </dt>
                  <dd className="m-0 text-base leading-[1.7]">
                    <a
                      href={`mailto:${STUDIO.email}`}
                      className="text-link inline-flex min-h-[44px] items-center border-b border-[#8d5654] text-[#77383b]"
                    >
                      {STUDIO.email}
                    </a>
                  </dd>
                </div>
              )}

              {STUDIO.phone && (
                <div className="contact-info-row relative grid grid-cols-[140px_minmax(0,1fr)] gap-6 py-5 max-[850px]:grid-cols-1 max-[850px]:gap-1">
                  <span
                    data-contact-divider
                    className="absolute left-0 right-0 top-0 h-px origin-left bg-[#cfc5b7]"
                    aria-hidden="true"
                  />
                  <dt className="m-0 text-xs font-bold uppercase tracking-[.1em] text-[#713c3e]">
                    Phone
                  </dt>
                  <dd className="m-0 text-base leading-[1.7]">
                    <a
                      href={`tel:${STUDIO.phone.replace(/[^\d+]/g, "")}`}
                      className="text-link inline-flex min-h-[44px] items-center border-b border-[#8d5654] text-[#77383b]"
                    >
                      {STUDIO.phone}
                    </a>
                  </dd>
                </div>
              )}

              {STUDIO.hours && (
                <div className="contact-info-row relative grid grid-cols-[140px_minmax(0,1fr)] gap-6 py-5 max-[850px]:grid-cols-1 max-[850px]:gap-1">
                  <span
                    data-contact-divider
                    className="absolute left-0 right-0 top-0 h-px origin-left bg-[#cfc5b7]"
                    aria-hidden="true"
                  />
                  <dt className="m-0 text-xs font-bold uppercase tracking-[.1em] text-[#713c3e]">
                    Hours
                  </dt>
                  <dd className="m-0 text-base leading-[1.7] text-[#242b2e]">
                    {STUDIO.hours}
                  </dd>
                </div>
              )}

              {STUDIO.socials.length > 0 && (
                <div className="contact-info-row relative grid grid-cols-[140px_minmax(0,1fr)] gap-6 py-5 max-[850px]:grid-cols-1 max-[850px]:gap-1">
                  <span
                    data-contact-divider
                    className="absolute left-0 right-0 top-0 h-px origin-left bg-[#cfc5b7]"
                    aria-hidden="true"
                  />
                  <dt className="m-0 text-xs font-bold uppercase tracking-[.1em] text-[#713c3e]">
                    Social
                  </dt>
                  <dd className="m-0 flex flex-wrap gap-x-6 gap-y-2">
                    {STUDIO.socials.map((s) => (
                      <a
                        key={s.href}
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-link inline-flex min-h-[44px] items-center border-b border-[#8d5654] text-[#77383b]"
                      >
                        {s.label}
                      </a>
                    ))}
                  </dd>
                </div>
              )}

              {!STUDIO.email && !STUDIO.phone && !STUDIO.hours && (
                <div className="contact-info-row relative grid grid-cols-[140px_minmax(0,1fr)] gap-6 py-5 max-[850px]:grid-cols-1 max-[850px]:gap-1">
                  <span
                    data-contact-divider
                    className="absolute left-0 right-0 top-0 h-px origin-left bg-[#cfc5b7]"
                    aria-hidden="true"
                  />
                  <dt className="m-0 text-xs font-bold uppercase tracking-[.1em] text-[#713c3e]">
                    Direct lines
                  </dt>
                  <dd className="m-0 text-base leading-[1.7] text-[#555957]">
                    Direct contact details are being finalised. Send an enquiry below
                    and the studio will reply directly.
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </section>

        {/* ============ SECTION 04 — SERVICE SELECTION ============ */}
        <section
          className="contact-services contact-section bg-[#e7ddcf] px-[clamp(22px,5.5vw,96px)] py-[clamp(72px,8vw,124px)] text-[#242b2e]"
          aria-labelledby="contact-services-title"
        >
          <div className="mx-auto w-full max-w-[1400px]">
            <h2
              id="contact-services-title"
              data-contact-reveal=""
              className="m-0 mb-[clamp(24px,3vw,40px)] text-[clamp(58px,6vw,94px)] font-normal leading-[1.06] tracking-[-.05em] [font-family:var(--serif)]"
            >
              <span className="contact-title-line block overflow-hidden [padding:.015em_0_.065em]">
                <span className="block leading-[1.06]">What are you</span>
              </span>
              <span className="contact-title-line block overflow-hidden [padding:.015em_0_.065em]">
                <em className="block italic font-normal leading-[1.06] text-[#77383b]">
                  planning?
                </em>
              </span>
            </h2>

            <div className="contact-services-layout grid grid-cols-[minmax(0,1.2fr)_minmax(0,.8fr)] items-start gap-[clamp(32px,5vw,64px)]">
              <fieldset className="m-0 border-0 p-0">
                <legend className="sr-only">Choose a makeup service</legend>
                <div role="radiogroup" aria-label="Service options">
                  {SERVICES.map((svc, i) => {
                    const isSelected = selectedService === svc.id;
                    return (
                      <label
                        key={svc.id}
                        data-contact-reveal=""
                        className={`contact-service-option ${
                          isSelected ? "is-selected" : ""
                        } relative flex cursor-pointer items-center gap-4 border-b border-[#cfc5b7] px-3 py-5`}
                      >
                        <input
                          type="radio"
                          name="selectedService"
                          value={svc.id}
                          checked={isSelected}
                          onChange={() => selectService(svc.id)}
                          className="sr-only"
                        />
                        <span
                          className="w-7 text-xs font-bold tracking-[.08em] text-[#8d7f6e]"
                          aria-hidden="true"
                        >
                          0{i + 1}
                        </span>
                        <span className="flex-1 text-[clamp(17px,1.8vw,22px)] leading-[1.3] text-[#242b2e]">
                          {svc.label}
                        </span>
                        <span
                          data-checkmark={svc.id}
                          className={`checkmark grid h-7 w-7 flex-none place-items-center rounded-full border border-[#77383b] text-sm text-[#77383b] ${
                            isSelected ? "" : "sr-only"
                          }`}
                          aria-hidden="true"
                        >
                          ✓
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <div className="contact-service-preview w-full min-w-0">
                <div
                  ref={previewImageRef}
                  className="relative aspect-[4/5] overflow-hidden bg-[#d4c4b3]"
                >
                  {selectedServiceData ? (
                    <Image
                      key={selectedServiceData.id}
                      src={selectedServiceData.image}
                      alt=""
                      fill
                      sizes="(max-width: 850px) 90vw, (max-width: 1600px) 32vw, 420px"
                      loading="lazy"
                      className="object-cover object-center"
                    />
                  ) : (
                    <div className="absolute inset-0 grid place-items-center text-[#8d7f6e]">
                      <p className="px-4 text-center text-sm">
                        Select a service to preview
                      </p>
                    </div>
                  )}
                </div>
                <p className="m-0 mt-3 text-[11px] leading-[1.55] text-[#64615c]">
                  {selectedServiceData
                    ? selectedServiceData.caption
                    : "Illustrative concept photography."}
                </p>
              </div>
            </div>

            <div className="mt-[clamp(32px,4vw,48px)] flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={scrollToForm}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 border border-[#18232c] bg-[#18232c] px-6 py-3 text-sm text-white transition-colors hover:bg-[#2b3440]"
              >
                Continue to enquiry
                <span aria-hidden="true">→</span>
              </button>
              <span className="text-xs text-[#5d554d]">
                Optional — you can also choose inside the form.
              </span>
            </div>
          </div>
        </section>

        {/* ============ SECTION 05 — MAIN BOOKING FORM ============ */}
        <section
          ref={formSectionRef}
          id="contact-form"
          tabIndex={-1}
          className="contact-form contact-section scroll-mt-[calc(var(--artist-header-height,120px)_+_22px)] bg-[#f7f3eb] px-[clamp(22px,5.5vw,96px)] py-[clamp(72px,8vw,124px)] text-[#242b2e]"
          aria-labelledby="contact-form-title"
        >
          <div className="mx-auto w-full max-w-[900px]">
            <p className="m-0 mb-5 text-xs font-bold uppercase tracking-[.12em] text-[#713c3e]">
              Enquiry
            </p>
            <h2
              id="contact-form-title"
              tabIndex={-1}
              data-contact-reveal=""
              className="m-0 mb-[clamp(24px,3vw,40px)] text-[clamp(58px,6vw,94px)] font-normal leading-[1.06] tracking-[-.05em] outline-none [font-family:var(--serif)]"
            >
              <span className="contact-title-line block overflow-hidden [padding:.015em_0_.065em]">
                <span className="block leading-[1.06]">Tell us about</span>
              </span>
              <span className="contact-title-line block overflow-hidden [padding:.015em_0_.065em]">
                <em className="block italic font-normal leading-[1.06] text-[#77383b]">
                  your occasion.
                </em>
              </span>
            </h2>

            {/* Progress */}
            <div className="mb-8">
              <p
                className="m-0 mb-3 text-xs font-semibold text-[#625c57]"
                aria-live="polite"
              >
                {submitState === "success" ? "Enquiry complete" : `Step ${step} of 3`}
              </p>
              <div className="relative h-px w-full bg-[#d5cbbd]" aria-hidden="true">
                <div
                  ref={progressRef}
                  className="absolute left-0 top-0 h-px bg-[#77383b]"
                  style={{ width: "33.333%" }}
                />
              </div>
            </div>

            {formError && submitState !== "success" && (
              <div
                role="alert"
                className="mb-6 border-l-2 border-[#9c4343] bg-[#f5e5df] p-4 text-sm text-[#77383b]"
              >
                {formError}
              </div>
            )}

            {submitState === "success" && submitResult ? (
              <div role="status" aria-live="polite" className="text-center">
                <div
                  aria-hidden="true"
                  className="mx-auto mb-4 grid h-[52px] w-[52px] place-items-center rounded-full border border-[#49765a] text-[28px] text-[#49765a]"
                >
                  ✓
                </div>
                <h3 className="m-0 text-[29px] font-normal [font-family:var(--serif)]">
                  {submitResult.mode === "live"
                    ? "Your enquiry has been sent."
                    : "Preview complete."}
                </h3>
                <p className="mx-auto my-4 max-w-[460px] text-sm leading-[1.7] text-[#625c57]">
                  {submitResult.mode === "live"
                    ? "The studio will be in touch by your preferred contact method."
                    : "This is a demonstration — no enquiry has been transmitted. When a backend is connected, this submission will reach the studio."}
                </p>

                <dl className="m-0 mx-auto max-w-[520px] border border-[#d4c7b6] p-[15px] text-left">
                  {(
                    [
                      ["Service", formData.service || "Not set"],
                      ["Event date", formatDate(formData.date)],
                      ["Location", formData.location || "Not set"],
                      ["Party size", formData.partySize || "Not set"],
                      ["Name", formData.name || "Not set"],
                      ["Email", formData.email || "Not set"],
                    ] as [string, string][]
                  ).map(([label, value]) => (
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
                  type="button"
                  onClick={startNewEnquiry}
                  className="mt-6 inline-flex min-h-[48px] w-full items-center justify-center border border-[#18232c] bg-[#18232c] px-5 py-[13px] text-sm text-white transition-colors duration-300"
                >
                  Start another enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                {/* ---------- STEP 1 ---------- */}
                {step === 1 && (
                  <fieldset
                    className="contact-step-panel m-0 grid gap-[18px] border-0 p-0"
                    data-step="1"
                  >
                    <legend className="mb-[10px] p-0 text-[21px] font-bold leading-[1.02] tracking-[-.035em] [font-family:var(--serif)]">
                      Your occasion
                    </legend>

                    <label className="contact-field grid gap-[5px] text-sm font-bold">
                      Makeup service <span aria-hidden="true">*</span>
                      <select
                        name="service"
                        value={formData.service}
                        onChange={handleServiceSelect}
                        required
                        aria-invalid={errors.service ? "true" : undefined}
                        aria-describedby={errors.service ? "service-error" : undefined}
                        className="min-h-[44px] w-full min-w-0 rounded-[2px] border border-[#d5cbbd] bg-white px-3 py-[11px] text-base text-[#18232c]"
                      >
                        <option value="">Select a service</option>
                        {SERVICES.map((s) => (
                          <option key={s.id} value={s.label}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                      {errors.service && (
                        <p
                          id="service-error"
                          role="alert"
                          className="mt-1 text-xs text-[#9c4343]"
                        >
                          {errors.service}
                        </p>
                      )}
                    </label>

                    <label className="contact-field grid gap-[5px] text-sm font-bold">
                      Event date <span aria-hidden="true">*</span>
                      <input
                        min={minDate}
                        name="date"
                        type="date"
                        value={formData.date}
                        onChange={(e) => updateField("date", e.target.value)}
                        required
                        aria-invalid={errors.date ? "true" : undefined}
                        aria-describedby={errors.date ? "date-error" : undefined}
                        className="min-h-[44px] w-full min-w-0 rounded-[2px] border border-[#d5cbbd] bg-white px-3 py-[11px] text-base text-[#18232c]"
                      />
                      {errors.date && (
                        <p
                          id="date-error"
                          role="alert"
                          className="mt-1 text-xs text-[#9c4343]"
                        >
                          {errors.date}
                        </p>
                      )}
                    </label>

                    <label className="contact-field grid gap-[5px] text-sm font-bold">
                      Event location <span aria-hidden="true">*</span>
                      <input
                        name="location"
                        pattern=".*\S.*"
                        title="Enter a city or venue, not only spaces."
                        placeholder="City or venue"
                        value={formData.location}
                        onChange={(e) => updateField("location", e.target.value)}
                        required
                        maxLength={120}
                        aria-invalid={errors.location ? "true" : undefined}
                        aria-describedby={errors.location ? "location-error" : undefined}
                        className="min-h-[44px] w-full min-w-0 rounded-[2px] border border-[#d5cbbd] bg-white px-3 py-[11px] text-base text-[#18232c]"
                      />
                      {errors.location && (
                        <p
                          id="location-error"
                          role="alert"
                          className="mt-1 text-xs text-[#9c4343]"
                        >
                          {errors.location}
                        </p>
                      )}
                    </label>

                    <label className="contact-field grid gap-[5px] text-sm font-bold">
                      Number of people <span aria-hidden="true">*</span>
                      <select
                        name="partySize"
                        value={formData.partySize}
                        onChange={(e) => updateField("partySize", e.target.value)}
                        required
                        aria-invalid={errors.partySize ? "true" : undefined}
                        aria-describedby={
                          errors.partySize ? "partySize-error" : undefined
                        }
                        className="min-h-[44px] w-full min-w-0 rounded-[2px] border border-[#d5cbbd] bg-white px-3 py-[11px] text-base text-[#18232c]"
                      >
                        <option value="1">Just me</option>
                        <option value="2-3">2–3 people</option>
                        <option value="4-6">4–6 people</option>
                        <option value="7+">7+ people</option>
                      </select>
                      {errors.partySize && (
                        <p
                          id="partySize-error"
                          role="alert"
                          className="mt-1 text-xs text-[#9c4343]"
                        >
                          {errors.partySize}
                        </p>
                      )}
                    </label>

                    <label className="contact-field grid gap-[5px] text-sm font-bold">
                      Preferred consultation or appointment time (optional)
                      <input
                        name="preferredTime"
                        type="text"
                        placeholder="e.g. Morning, or a specific date/time"
                        value={formData.preferredTime}
                        onChange={(e) => updateField("preferredTime", e.target.value)}
                        maxLength={120}
                        className="min-h-[44px] w-full min-w-0 rounded-[2px] border border-[#d5cbbd] bg-white px-3 py-[11px] text-base text-[#18232c]"
                      />
                    </label>
                  </fieldset>
                )}

                {/* ---------- STEP 2 ---------- */}
                {step === 2 && (
                  <fieldset
                    className="contact-step-panel m-0 grid gap-[18px] border-0 p-0"
                    data-step="2"
                  >
                    <legend className="mb-[10px] p-0 text-[21px] font-bold leading-[1.02] tracking-[-.035em] [font-family:var(--serif)]">
                      Your details
                    </legend>

                    <label className="contact-field grid gap-[5px] text-sm font-bold">
                      Full name <span aria-hidden="true">*</span>
                      <input
                        name="name"
                        autoComplete="name"
                        pattern=".*\S.*"
                        title="Enter your full name, not only spaces."
                        placeholder="Your full name"
                        value={formData.name}
                        onChange={(e) => updateField("name", e.target.value)}
                        required
                        maxLength={80}
                        aria-invalid={errors.name ? "true" : undefined}
                        aria-describedby={errors.name ? "name-error" : undefined}
                        className="min-h-[44px] w-full min-w-0 rounded-[2px] border border-[#d5cbbd] bg-white px-3 py-[11px] text-base text-[#18232c]"
                      />
                      {errors.name && (
                        <p
                          id="name-error"
                          role="alert"
                          className="mt-1 text-xs text-[#9c4343]"
                        >
                          {errors.name}
                        </p>
                      )}
                    </label>

                    <label className="contact-field grid gap-[5px] text-sm font-bold">
                      Email address <span aria-hidden="true">*</span>
                      <input
                        name="email"
                        type="email"
                        autoComplete="email"
                        inputMode="email"
                        placeholder="you@example.com"
                        value={formData.email}
                        onChange={(e) => updateField("email", e.target.value)}
                        required
                        maxLength={120}
                        aria-invalid={errors.email ? "true" : undefined}
                        aria-describedby={errors.email ? "email-error" : undefined}
                        className="min-h-[44px] w-full min-w-0 rounded-[2px] border border-[#d5cbbd] bg-white px-3 py-[11px] text-base text-[#18232c]"
                      />
                      {errors.email && (
                        <p
                          id="email-error"
                          role="alert"
                          className="mt-1 text-xs text-[#9c4343]"
                        >
                          {errors.email}
                        </p>
                      )}
                    </label>

                    <label className="contact-field grid gap-[5px] text-sm font-bold">
                      Phone number <span aria-hidden="true">*</span>
                      <input
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        inputMode="tel"
                        placeholder="+1 (555) 000-0000"
                        value={formData.phone}
                        onChange={(e) => updateField("phone", e.target.value)}
                        required
                        maxLength={40}
                        aria-invalid={errors.phone ? "true" : undefined}
                        aria-describedby={errors.phone ? "phone-error" : undefined}
                        className="min-h-[44px] w-full min-w-0 rounded-[2px] border border-[#d5cbbd] bg-white px-3 py-[11px] text-base text-[#18232c]"
                      />
                      {errors.phone && (
                        <p
                          id="phone-error"
                          role="alert"
                          className="mt-1 text-xs text-[#9c4343]"
                        >
                          {errors.phone}
                        </p>
                      )}
                    </label>

                    <fieldset className="contact-field m-0 grid gap-[8px] border-0 p-0">
                      <legend className="p-0 text-sm font-bold">
                        Preferred contact method <span aria-hidden="true">*</span>
                      </legend>
                      <div className="flex flex-wrap gap-6">
                        {(["Email", "Phone", "Text message"] as const).map((method) => (
                          <label
                            key={method}
                            className="flex min-h-[44px] cursor-pointer items-center gap-2 text-sm font-normal"
                          >
                            <input
                              type="radio"
                              name="contactMethod"
                              value={method}
                              checked={formData.contactMethod === method}
                              onChange={() => updateField("contactMethod", method)}
                              className="h-[18px] w-[18px] accent-[#18232c]"
                            />
                            {method}
                          </label>
                        ))}
                      </div>
                      {errors.contactMethod && (
                        <p
                          id="contactMethod-error"
                          role="alert"
                          className="mt-1 text-xs text-[#9c4343]"
                        >
                          {errors.contactMethod}
                        </p>
                      )}
                    </fieldset>

                    <label className="contact-field grid gap-[5px] text-sm font-bold">
                      Wedding venue or production location
                      <input
                        name="venue"
                        type="text"
                        placeholder="Venue name, or production location"
                        value={formData.venue}
                        onChange={(e) => updateField("venue", e.target.value)}
                        maxLength={160}
                        className="min-h-[44px] w-full min-w-0 rounded-[2px] border border-[#d5cbbd] bg-white px-3 py-[11px] text-base text-[#18232c]"
                      />
                    </label>
                  </fieldset>
                )}

                {/* ---------- STEP 3 ---------- */}
                {step === 3 && (
                  <fieldset
                    className="contact-step-panel m-0 grid gap-[18px] border-0 p-0"
                    data-step="3"
                  >
                    <legend className="mb-[10px] p-0 text-[21px] font-bold leading-[1.02] tracking-[-.035em] [font-family:var(--serif)]">
                      Your vision
                    </legend>

                    <label className="contact-field grid gap-[5px] text-sm font-bold">
                      Makeup inspiration
                      <textarea
                        name="inspiration"
                        placeholder="Colours, references, looks you love…"
                        rows={3}
                        value={formData.inspiration}
                        onChange={(e) => updateField("inspiration", e.target.value)}
                        maxLength={500}
                        className="min-h-[44px] w-full min-w-0 resize-y rounded-[2px] border border-[#d5cbbd] bg-white px-3 py-[11px] text-base text-[#18232c]"
                      />
                    </label>

                    <label className="contact-field grid gap-[5px] text-sm font-bold">
                      Preferred style
                      <select
                        name="style"
                        value={formData.style}
                        onChange={(e) => updateField("style", e.target.value)}
                        className="min-h-[44px] w-full min-w-0 rounded-[2px] border border-[#d5cbbd] bg-white px-3 py-[11px] text-base text-[#18232c]"
                      >
                        <option value="">Not sure yet</option>
                        <option value="Natural">Natural</option>
                        <option value="Soft glam">Soft glam</option>
                        <option value="Editorial">Editorial</option>
                        <option value="Classic">Classic</option>
                      </select>
                    </label>

                    <label className="contact-field grid gap-[5px] text-sm font-bold">
                      Additional requirements
                      <textarea
                        name="notes"
                        placeholder="Allergies, sensitivities, timeline notes…"
                        rows={3}
                        value={formData.notes}
                        onChange={(e) => updateField("notes", e.target.value)}
                        maxLength={500}
                        className="min-h-[44px] w-full min-w-0 resize-y rounded-[2px] border border-[#d5cbbd] bg-white px-3 py-[11px] text-base text-[#18232c]"
                      />
                    </label>

                    <label className="contact-field flex items-start gap-[10px] text-sm font-normal">
                      <input
                        name="privacy"
                        type="checkbox"
                        checked={formData.privacy}
                        onChange={(e) => updateField("privacy", e.target.checked)}
                        aria-invalid={errors.privacy ? "true" : undefined}
                        aria-describedby={errors.privacy ? "privacy-error" : undefined}
                        className="mt-[3px] h-[19px] min-h-0 w-[19px] accent-[#18232c]"
                      />
                      <span>
                        I understand my details will be used to respond to this
                        enquiry.
                        {!ENQUIRY_API_ENABLED && (
                          <span className="mt-1 block text-xs text-[#625c57]">
                            This is a demonstration — no data is stored or
                            transmitted.
                          </span>
                        )}
                      </span>
                    </label>
                    {errors.privacy && (
                      <p
                        id="privacy-error"
                        role="alert"
                        className="mt-1 text-xs text-[#9c4343]"
                      >
                        {errors.privacy}
                      </p>
                    )}

                    {/* Review summary */}
                    <div className="contact-field mt-4 border-t border-[#cfc5b7] pt-5">
                      <h3 className="m-0 mb-3 text-base font-bold [font-family:var(--serif)]">
                        Review enquiry details
                      </h3>
                      <dl className="m-0">
                        {(
                          [
                            ["Service", formData.service || "Not set", 1],
                            ["Event date", formatDate(formData.date), 1],
                            ["Location", formData.location || "Not set", 1],
                            ["Party size", formData.partySize || "Not set", 1],
                            ["Preferred time", formData.preferredTime || "Flexible", 1],
                            ["Full name", formData.name || "Not set", 2],
                            ["Email", formData.email || "Not set", 2],
                            ["Phone", formData.phone || "Not set", 2],
                            ["Contact method", formData.contactMethod || "Not set", 2],
                            ["Venue", formData.venue || "Not provided", 2],
                            ["Inspiration", formData.inspiration || "Not provided", 3],
                            ["Style", formData.style || "Not specified", 3],
                            ["Notes", formData.notes || "None", 3],
                          ] as [string, string, FormStep][]
                        ).map(([label, value, targetStep]) => (
                          <div
                            key={label}
                            className="flex items-start justify-between gap-4 border-b border-[#d5cbbd] py-3"
                          >
                            <dt className="text-sm text-[#625c57]">{label}</dt>
                            <dd className="m-0 flex items-center gap-3 text-right text-sm font-semibold">
                              <span className="[overflow-wrap:anywhere]">{value}</span>
                              {targetStep !== 3 && (
                                <button
                                  type="button"
                                  onClick={() => editStep(targetStep)}
                                  className="text-xs font-normal text-[#77383b] underline underline-offset-2"
                                >
                                  Edit
                                </button>
                              )}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  </fieldset>
                )}

                {/* ---------- NAVIGATION ---------- */}
                <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                  {step > 1 ? (
                    <button
                      type="button"
                      onClick={goBack}
                      className="inline-flex min-h-[48px] items-center justify-center border border-[#18232c] bg-transparent px-5 py-[13px] text-sm text-[#18232c] transition-colors duration-300 hover:bg-[#e7ddcf]"
                    >
                      Previous
                    </button>
                  ) : (
                    <span />
                  )}

                  {step < 3 ? (
                    <button
                      type="button"
                      onClick={goNext}
                      className="inline-flex min-h-[48px] items-center justify-center border border-[#18232c] bg-[#18232c] px-6 py-[13px] text-sm text-white transition-colors duration-300 hover:bg-[#2b3440]"
                    >
                      Next
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={submitState === "loading"}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 border border-[#18232c] bg-[#18232c] px-6 py-[13px] text-sm text-white transition-colors duration-300 hover:bg-[#2b3440] disabled:opacity-70"
                    >
                      {submitState === "loading" && (
                        <span
                          className="contact-spinner"
                          aria-hidden="true"
                        />
                      )}
                      {submitState === "loading"
                        ? "Sending…"
                        : submitState === "error"
                        ? "Try again"
                        : "Send enquiry"}
                    </button>
                  )}
                </div>
              </form>
            )}
          </div>
        </section>

        {/* ============ SECTION 06 — LOCATION ============ */}
        <section
          className="contact-location contact-section bg-[#e7ddcf] px-[clamp(22px,5.5vw,96px)] py-[clamp(72px,8vw,124px)] text-[#242b2e]"
          aria-labelledby="contact-location-title"
        >
          <div className="mx-auto grid w-full max-w-[1400px] grid-cols-[minmax(0,.85fr)_minmax(0,1.15fr)] items-center gap-[clamp(42px,5.5vw,88px)] max-[850px]:grid-cols-1">
            <div data-contact-reveal="" className="min-w-0">
              <p className="m-0 mb-5 text-xs font-bold uppercase tracking-[.12em] text-[#713c3e]">
                Service area
              </p>
              <h2
                id="contact-location-title"
                className="m-0 mb-[clamp(24px,3vw,40px)] text-[clamp(58px,6vw,94px)] font-normal leading-[1.06] tracking-[-.05em] [font-family:var(--serif)]"
              >
                <span className="contact-title-line block overflow-hidden [padding:.015em_0_.065em]">
                  <span className="block leading-[1.06]">Dallas–Fort</span>
                </span>
                <span className="contact-title-line block overflow-hidden [padding:.015em_0_.065em]">
                  <em className="block italic font-normal leading-[1.06] text-[#77383b]">
                    Worth, Texas.
                  </em>
                </span>
              </h2>

              <p className="m-0 mb-4 max-w-[440px] text-base leading-[1.8] text-[#555957]">
                The studio serves Dallas–Fort Worth and surrounding areas.
                Travel beyond that area is arranged case by case.
              </p>

              {STUDIO.address && (
                <p className="m-0 mb-4 max-w-[440px] text-base leading-[1.8] text-[#555957]">
                  {STUDIO.address}
                </p>
              )}

              {STUDIO.address && STUDIO.directionsUrl && (
                <a
                  href={STUDIO.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-link inline-flex min-h-[44px] items-center gap-2 border-b border-[#8d5654] text-sm font-bold text-[#77383b]"
                >
                  Get directions <span aria-hidden="true">→</span>
                </a>
              )}

              {!STUDIO.address && (
                <p className="m-0 max-w-[440px] text-sm leading-[1.7] text-[#64615c]">
                  Studio address is being finalised. Send an enquiry and the studio
                  will share the exact location and travel details.
                </p>
              )}
            </div>

            <figure data-contact-reveal="" className="m-0 w-full min-w-0">
              <div className="contact-mask relative isolate aspect-[5/4] max-h-[530px] overflow-hidden bg-[#cfc0af]">
                <Image
                  src="/assets/about-v24/3b94f4ec0cae.jpg"
                  alt="Illustrative studio or makeup-related photography"
                  fill
                  sizes="(max-width: 850px) 90vw, (max-width: 1600px) 48vw, 700px"
                  loading="lazy"
                  className="object-cover object-center"
                />
                <div className="artist-curtain" aria-hidden="true" />
              </div>
              <figcaption className="mt-3 text-[11px] leading-[1.55] text-[#64615c]">
                Illustrative concept photography.
              </figcaption>
            </figure>
          </div>
        </section>

        {/* ============ SECTION 07 — FAQ ============ */}
        <section
          className="contact-faq contact-section bg-[#f7f3eb] px-[clamp(22px,5.5vw,96px)] py-[clamp(72px,8vw,124px)] text-[#242b2e]"
          aria-labelledby="contact-faq-title"
        >
          <div className="mx-auto w-full max-w-[900px]">
            <p className="m-0 mb-5 text-xs font-bold uppercase tracking-[.12em] text-[#713c3e]">
              Common questions
            </p>
            <h2
              id="contact-faq-title"
              data-contact-reveal=""
              className="m-0 mb-[clamp(24px,3vw,40px)] text-[clamp(58px,6vw,94px)] font-normal leading-[1.06] tracking-[-.05em] [font-family:var(--serif)]"
            >
              <span className="contact-title-line block overflow-hidden [padding:.015em_0_.065em]">
                <span className="block leading-[1.06]">Questions,</span>
              </span>
              <span className="contact-title-line block overflow-hidden [padding:.015em_0_.065em]">
                <em className="block italic font-normal leading-[1.06] text-[#77383b]">
                  answered.
                </em>
              </span>
            </h2>

            <div className="border-t border-[#cfc5b7]">
              {FAQS.map((faq, i) => {
                const isOpen = openFaq === i;
                return (
                  <div key={faq.question} className="border-b border-[#cfc5b7]">
                    <button
                      type="button"
                      onClick={() => toggleFaq(i)}
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${i}`}
                      id={`faq-button-${i}`}
                      className="flex w-full items-center justify-between gap-4 py-5 text-left text-[clamp(17px,1.8vw,22px)] font-normal leading-[1.35] text-[#242b2e]"
                    >
                      <span>{faq.question}</span>
                      <span
                        ref={(el) => {
                          faqIconRefs.current[i] = el;
                        }}
                        aria-hidden="true"
                        className="faq-icon flex-none text-2xl leading-none text-[#77383b]"
                      >
                        +
                      </span>
                    </button>
                    <div
                      ref={(el) => {
                        faqPanelRefs.current[i] = el;
                      }}
                      id={`faq-panel-${i}`}
                      role="region"
                      aria-labelledby={`faq-button-${i}`}
                      className="faq-panel"
                    >
                      <div className="pb-5 pr-8">
                        <p className="m-0 max-w-[620px] text-base leading-[1.75] text-[#555957]">
                          {faq.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ============ SECTION 08 — FINAL CTA ============ */}
        <section
          className="contact-final contact-section bg-[#101c2a] px-[clamp(22px,5.5vw,96px)] py-[clamp(72px,8vw,124px)] text-[#f7f3eb]"
          aria-labelledby="contact-final-title"
        >
          <div className="contact-final-inner mx-auto flex max-w-[1400px] items-center justify-between gap-[clamp(32px,5vw,84px)]">
            <div data-contact-reveal="" className="min-w-0">
              <h2
                id="contact-final-title"
                className="m-0 mb-[22px] text-[clamp(58px,6.6vw,96px)] font-normal leading-[1.05] tracking-[-.055em] [font-family:var(--serif)]"
              >
                <span className="contact-title-line block overflow-hidden [padding:.015em_0_.065em]">
                  <span className="block leading-[1.06]">Your occasion.</span>
                </span>
                <span className="contact-title-line block overflow-hidden [padding:.015em_0_.065em]">
                  <em className="block italic font-normal leading-[1.06] text-[#e0c795]">
                    Your look.
                  </em>
                </span>
              </h2>
              <p className="m-0 max-w-[480px] text-base leading-[1.7] text-[#c7c7be]">
                Share your occasion, date and makeup requirements. The studio will
                reply with availability and next steps.
              </p>
            </div>

            <div className="contact-final-cta flex max-w-full min-w-0 flex-none flex-col items-start gap-[14px]">
              <button
                type="button"
                onClick={scrollToForm}
                data-magnetic
                className="contact-cta relative isolate inline-flex min-h-[52px] items-center justify-center overflow-hidden rounded-[2px] border border-[#dfc28b] bg-[#dfc28b] px-[25px] py-[15px] text-sm font-bold leading-[1.25] text-[#13202a] transition-colors duration-300"
              >
                Start your enquiry
              </button>
              <Link
                href="/gallery"
                className="text-link inline-flex min-h-[44px] items-center border-b border-[#e0c795] text-sm text-[#e0c795]"
              >
                Explore the gallery
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
