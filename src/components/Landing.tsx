"use client";
import { motion } from "framer-motion";
import { ArrowRight, BookOpenCheck, Check, CircleHelp, Lock, SearchX, Upload } from "lucide-react";
import { ContourArt } from "./ContourArt";
import s from "./Landing.module.css";

type Props = { onUpload: () => void; onSample: () => void; busy: boolean; error: string | null };

const reveal = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.4, ease: "easeOut" },
} as const;

const STEPS = [
  { title: "Upload your letter.", body: "We read the insurer, dates, amount and the reason they gave." },
  { title: "We check it against the rules.", body: "Can you go to the Insurance Ombudsman? Did the insurer follow its own policy?" },
  { title: "See real past rulings.", body: "Similar cases decided by the Ombudsman, plus letters you can send today." },
];

const TRUST = [
  { icon: Lock, title: "Private:", body: "your letter is read on your device and never saved. Close the tab and your result is gone." },
  { icon: BookOpenCheck, title: "Grounded:", body: "every check shows the rule it comes from." },
  { icon: SearchX, title: "No made-up cases:", body: "we only show real past awards, or tell you we found none." },
];

const CHECKS = [
  ["A1", "Wrote to the insurer first", "A written complaint to the insurer's grievance officer comes before the Ombudsman."],
  ["A2", "Insurer replied or waited long enough", "The insurer has answered, or the waiting period has passed with no reply."],
  ["A3", "Within the time limit", "The complaint can still be filed within the Ombudsman's time limit."],
  ["A4", "Within the Ombudsman's money limit", "The amount you are claiming is under the Ombudsman's cap."],
  ["A5", "Not already in court or consumer forum", "The same matter is not pending anywhere else."],
  ["A6", "Personal health policy", "Individual and family policies are covered; group policies may differ."],
];

const COMPARE = [
  ["Past Ombudsman rulings", "Often invented", "Real awards from a dataset, or “none found”"],
  ["Admissibility", "General advice", "Rule-by-rule checks with sources"],
  ["Verdict logic", "Model opinion", "Deterministic rules + precedents"],
];

function UploadCta({ onUpload, onSample, busy, light }: Omit<Props, "error"> & { light?: boolean }) {
  return (
    <div className={s.cta}>
      <button type="button" className={`btn ${light ? "btn-light" : ""} ${s.bigBtn}`} onClick={onUpload} disabled={busy}>
        <Upload size={20} strokeWidth={1.75} aria-hidden="true" />
        {busy ? "Reading your letter…" : "Upload rejection letter"}
      </button>
      <p className={s.under}>PDF or photo · Free · Your document is never stored</p>
      <button type="button" className={`link-btn ${s.sample} ${light ? s.sampleLight : ""}`} onClick={onSample} disabled={busy}>
        Try with a sample letter <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
      </button>
    </div>
  );
}

export function Landing(props: Props) {
  return (
    <>
      <section className={s.hero}>
        <ContourArt className={s.contours} />
        <div className={`wrap ${s.heroGrid}`}>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: "easeOut" }}>
            <p className="label">For health insurance claims in India</p>
            <h1 className={s.h1}>Claim rejected? Find out if it&apos;s <em>fair.</em></h1>
            <p className={s.sub}>
              Upload your rejection letter. In under a minute, see whether you can challenge it, what happened in similar real cases,
              and get a ready-to-send letter.
            </p>
            <UploadCta {...props} />
            {props.error && <p role="alert" className={s.error}>{props.error}</p>}
          </motion.div>

          <motion.div className={s.previewWrap} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}>
            <div className={`card ${s.preview}`} aria-label="Example of a result">
              <p className="label">Example result</p>
              <div className={s.pVerdict}>
                <span className={s.dot} aria-hidden="true" />
                <div>
                  <p className={s.pVerdictTitle}>Looks challengeable.</p>
                  <p className={s.pVerdictBody}>The reason given is one that has often been overturned, and your complaint appears admissible.</p>
                </div>
              </div>
              <ul className={s.pChecks}>
                <li><Check size={16} className={s.pass} aria-label="Pass" /> Wrote to the insurer first</li>
                <li><Check size={16} className={s.pass} aria-label="Pass" /> Within the time limit</li>
                <li><CircleHelp size={16} className={s.unknown} aria-label="Unknown" /> Not already in court</li>
              </ul>
              <div className={s.pFoot}>
                <span className="chip">Pre-existing disease not disclosed</span>
                <span className="small muted">3 similar past rulings</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className={s.trust} aria-label="Why you can trust it">
        <ul className={`wrap ${s.trustGrid}`}>
          {TRUST.map(({ icon: I, title, body }) => (
            <li key={title}><I size={20} strokeWidth={1.75} aria-hidden="true" /><p><strong>{title}</strong> {body}</p></li>
          ))}
        </ul>
      </section>

      <section id="how" className={s.section}>
        <div className="wrap">
          <motion.div {...reveal} className={s.head}>
            <p className="label"><span className={s.num}>01</span>How it works</p>
            <h2>Three steps, about a minute.</h2>
          </motion.div>
          <ol className={s.steps}>
            {STEPS.map(({ title, body }, i) => (
              <motion.li key={title} {...reveal} transition={{ ...reveal.transition, delay: i * 0.08 }} className={s.step}>
                <span className={s.stepNum}>{String(i + 1).padStart(2, "0")}</span>
                <h3>{title}</h3>
                <p className="muted">{body}</p>
              </motion.li>
            ))}
          </ol>
        </div>
      </section>

      <section className={`${s.section} ${s.tinted}`}>
        <div className={`wrap ${s.split}`}>
          <motion.div {...reveal} className={s.head}>
            <p className="label"><span className={s.num}>02</span>What we check</p>
            <h2>Six rules decide if the Ombudsman can hear you.</h2>
            <p className={`muted ${s.lede}`}>Many complaints are turned away for procedure, not merit. We check each rule and show where it comes from.</p>
          </motion.div>
          <motion.ol {...reveal} className={s.schedule}>
            {CHECKS.map(([id, title, body]) => (
              <li key={id}>
                <span className={s.ruleId}>{id}</span>
                <div><p className={s.ruleTitle}>{title}</p><p className="muted small">{body}</p></div>
              </li>
            ))}
            <li className={s.scheduleSource}><span className="small muted">Source: Insurance Ombudsman Rules, 2017 (as amended)</span></li>
          </motion.ol>
        </div>
      </section>

      <section className={s.section}>
        <div className="wrap">
          <motion.div {...reveal} className={s.head}>
            <p className="label"><span className={s.num}>03</span>Why not just ask a chatbot?</p>
            <h2>Rules decide. Real cases, or none.</h2>
          </motion.div>
          <motion.div {...reveal} className={s.tableWrap}>
            <table className={s.table}>
              <thead><tr><th scope="col"><span className="sr">Topic</span></th><th scope="col">A general AI chatbot</th><th scope="col">ClaimNirnay</th></tr></thead>
              <tbody>
                {COMPARE.map(([topic, a, b]) => (
                  <tr key={topic}><th scope="row">{topic}</th><td className="muted">{a}</td><td>{b}</td></tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        </div>
      </section>

      <section className={s.closing}>
        <ContourArt className={s.closingArt} />
        <div className={`wrap ${s.closingInner}`}>
          <h2>Claim rejected? Find out if it&apos;s fair.</h2>
          <UploadCta {...props} light />
        </div>
      </section>
    </>
  );
}
