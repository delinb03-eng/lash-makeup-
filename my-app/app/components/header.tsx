"use client";

import { useEffect, useRef, useState, type Ref } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

type HeaderProps = {
  onEnquire?: () => void;
  ref?: Ref<HTMLElement>;
};

export default function Header({ onEnquire, ref }: HeaderProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 80);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuRef.current?.focus();
      }
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [menuOpen]);

  return (
    <header id="top" ref={ref} className={scrolled ? "header scrolled" : "header"}>
      <Link className="brand brand-with-svg" href="/" aria-label="Lash Makeup Studios home">
        <svg className="lash-brand-svg" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" xmlnsXlink="http://www.w3.org/1999/xlink" viewBox="0 0 1000 760" role="img" aria-labelledby="title desc"><title id="title">{"Lash Makeup Studios logo"}</title><desc id="desc">{"Gold circular emblem with Lash Makeup above, Studios below and flowing lm signature through the center. Vector recreation from supplied poster."}</desc><defs><linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f5d96f"></stop><stop offset=".48" stopColor="#d8a844"></stop><stop offset="1" stopColor="#ffdf79"></stop></linearGradient><path id="topArc" d="M 261,340 A 239,239 0 0 1 739,340"></path><path id="bottomArc" d="M 273,410 A 230,230 0 0 0 727,410"></path></defs><g fill="none" stroke="url(#gold)" strokeWidth="4.5" strokeLinecap="round"><path d="M 258 379 A 242 242 0 1 1 742 379" strokeDasharray="1250 0"></path><path d="M 258 410 A 242 242 0 0 0 742 410"></path></g><g fill="#f2d16b" fontFamily="Montserrat, Avenir, Arial, sans-serif" fontWeight="500" fontSize="32" letterSpacing="13"><text textAnchor="middle"><textPath href="#topArc" xlinkHref="#topArc" startOffset="50%">{"LASH MAKEUP"}</textPath></text><text textAnchor="middle"><textPath href="#bottomArc" xlinkHref="#bottomArc" startOffset="50%">{"STUDIOS"}</textPath></text></g><g fill="none" stroke="url(#gold)" strokeLinecap="round" strokeLinejoin="round"><path strokeWidth="7" d="M 92 380 C 113 411, 177 420, 244 418 C 331 416, 395 395, 437 360 C 475 328, 503 278, 505 241 C 505 225, 493 231, 479 247 C 445 284, 419 346, 406 404 C 395 453, 403 476, 422 478 C 442 479, 463 443, 487 405 C 515 359, 546 327, 559 337 C 570 346, 552 375, 540 399 C 564 367, 601 332, 615 344 C 628 356, 598 395, 609 403 C 627 415, 658 389, 693 384 C 770 371, 847 381, 908 401"></path><path strokeWidth="4" d="M 477 410 C 493 393, 514 366, 532 360"></path></g></svg>
      </Link>
      <nav className={menuOpen ? "open" : ""} id="navigation" aria-label="Main navigation">
        <Link onClick={() => setMenuOpen(false)} href="/" aria-current={pathname === "/" ? "page" : undefined}>Home</Link>
        <Link onClick={() => setMenuOpen(false)} href="/service" aria-current={pathname === "/service" ? "page" : undefined}>Services</Link>
        <Link onClick={() => setMenuOpen(false)} href="/#portfolio">Portfolio</Link>
        <Link onClick={() => setMenuOpen(false)} href="/about" aria-current={pathname === "/about" ? "page" : undefined}>About</Link>
      </nav>
      <button type="button" onClick={onEnquire} className="header-cta magnetic" data-enquire>Check availability</button>
      <button type="button" ref={menuRef} aria-expanded={menuOpen} aria-label={menuOpen ? "Close menu" : "Open menu"} onClick={() => setMenuOpen(value => !value)} className="menu-toggle" aria-controls="navigation"><span></span><span></span></button>
    </header>
  );
}
