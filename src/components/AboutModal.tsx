"use client";
import { X } from "lucide-react";
import { forwardRef } from "react";
import meta from "../../data/awards_meta.json";
import config from "../../data/rules_config.json";
import s from "./Shell.module.css";

export const AboutModal = forwardRef<HTMLDialogElement>(function AboutModal(_, ref) {
  const close = () => (ref as React.RefObject<HTMLDialogElement>).current?.close();
  return (
    <dialog ref={ref} className={s.dialog} aria-labelledby="about-title" onClick={(e) => e.target === e.currentTarget && close()}>
      <div className={s.dialogHead}>
        <h2 id="about-title">About &amp; limits</h2>
        <button type="button" className={s.close} onClick={close} aria-label="Close">
          <X size={20} strokeWidth={1.75} />
        </button>
      </div>
      <div className={s.dialogBody}>
        <section>
          <h3>What ClaimNirnay does and doesn&apos;t do</h3>
          <ul>
            <li>Reads your rejection letter and checks it against the Insurance Ombudsman&apos;s admissibility rules.</li>
            <li>Shows similar past Ombudsman awards from our dataset, or tells you none were close.</li>
            <li>Drafts letters you can edit and send yourself.</li>
            <li>It does not give legal advice, predict outcomes, or file anything for you.</li>
          </ul>
        </section>
        <section>
          <h3>Data sources</h3>
          <ul>
            <li>Insurance Ombudsman awards dataset (published awards).</li>
            <li>{config.sources.ombudsman_rules.name}.</li>
            <li>{config.sources.irdai_health_circular.name}.</li>
            <li><a href={config.sources.cio_site.url} target="_blank" rel="noopener noreferrer">{config.sources.cio_site.name} ↗</a></li>
          </ul>
        </section>
        <section>
          <h3>Known limits</h3>
          <ul>
            <li>The award dataset is partial and skewed toward some insurers and years. Similar past cases are not predictions.</li>
            <li>
              Dataset now: {meta.total} records ·{" "}
              {Object.entries(meta.byYear).map(([y, n]) => `${y}: ${n}`).join(" · ")}
            </li>
          </ul>
          {meta.sample && <p className={s.sampleNote} style={{ marginTop: 12 }}><strong>Sample data.</strong> The records shown today are fictional examples used while the real awards dataset is being added.</p>}
          {!config.verified && <p className={s.sampleNote} style={{ marginTop: 12 }}><strong>Rules being verified.</strong> Time limits and the money limit are still being checked against the official rules.</p>}
        </section>
        <section>
          <h3>Privacy</h3>
          <p>Everything happens inside your browser: reading the letter, the rule checks, the search of past rulings and the letters. Your document and your answers are never uploaded, logged or saved, and the page is locked so it can&apos;t send them anywhere. There is no account. Close or refresh the tab and your result is gone for good.</p>
        </section>
      </div>
    </dialog>
  );
});
