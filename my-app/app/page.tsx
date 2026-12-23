"use client";

import {
  useRef,
  useState,
  useEffect,
  type FormEvent,
  type MouseEvent,
} from "react";
import Image from "next/image";
import Header from "./components/header";
import Footer from "./components/footer";
import SeoData from "./components/seo-data";
import { useHomeMotion } from "./home-motion";
import { portfolioLooks } from "./home-content";
import "./home.css";

export default function Home() {
  const rootRef = useRef<HTMLDivElement>(null);
  useHomeMotion(rootRef);

  /* ═══════════════════════════════════════════════════════════════
     ENQUIRY MODAL — same 2-step flow as the About page
     ═══════════════════════════════════════════════════════════════ */
  const [step, setStep] = useState(1);
  const [minDate, setMinDate] = useState("");
  const [summary, setSummary] = useState<[string, string][]>([]);
  const [formMessage, setFormMessage] = useState("");
  const enquiryDialogRef = useRef<HTMLDialogElement>(null);
  const enquiryFormRef = useRef<HTMLFormElement>(null);

  function today() {
    const date = new Date();
    return [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0"),
    ].join("-");
  }

  function resetForm() {
    enquiryFormRef.current?.reset();
    setMinDate(today());
    setStep(1);
    setSummary([]);
    setFormMessage("");
  }

  function openEnquiry(service?: string) {
    const dialog = enquiryDialogRef.current;
    if (!dialog || dialog.open) return; // guard against double-open
    resetForm();
    dialog.showModal();
    if (service && enquiryFormRef.current) {
      const select = enquiryFormRef.current.elements.namedItem(
        "service"
      ) as HTMLSelectElement | null;
      if (select) select.value = service;
    }
    requestAnimationFrame(() => {
      const first = enquiryFormRef.current?.elements.namedItem(
        service ? "date" : "service"
      ) as HTMLElement | null;
      first?.focus();
    });
  }

  function advance() {
    const date = enquiryFormRef.current?.elements.namedItem(
      "date"
    ) as HTMLInputElement | null;
    const currentDate = today();
    if (date?.value && date.value < currentDate) {
      setMinDate(currentDate);
      setFormMessage(
        "The event date must be today or later. Choose a new date."
      );
      date.focus();
      return;
    }
    const fields = enquiryFormRef.current?.querySelectorAll<
      HTMLInputElement | HTMLSelectElement
    >('fieldset[data-step="1"] input, fieldset[data-step="1"] select');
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
    if (step !== 2 || !enquiryFormRef.current?.reportValidity()) return;
    const fields = enquiryFormRef.current.elements;
    const get = (name: string) =>
      (
        fields.namedItem(name) as
          | HTMLInputElement
          | HTMLSelectElement
          | null
      )?.value ?? "";
    const currentDate = today();
    if (!get("date") || get("date") < currentDate) {
      setMinDate(currentDate);
      setFormMessage(
        "The event date must be today or later. Choose a new date."
      );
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

  /* Delegate clicks on [data-enquire] and [data-service] so every
     existing button in the page works without changing markup. */
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    function handleClick(event: globalThis.MouseEvent) {
      const target = event.target as HTMLElement | null;
      if (!target) return;
      const serviceBtn = target.closest<HTMLElement>("[data-service]");
      const enquireBtn = target.closest<HTMLElement>("[data-enquire]");
      if (serviceBtn) {
        openEnquiry(serviceBtn.getAttribute("data-service") || undefined);
      } else if (enquireBtn) {
        openEnquiry();
      }
    }
    root.addEventListener("click", handleClick);
    return () => root.removeEventListener("click", handleClick);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* Focus the right field on step change */
  useEffect(() => {
    if (!enquiryDialogRef.current?.open) return;
    enquiryDialogRef.current.scrollTop = 0;
    if (step === 1)
      (
        enquiryFormRef.current?.elements.namedItem(
          formMessage ? "date" : "service"
        ) as HTMLElement | null
      )?.focus();
    if (step === 2)
      (
        enquiryFormRef.current?.elements.namedItem(
          "name"
        ) as HTMLInputElement | null
      )?.focus();
    if (step === 3)
      rootRef.current
        ?.querySelector<HTMLElement>("#confirmation-title")
        ?.focus();
  }, [step, formMessage]);

  return (
    <div ref={rootRef} className="home-page">
      <SeoData path="/" />
      <a className="skip" href="#main">
        {"Skip to content"}
      </a>
      <Header />
      <main id="main">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-media">
            <div className="hero-fallback"></div>
            <canvas id="hero-shader" aria-hidden="true"></canvas>
            <div className="shade"></div>
          </div>
          <div className="hero-content">
            <h1 id="hero-title">
              <span className="mask-line">
                <span>{"Beauty in"}</span>
              </span>
              <span className="mask-line line-two">
                <span>
                  <em>{"motion."}</em>
                </span>
              </span>
            </h1>
            <div className="hero-sub">
              <p>
                {"Makeup for weddings, editorial shoots and the screen."}
                <br />
                {"Based in Aledo, serving Dallas–Fort Worth."}
              </p>
              <div className="hero-actions">
                <button className="studio-cta magnetic" data-enquire="">
                  {"Request availability"}
                </button>
                <a className="hero-work" href="#portfolio">
                  {"Explore the portfolio"}
                </a>
              </div>
            </div>
          </div>
          <div className="hero-bottom">
            <a href="#artistry" className="scroll-cue">
              <span className="scroll-line"></span>
              {" Discover our services"}
            </a>
            <span className="hero-credit">
              {"Original illustrative campaign image"}
              <br />
              {"Independent concept · Not an official website"}
            </span>
          </div>
        </section>

        <section
          id="intro"
          className="studio-intro"
          aria-labelledby="studio-intro-title"
        >
          <div className="intro-editorial mx-auto max-w-[1600px]">
            <header className="intro-identity">
              <span className="intro-brand">{"Lash Makeup Studios"}</span>
              <div className="intro-location">
                <span>{"Dallas–Fort Worth"}</span>
                <span>{"Bridal · Editorial · Film"}</span>
              </div>
            </header>
            <div className="intro-composition">
              <div className="intro-art">
                <div className="intro-frame">
                  <div
                    className="intro-image photo tile-3"
                    role="img"
                    aria-label="Illustrative bridal makeup portrait"
                  ></div>
                </div>
                <span className="intro-image-credit">
                  {"Illustrative concept photography"}
                </span>
              </div>
              <div className="intro-content">
                <h2
                  id="studio-intro-title"
                  aria-label="Makeup that looks like you."
                >
                  <span className="intro-word-line">
                    <span>{"Makeup that"}</span>
                  </span>
                  <span className="intro-word-line">
                    <span>
                      {"looks like "}
                      <em>{"you."}</em>
                    </span>
                  </span>
                </h2>
                <div className="intro-description">
                  <p>
                    {
                      "From a soft bridal look to a statement editorial, the inspiration starts with your features, your style and the occasion."
                    }
                  </p>
                  <a className="intro-portfolio-link" href="#portfolio">
                    {"Explore our work "}
                    <span className="intro-arrow" aria-hidden="true"></span>
                  </a>
                </div>
              </div>
            </div>
            <div className="intro-reviews">
              <div className="intro-review-score">
                <span className="intro-rating-value">{"5.0"}</span>
                <span className="intro-rating-label">
                  <span
                    className="intro-rating-stars"
                    aria-label="Five out of five stars"
                  >
                    {"★★★★★"}
                  </span>
                  <span>{"Google rating"}</span>
                </span>
              </div>
              <div className="intro-review-count">
                <strong>{"394"}</strong>
                <span>{"public reviews"}</span>
              </div>
              <a
                className="intro-listing"
                href={
                  "https://www.google.com/maps/search/?api=1&query=Lash+Makeup+122+John+St+Aledo+TX"
                }
                target="_blank"
                rel="noopener noreferrer"
              >
                {"View listing "}
                <span className="intro-arrow" aria-hidden="true"></span>
              </a>
            </div>
            <p className="intro-review-note">
              {
                "Public listing figures observed Dec 22, 2026; confirm before official launch."
              }
            </p>
          </div>
        </section>

        <section className="artistry" id="artistry">
          <div className="art-sticky">
            <div
              className="story-image tile-0 photo"
              id="story-photo"
              role="img"
              aria-label="Illustrative bridal makeup portrait"
            ></div>
            <div
              className="story-image story-next photo"
              id="story-next"
            ></div>
            <div className="story-overlay">
              <span>{"CONCEPT IMAGERY"}</span>
              <span id="story-label">{"Bridal beauty"}</span>
            </div>
          </div>
          <div className="art-chapters">
            <article
              className="chapter"
              data-look="0"
              data-name="Bridal beauty"
              data-service-name="Bridal makeup"
            >
              <h2 data-reveal="">{"Bridal makeup"}</h2>
              <p>
                {
                  "A considered look for your wedding day, with bridal trials and wedding-party enquiries discussed individually."
                }
              </p>
              <button data-service="Bridal makeup" className="text-link">
                {"Ask about bridal makeup"}
              </button>
            </article>
            <article
              className="chapter"
              data-look="2"
              data-name={"Editorial & commercial"}
              data-service-name="Editorial / commercial"
            >
              <h2 data-reveal="">
                {"Editorial &"}
                <br />
                {"commercial"}
              </h2>
              <p>
                {
                  "Makeup for photo shoots, editorials and brand campaigns, tailored to the creative direction."
                }
              </p>
              <button
                data-service="Editorial / commercial"
                className="text-link"
              >
                {"Discuss a project"}
              </button>
            </article>
            <article
              className="chapter"
              data-look="4"
              data-name={"Film & television"}
              data-service-name="Film / television"
            >
              <h2 data-reveal="">{"Film & television"}</h2>
              <p>
                {
                  "Professional makeup for film and television productions. Discuss your brief, shoot dates and requirements."
                }
              </p>
              <button data-service="Film / television" className="text-link">
                {"Discuss a production"}
              </button>
            </article>
          </div>
        </section>

        <section
          id="portfolio"
          aria-labelledby="lookbook-title"
          className="relative overflow-hidden bg-[#f7f3eb] py-16 text-[#292522] md:py-28 [font-family:var(--sans)]"
        >
          <div className="mx-auto max-w-[1600px] px-6 md:px-16">
            <div className="grid items-end gap-7 pb-9 lg:grid-cols-[1.5fr_1fr] lg:gap-12 lg:pb-14">
              <h2
                id="lookbook-title"
                className="[font-family:var(--serif)] text-[clamp(70px,11vw,168px)] leading-[0.86] font-normal tracking-[-0.065em]"
              >
                {"\n        The "}
                <em className="block font-normal text-[#77383b]">
                  {"lookbook."}
                </em>
              </h2>
              <div className="max-w-[360px] lg:justify-self-end lg:pb-2">
                <p className="[font-family:var(--serif)] text-3xl leading-tight md:text-4xl">
                  {"A closer look at the art of makeup."}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-[#716760] md:text-base">
                  {"Explore bridal, editorial and on-set looks."}
                </p>
                <p className="mt-3 text-xs leading-relaxed text-[#716760]">
                  {
                    "Illustrative concept imagery, not actual client work."
                  }
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 border-y border-[#292522]/20 py-3">
              <div
                className="flex flex-wrap items-center gap-x-6 gap-y-1 md:gap-x-10"
                role="group"
                aria-label="Filter portfolio"
              >
                <button
                  type="button"
                  data-filter="all"
                  aria-pressed="true"
                  className="min-h-11 border-0 border-b border-solid border-transparent bg-transparent px-0 py-2 text-sm font-medium text-[#716760] transition-colors hover:text-[#77383b] aria-pressed:border-[#77383b] aria-pressed:text-[#77383b]"
                >
                  {"All"}
                </button>
                <button
                  type="button"
                  data-filter="bridal"
                  aria-pressed="false"
                  className="min-h-11 border-0 border-b border-solid border-transparent bg-transparent px-0 py-2 text-sm font-medium text-[#716760] transition-colors hover:text-[#77383b] aria-pressed:border-[#77383b] aria-pressed:text-[#77383b]"
                >
                  {"Bridal"}
                </button>
                <button
                  type="button"
                  data-filter="editorial"
                  aria-pressed="false"
                  className="min-h-11 border-0 border-b border-solid border-transparent bg-transparent px-0 py-2 text-sm font-medium text-[#716760] transition-colors hover:text-[#77383b] aria-pressed:border-[#77383b] aria-pressed:text-[#77383b]"
                >
                  {"Editorial"}
                </button>
                <button
                  type="button"
                  data-filter="film"
                  aria-pressed="false"
                  className="min-h-11 border-0 border-b border-solid border-transparent bg-transparent px-0 py-2 text-sm font-medium text-[#716760] transition-colors hover:text-[#77383b] aria-pressed:border-[#77383b] aria-pressed:text-[#77383b]"
                >
                  {"Film & TV"}
                </button>
              </div>
              <span className="hidden text-xs text-[#716760] md:inline">
                {"Drag to explore"}
              </span>
            </div>
          </div>
          <div
            id="gallery"
            tabIndex={0}
            aria-label="Scrollable makeup portfolio"
            className="mt-8 flex snap-x snap-mandatory items-start gap-5 overflow-x-auto px-6 pb-4 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [scroll-padding-inline:1.5rem] md:mt-12 md:gap-9 md:px-16 md:[scroll-padding-inline:4rem] cursor-grab [&.dragging]:cursor-grabbing [&.dragging]:snap-none [&.dragging]:select-none focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#77383b]"
          >
            {portfolioLooks.map((look) => (
              <button
                key={look.id}
                type="button"
                data-look-id={look.id}
                data-category={look.category}
                aria-label={`View ${look.title}`}
                className={`group relative shrink-0 grow-0 snap-start border-0 bg-transparent p-0 text-left text-[#292522] [&[hidden]]:hidden ${look.size}`}
              >
                <span
                  className={`relative block overflow-hidden bg-[#e5dcd0] ${look.aspect}`}
                >
                  <Image
                    src={look.image}
                    alt={`Illustrative makeup concept: ${look.title}`}
                    fill
                    sizes="(max-width: 767px) 78vw, (max-width: 1600px) 34vw, 480px"
                    loading="lazy"
                    draggable={false}
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045] motion-reduce:transition-none motion-reduce:transform-none"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute bottom-4 right-4 grid size-11 place-items-center rounded-full bg-[#f7f3eb] text-xl text-[#77383b] transition-transform duration-300 group-hover:-translate-y-1 motion-reduce:transition-none"
                  >
                    ↗
                  </span>
                </span>
                <span className="block border-b border-[#292522]/20 py-4 md:py-5">
                  <span className="block [font-family:var(--serif)] text-[clamp(26px,2.7vw,38px)] leading-none font-normal">
                    {look.title}
                  </span>
                  <span className="mt-2 block text-xs tracking-wide text-[#716760]">
                    {look.label}
                  </span>
                </span>
              </button>
            ))}
          </div>
          <div className="mx-auto max-w-[1600px] px-6 md:px-16">
            <div className="mt-5 flex items-center gap-6 md:gap-10">
              <div
                className="relative h-0.5 flex-1 overflow-hidden bg-[#292522]/15"
                aria-hidden="true"
              >
                <span
                  id="gallery-progress"
                  className="absolute left-0 top-0 h-full w-1/4 bg-[#77383b]"
                ></span>
              </div>
              <div className="flex gap-3">
                <button
                  id="gallery-prev"
                  type="button"
                  aria-label="Previous looks"
                  className="grid size-12 place-items-center rounded-full border border-solid border-[#292522]/30 bg-transparent p-0 text-xl text-[#77383b] transition-colors hover:border-[#77383b] hover:bg-[#77383b] hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                >
                  {"←"}
                </button>
                <button
                  id="gallery-next"
                  type="button"
                  aria-label="Next looks"
                  className="grid size-12 place-items-center rounded-full border border-solid border-[#292522]/30 bg-transparent p-0 text-xl text-[#77383b] transition-colors hover:border-[#77383b] hover:bg-[#77383b] hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                >
                  {"→"}
                </button>
              </div>
            </div>
            <div className="mt-12 flex flex-col items-start justify-between gap-6 border-t border-[#292522]/20 pt-8 md:mt-16 md:flex-row md:items-center">
              <p className="[font-family:var(--serif)] text-4xl leading-none md:text-5xl">
                {"Your day. "}
                <em className="text-[#77383b]">{"Your look."}</em>
              </p>
              <button
                type="button"
                data-service="Bridal makeup"
                className="group inline-flex min-h-11 items-center gap-8 border-0 border-b border-solid border-[#77383b] bg-transparent px-0 py-2 text-sm font-medium text-[#77383b]"
              >
                {"Discuss your bridal look "}
                <span
                  aria-hidden="true"
                  className="text-xl transition-transform group-hover:-translate-y-1 group-hover:translate-x-1 motion-reduce:transition-none"
                >
                  {"↗"}
                </span>
              </button>
            </div>
          </div>
        </section>

        <section className="about" id="about">
          <div className="about-visual">
            <div
              className="about-img photo tile-4"
              role="img"
              aria-label="Illustrative behind the scenes makeup artistry"
            ></div>
            <div className="detail-img photo tile-5"></div>
            <span className="image-note">
              {"Illustrative behind-the-scenes imagery"}
            </span>
          </div>
          <div className="about-copy">
            <div className="eyebrow">{"ABOUT"}</div>
            <h2 data-reveal="">{"Meet Sammie"}</h2>
            <p>
              {
                "Sammie Peterson is a professional makeup artist working across bridal, editorial, commercial and television, with over 15 years of experience reported in public vendor profiles."
              }
            </p>
            <p>{"Based in Dallas–Fort Worth, Texas."}</p>
            <a
              className="text-link"
              href="https://www.theknot.com/marketplace/lash-makeup-fort-worth-tx-2076178"
              target="_blank"
              rel="noopener noreferrer"
            >
              {"Discover the artist's public profile"}
            </a>
          </div>
        </section>

        <section className="faq" id="faq">
          <div>
            <h2>{"Before you book"}</h2>
          </div>
          <div className="faq-list">
            <details>
              <summary>
                {"Can I request a bridal trial?"}
                <span>{"+"}</span>
              </summary>
              <p>
                {
                  "Bridal trials are described in the wedding vendor listing. Confirm availability and arrangements with the artist."
                }
              </p>
            </details>
            <details>
              <summary>
                {"Do you travel to my venue?"}
                <span>{"+"}</span>
              </summary>
              <p>
                {
                  "The studio is listed in the DFW area, and public profiles describe travel services. Share your venue to discuss details."
                }
              </p>
            </details>
            <details>
              <summary>
                {"How can I get a quote?"}
                <span>{"+"}</span>
              </summary>
              <p>
                {
                  "Share your event date, location and service requirements. Actual pricing and booking terms need the artist's confirmation."
                }
              </p>
            </details>
            <details>
              <summary>
                {"Does this site reserve a date?"}
                <span>{"+"}</span>
              </summary>
              <p>
                {
                  "No. This independent concept uses a local demonstration form. No data is sent, no payment is taken, and no booking is confirmed."
                }
              </p>
            </details>
          </div>
        </section>

        <section className="contact" id="contact">
          <div
            className="contact-pic photo tile-1"
            role="img"
            aria-label="Illustrative bridal concept image"
          />
          <div className="contact-copy">
            <span className="contact-eyebrow">{"Contact"}</span>
            <h2 data-reveal="">
              {"Let’s plan"}
              <br />
              <em>{"your look."}</em>
            </h2>
            <p>{"Tell us your date, venue and makeup requirements."}</p>
            <div className="contact-actions">
              <button className="studio-cta magnetic" data-enquire="">
                {"Request availability"}
              </button>
              <a className="contact-alt-link" href="#portfolio">
                {"Explore the lookbook "}
                <span aria-hidden="true">{"↗"}</span>
              </a>
            </div>
            <span className="contact-note">
              {"Demo enquiry · No booking is made"}
            </span>
          </div>
        </section>

        {/* ── Inline styles: contact + enquiry modal ── */}
        <style
          dangerouslySetInnerHTML={{
            __html: `
              /* ============================================================
                 CONTACT — fixed image backdrop, centered scrolling text
                 ============================================================ */
              :where(.home-page) .contact {
                position: relative;
                isolation: isolate;
                min-height: 88vh;
                min-height: 88svh;
                display: grid;
                grid-template-columns: minmax(0, 1fr);
                place-items: center;
                overflow: hidden;
                padding: clamp(72px, 10vh, 128px) clamp(20px, 6vw, 80px) clamp(56px, 8vh, 104px);
                background: var(--deep);
                color: #faf4e9;
              }

              :where(.home-page) .contact .contact-pic {
                position: absolute;
                inset: 0;
                z-index: -2;
                width: 100%;
                height: 100%;
                aspect-ratio: auto;
                align-self: stretch;
                background-size: cover;
                background-position: center center;
                background-repeat: no-repeat;
                background-attachment: fixed;
                pointer-events: none;
              }

              :where(.home-page) .contact::before {
                content: "";
                position: absolute;
                inset: 0;
                z-index: -1;
                pointer-events: none;
                background: linear-gradient(
                  to top,
                  rgba(10, 9, 8, 0.94) 0%,
                  rgba(10, 9, 8, 0.85) 22%,
                  rgba(10, 9, 8, 0.58) 46%,
                  rgba(10, 9, 8, 0.24) 72%,
                  rgba(10, 9, 8, 0.04) 92%,
                  transparent 100%
                );
              }

              :where(.home-page) .contact-copy {
                position: relative;
                z-index: 1;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                text-align: center;
                max-width: 720px;
                margin: 0 auto;
                padding: 0;
              }

              :where(.home-page) .contact-eyebrow {
                display: inline-flex;
                align-items: center;
                gap: 14px;
                font-size: 11px;
                letter-spacing: 0.28em;
                text-transform: uppercase;
                color: rgba(250, 244, 233, 0.78);
                margin-bottom: 32px;
              }
              :where(.home-page) .contact-eyebrow::before,
              :where(.home-page) .contact-eyebrow::after {
                content: "";
                width: 28px;
                height: 1px;
                background: currentColor;
                opacity: 0.5;
              }

              :where(.home-page) .contact h2 {
                font-family: var(--serif);
                font-size: clamp(52px, 7.8vw, 120px);
                line-height: 0.94;
                letter-spacing: -0.025em;
                font-weight: 400;
                text-align: center;
                margin: 0;
              }
              :where(.home-page) .contact h2 em {
                font-style: italic;
                color: #faf4e9;
              }

              :where(.home-page) .contact-copy p {
                color: rgba(250, 244, 233, 0.82);
                font-size: 17px;
                line-height: 1.55;
                margin-top: 28px;
                max-width: 42ch;
              }

              :where(.home-page) .contact-actions {
                display: flex;
                flex-wrap: wrap;
                justify-content: center;
                align-items: center;
                gap: 20px 32px;
                margin-top: 36px;
              }

              :where(.home-page) .contact-alt-link {
                display: inline-flex;
                align-items: center;
                gap: 8px;
                color: rgba(250, 244, 233, 0.72);
                text-decoration: none;
                font-size: 14px;
                letter-spacing: 0.01em;
                border-bottom: 1px solid rgba(250, 244, 233, 0.28);
                padding-bottom: 4px;
                transition: color 0.2s ease, border-color 0.2s ease;
              }
              :where(.home-page) .contact-alt-link:hover {
                color: #faf4e9;
                border-color: rgba(250, 244, 233, 0.65);
              }
              :where(.home-page) .contact-alt-link span {
                display: inline-block;
                transition: transform 0.2s ease;
              }
              :where(.home-page) .contact-alt-link:hover span {
                transform: translate(2px, -2px);
              }

              :where(.home-page) .contact-note {
                margin-top: 24px;
                font-size: 11px;
                letter-spacing: 0.18em;
                text-transform: uppercase;
                color: rgba(250, 244, 233, 0.42);
              }

              /* ============================================================
                 ENQUIRY DIALOG — global styling
                 ============================================================ */
              #enquiry::backdrop {
                background: rgba(8, 21, 29, 0.8);
                backdrop-filter: blur(4px);
              }
              body:has(.home-page #enquiry[open]) {
                overflow: hidden;
              }

              /* ============================================================
                 MOBILE FALLBACKS
                 ============================================================ */
              @media (max-width: 820px), (hover: none) and (pointer: coarse) {
                :where(.home-page) .contact .contact-pic {
                  background-attachment: scroll;
                  background-position: center 30%;
                }
                :where(.home-page) .contact {
                  min-height: 80vh;
                  min-height: 80svh;
                }
              }
            `,
          }}
        />
      </main>
      <Footer />

      {/* ═══════════════════════════════════════════════════════════════
          PORTFOLIO LIGHTBOX — required by useHomeMotion
          ═══════════════════════════════════════════════════════════════ */}
      <dialog id="lightbox" className="lightbox" aria-labelledby="lightbox-title">
        <button
          className="close"
          data-close="lightbox"
          aria-label="Close portfolio view"
        >
          {"×"}
        </button>
        <div
          className="lightbox-image photo tile-0"
          id="lightbox-image"
        ></div>
        <div className="lightbox-info">
          <button id="prev" className="round" aria-label="Previous look">
            {"‹"}
          </button>
          <div>
            <div className="eyebrow" id="lightbox-category"></div>
            <h3 id="lightbox-title"></h3>
            <small>{"Illustrative concept image"}</small>
          </div>
          <button id="next" className="round" aria-label="Next look">
            {"›"}
          </button>
        </div>
      </dialog>

      {/* ═══════════════════════════════════════════════════════════════
          ENQUIRY DIALOG — two-step flow, matches About page
          ═══════════════════════════════════════════════════════════════ */}
      <dialog
        ref={enquiryDialogRef}
        onClose={resetForm}
        onClick={handleBackdrop}
        id="enquiry"
        aria-labelledby="enquiry-title"
        aria-describedby="enquiry-note"
        className="m-auto w-[min(570px,94vw)] max-h-[92dvh] overflow-auto border-0 bg-[#faf7f0] p-0 text-[#18232c] shadow-[0_18px_80px_#0005]"
        style={{ overscrollBehavior: "contain" }}
      >
        <div className="relative px-[35px] pt-[58px] pb-[30px]">
          <button
            onClick={() => enquiryDialogRef.current?.close()}
            type="button"
            className="absolute right-[14px] top-[10px] z-[2] grid h-[44px] w-[44px] cursor-pointer place-items-center rounded-full border border-[#c6bda7] bg-[#faf7f0] text-[27px] leading-none text-[#18232c] transition-colors hover:bg-[#e7ddcf]"
            aria-label="Close enquiry"
          >
            ×
          </button>

          <div className="text-xs font-bold uppercase leading-[1.4] tracking-[.12em] text-[#713c3e]">
            {"ENQUIRY PREVIEW"}
          </div>

          <h2
            id="enquiry-title"
            className="m-0 my-3 text-[clamp(32px,6vw,46px)] font-normal leading-[.95] tracking-[-.035em] [font-family:var(--serif)]"
          >
            {"Tell us about "}
            <em className="italic font-normal text-[#713c3e]">
              {"your occasion."}
            </em>
          </h2>

          <p id="enquiry-note" className="m-0 text-[13px] text-[#64666a]">
            {
              "Preview only. Nothing is sent or booked. Please use sample information."
            }
          </p>

          <p
            className="mt-4 text-xs font-semibold text-[#64666a]"
            aria-live="polite"
          >
            {step === 3 ? "Preview complete" : `Step ${step} of 2`}
          </p>
          <div
            className="step-track mb-5 mt-2 h-1 bg-[#e2dccc]"
            aria-hidden="true"
          >
            <span
              id="step-progress"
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
            ref={enquiryFormRef}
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
                {"Event details"}
              </legend>

              <label className="grid gap-[5px] text-sm font-bold">
                {"Service "}
                <select
                  name="service"
                  required
                  className="min-h-[44px] w-full min-w-0 rounded-[2px] border border-[#d5cbbd] bg-white px-3 py-[11px] text-base text-[#18232c]"
                >
                  <option value="">{"Select a service"}</option>
                  <option>{"Bridal makeup"}</option>
                  <option>{"Editorial / commercial"}</option>
                  <option>{"Film / television"}</option>
                  <option>{"Special event"}</option>
                </select>
              </label>

              <label className="grid gap-[5px] text-sm font-bold">
                {"Event date "}
                <input
                  min={minDate}
                  name="date"
                  type="date"
                  required
                  className="min-h-[44px] w-full min-w-0 rounded-[2px] border border-[#d5cbbd] bg-white px-3 py-[11px] text-base text-[#18232c]"
                />
              </label>

              <label className="grid gap-[5px] text-sm font-bold">
                {"Event location "}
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
                {"Party size "}
                <select
                  name="party"
                  required
                  className="min-h-[44px] w-full min-w-0 rounded-[2px] border border-[#d5cbbd] bg-white px-3 py-[11px] text-base text-[#18232c]"
                >
                  <option value="1">{"Just me"}</option>
                  <option>{"2–3 people"}</option>
                  <option>{"4–6 people"}</option>
                  <option>{"7+ people"}</option>
                </select>
              </label>

              <button
                type="submit"
                id="continue"
                className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center border border-[#18232c] bg-[#18232c] px-5 py-[13px] text-sm text-white transition-colors duration-300"
              >
                {"Continue"}
              </button>
            </fieldset>

            <fieldset
              disabled={step !== 2}
              hidden={step !== 2}
              data-step="2"
              className={step !== 2 ? "hidden" : "m-0 grid gap-[13px] border-0 p-0"}
            >
              <legend className="mb-[14px] p-0 text-[21px] font-bold leading-[1.02] tracking-[-.035em] [font-family:var(--serif)]">
                {"Contact & vision"}
              </legend>

              <label className="grid gap-[5px] text-sm font-bold">
                {"Name "}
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
                {"Email "}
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
                {"Tell us about your vision (optional) "}
                <textarea
                  name="notes"
                  placeholder="Style, timeline, inspiration…"
                  rows={3}
                  maxLength={500}
                  className="min-h-[44px] w-full min-w-0 resize-y rounded-[2px] border border-[#d5cbbd] bg-white px-3 py-[11px] text-base text-[#18232c]"
                />
              </label>

              <label className="flex items-start gap-[10px] text-sm font-normal">
                <input
                  name="demoConsent"
                  type="checkbox"
                  required
                  className="mt-[3px] h-[19px] min-h-0 w-[19px] accent-[#18232c]"
                />
                {
                  " I understand this is a local demonstration, not a real enquiry."
                }
              </label>

              <div className="grid grid-cols-[1fr_2fr] gap-[10px]">
                <button
                  onClick={() => setStep(1)}
                  type="button"
                  id="back"
                  className="inline-flex min-h-[48px] cursor-pointer items-center justify-center border border-[#18232c] bg-transparent px-5 py-[13px] text-sm text-[#18232c] transition-colors duration-300"
                >
                  {"Back"}
                </button>
                <button
                  type="submit"
                  className="inline-flex min-h-[48px] cursor-pointer items-center justify-center border border-[#18232c] bg-[#18232c] px-5 py-[13px] text-sm text-white transition-colors duration-300"
                >
                  {"Preview enquiry"}
                </button>
              </div>
            </fieldset>
          </form>

          <div
            id="confirmation"
            className={step !== 3 ? "hidden" : "block text-center"}
          >
            <div
              aria-hidden="true"
              className="mx-auto mb-4 grid h-[52px] w-[52px] place-items-center rounded-full border border-[#49765a] text-[28px] text-[#49765a]"
            >
              {"✓"}
            </div>
            <h3
              id="confirmation-title"
              tabIndex={-1}
              className="m-0 text-[29px] font-normal [font-family:var(--serif)]"
            >
              {"Your demo request is ready."}
            </h3>
            <p className="my-3 text-sm text-[#625c57]">
              {
                "See how the studio could receive structured event details. Nothing has been transmitted."
              }
            </p>

            <dl
              id="summary"
              className="m-0 border border-[#d4c7b6] p-[15px] text-left"
            >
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
              className="mt-4 inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center border border-[#18232c] bg-transparent px-5 py-3 text-sm text-[#18232c] hover:bg-[#e7ddcf]"
            >
              {"Edit event details"}
            </button>
            <button
              onClick={resetForm}
              type="button"
              id="new-enquiry"
              className="mt-4 inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center border border-[#18232c] bg-[#18232c] px-5 py-[13px] text-sm text-white transition-colors duration-300"
            >
              {"Start another demo"}
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}