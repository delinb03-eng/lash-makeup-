import Link from "next/link";
import BrandLogo from "./brand-logo";

export default function Footer() {
  return (
    <footer className="footer">
      <div>
        <Link className="brand footer-brand brand-with-svg" href="/" aria-label="Lash Makeup Studios home">
          <BrandLogo placement="footer" />
        </Link>
        <p>Dallas–Fort Worth, Texas</p>
      </div>
      <div className="footer-links">
        <Link href="/service">Services</Link>
        <Link href="/gallery">Gallery</Link>
        <Link href="/about">About</Link>
        <Link href="/contact">Contact</Link>
        <a href="https://www.instagram.com/_lashmakeup_/" target="_blank" rel="noopener noreferrer">Instagram</a>
        <a href="https://www.facebook.com/LASHmakeupboutique/" target="_blank" rel="noopener noreferrer">Facebook</a>
        <Link href="/#faq">FAQ</Link>
        <a href="#top">Back to top</a>
      </div>
      <p>Independent website concept by Delin B. Illustrative imagery; not affiliated with or endorsed by the studio.</p>
    </footer>
  );
}
