"use client";
import s from "./Shell.module.css";

type NavProps = { onHome: () => void; onHow: () => void; onAbout: () => void };

export function Header({ onHome, onHow, onAbout }: NavProps) {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className={s.header}>
        <div className={`wrap ${s.bar}`}>
          <a href="#how" className={s.side} onClick={(e) => { e.preventDefault(); onHow(); }}>How it works</a>
          <a href="/" className={s.wordmark} onClick={(e) => { e.preventDefault(); onHome(); }} aria-label="ClaimNirnay, home">
            Claim<em>Nirnay</em>
          </a>
          <button type="button" className={`${s.side} ${s.right}`} onClick={onAbout}>About</button>
        </div>
      </header>
    </>
  );
}

export function Footer({ onAbout }: { onAbout: () => void }) {
  return (
    <footer className={s.footer}>
      <div className={`wrap ${s.footRow}`}>
        <p className={s.disclaimer}>
          ClaimNirnay is an independent, open-source tool. It is not affiliated with any insurer, IRDAI or the Insurance Ombudsman.
          It gives information, not legal advice.
        </p>
        <nav aria-label="Footer" className={s.footLinks}>
          <button type="button" onClick={onAbout}>About &amp; limits</button>
          <a href="https://www.cioins.co.in/" target="_blank" rel="noopener noreferrer">Council for Insurance Ombudsmen</a>
        </nav>
      </div>
    </footer>
  );
}
