"use client";

import { useEffect, useRef, useState, type Ref } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import BrandLogo from "./brand-logo";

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
        <BrandLogo placement="header" />
      </Link>
      <nav className={menuOpen ? "open" : ""} id="navigation" aria-label="Main navigation">
        <Link onClick={() => setMenuOpen(false)} href="/" aria-current={pathname === "/" ? "page" : undefined}>Home</Link>
        <Link onClick={() => setMenuOpen(false)} href="/service" aria-current={pathname === "/service" ? "page" : undefined}>Services</Link>
        <Link onClick={() => setMenuOpen(false)} href="/gallery" aria-current={pathname === "/gallery" ? "page" : undefined}>Gallery</Link>
        <Link onClick={() => setMenuOpen(false)} href="/about" aria-current={pathname === "/about" ? "page" : undefined}>About</Link>
        <Link onClick={() => setMenuOpen(false)} href="/contact" aria-current={pathname === "/contact" ? "page" : undefined}>Contact</Link>
      </nav>
      <button type="button" onClick={onEnquire} className="header-cta magnetic" data-enquire>Check availability</button>
      <button type="button" ref={menuRef} aria-expanded={menuOpen} aria-label={menuOpen ? "Close menu" : "Open menu"} onClick={() => setMenuOpen(value => !value)} className="menu-toggle" aria-controls="navigation"><span></span><span></span></button>
    </header>
  );
}
