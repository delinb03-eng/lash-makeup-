import Link from "next/link";

export default function Footer() {
  return (
    <footer className="footer">
      <div>
        <Link className="brand" href="/"><span className="mark">lm.</span><span>LASH MAKEUP<small>STUDIOS</small></span></Link>
        <p>Dallas?Fort Worth, Texas</p>
      </div>
      <div className="footer-links">
        <a href="https://www.instagram.com/_lashmakeup_/" target="_blank" rel="noopener noreferrer">Instagram</a>
        <a href="https://www.facebook.com/LASHmakeupboutique/" target="_blank" rel="noopener noreferrer">Facebook</a>
        <Link href="/#faq">FAQ</Link>
        <a href="#top">Back to top</a>
      </div>
      <p>Independent website concept by Delin B. Illustrative imagery; not affiliated with or endorsed by the studio.</p>
    </footer>
  );
}
