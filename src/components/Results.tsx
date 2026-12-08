"use client";
import { motion } from "framer-motion";
import { AlertTriangle, Check, CircleHelp, ExternalLink, RotateCcw, Share2, X } from "lucide-react";
import { useState } from "react";
import type { AnalyseResult, Award, Check as CheckT, ClaimInput, Verdict } from "@/lib/types";
import s from "./Flow.module.css";
import { Letters } from "./Letters";
import { Stepper } from "./Stepper";

const VERDICT: Record<Verdict, { title: string; body: string; cls: string }> = {
  challengeable: { title: "Looks challengeable.", body: "The reason given is one that has often been overturned, and your complaint appears admissible.", cls: "vGood" },
  mixed: { title: "Mixed.", body: "Some past rulings went each way for this reason. Worth challenging with good documents.", cls: "vWarn" },
  weak: { title: "Looks weak.", body: "Similar past rulings mostly favoured the insurer. You can still complain, but expect a harder case.", cls: "vBad" },
  need_info: { title: "Need more info.", body: "We couldn't check everything. See what's missing below.", cls: "vUnknown" },
};
const OUTCOME: Record<Award["outcome"], string> = { allowed: "Allowed", partly_allowed: "Partly allowed", dismissed: "Dismissed" };
const ICON = { pass: Check, fail: X, unknown: CircleHelp };
const LABEL = { pass: "Pass", fail: "Fail", unknown: "Unknown" };

const up = (i: number, step = 0.15) => ({ initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { delay: i * step, duration: 0.3 } });

function CheckRows({ checks, startDelay = 0 }: { checks: CheckT[]; startDelay?: number }) {
  return (
    <ul className={s.checks}>
      {checks.map((c, i) => {
        const I = ICON[c.result];
        return (
          <motion.li key={c.id} {...up(i)} transition={{ delay: startDelay + i * 0.15, duration: 0.3 }} className={s.checkRow}>
            <span className={`${s.status} ${s[c.result]}`}><I size={16} strokeWidth={2.25} aria-hidden="true" /><span className="sr">{LABEL[c.result]}</span></span>
            <div>
              <p className={s.checkTitle}>{c.title}</p>
              <p className="muted">{c.message}</p>
              <a className={s.rule} href={c.source.url} target="_blank" rel="noopener noreferrer">Rule: {c.source.name} <ExternalLink size={13} aria-hidden="true" /></a>
            </div>
          </motion.li>
        );
      })}
    </ul>
  );
}

export function Results({ result: r, claim, onReset }: { result: AnalyseResult; claim: ClaimInput; onReset: () => void }) {
  const v = VERDICT[r.verdict];
  const [shared, setShared] = useState("");

  async function share() {
    const data = { title: "ClaimNirnay", text: "Claim rejected? Find out if it's fair.", url: location.origin };
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(data.url); setShared("Link copied."); }
    } catch { /* user closed the share sheet */ }
  }

  return (
    <div className={`wrap ${s.flow} ${s.results}`}>
      <Stepper current={2} />

      <motion.section initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4, ease: "easeOut" }}
        className={`${s.verdict} ${s[v.cls]}`} aria-labelledby="verdict">
        <p className="label">Our reading of your claim</p>
        <h1 id="verdict" className={s.verdictTitle}>{v.title}</h1>
        <p className={s.verdictBody}>{v.body}</p>
        <p className={s.disclaimer}>This is information, not legal advice or a prediction of the outcome.</p>
      </motion.section>

      {r.admissibilityBlocked && (
        <p className={s.banner} role="note"><AlertTriangle size={18} strokeWidth={1.75} aria-hidden="true" /> Fix the steps below before going to the Ombudsman.</p>
      )}

      <section className={`card ${s.block}`} aria-labelledby="h-checks">
        <h2 id="h-checks" className={s.blockTitle}>Can you take this to the Insurance Ombudsman?</h2>
        {!r.config.verified && <p className="small muted">Time limits and the money limit are still being verified against the official rules.</p>}
        <CheckRows checks={r.checks} startDelay={0.3} />
      </section>

      <section className={`card ${s.block}`} aria-labelledby="h-reason">
        <h2 id="h-reason" className={s.blockTitle}>What the insurer said</h2>
        <div className={s.reason}>
          <span className="chip">{r.category.label}</span>
          {claim.rejectionReasonText && <blockquote className={s.quote}>&ldquo;{claim.rejectionReasonText}&rdquo;</blockquote>}
          <p>{r.category.explain}</p>
          <div>
            <p className={s.subhead}>Documents that usually help</p>
            <ul className={s.helps}>{r.category.helps.map((h) => <li key={h}>{h}</li>)}</ul>
          </div>
          <div>
            <p className={s.subhead}>Checks on the letter</p>
            <CheckRows checks={r.letterChecks} />
          </div>
        </div>
      </section>

      <section className={`card ${s.block}`} aria-labelledby="h-past">
        <h2 id="h-past" className={s.blockTitle}>What happened in similar cases</h2>
        {r.precedents.length > 0 && r.precedentsAreSample && (
          <p className={s.sampleNote}><strong>Sample data.</strong> These are fictional records used while the real awards dataset is being added. They are not real rulings.</p>
        )}
        {r.precedents.length === 0 ? (
          <p className={s.abstain}><strong>No close past ruling found.</strong> We&apos;d rather show nothing than show something misleading.</p>
        ) : (
          <ul className={s.awards}>
            {r.precedents.map((a, i) => (
              <motion.li key={a.id} {...up(i, 0.12)} className={s.award}>
                <div className={s.awardMeta}><span>{a.insurer}</span><span aria-hidden="true">·</span><span>{a.year}</span></div>
                <p className={s.outcome}>{OUTCOME[a.outcome]}</p>
                <p className="muted small">{r.category.label}</p>
                <p>{a.summary}</p>
                <a className={s.rule} href={a.sourceUrl} target="_blank" rel="noopener noreferrer">View source <ExternalLink size={13} aria-hidden="true" /></a>
              </motion.li>
            ))}
          </ul>
        )}
      </section>

      <Letters letters={r.letters} />

      <section className={`card ${s.block}`} aria-labelledby="h-next">
        <h2 id="h-next" className={s.blockTitle}>Next steps</h2>
        <ol className={s.next}>
          <li>Send the grievance letter (keep proof of sending).</li>
          <li>Wait up to {r.config.replyWaitDays} days for a reply.</li>
          <li>
            If rejected again or no reply, file with the Insurance Ombudsman online.{" "}
            <a href={r.config.ombudsmanUrl} target="_blank" rel="noopener noreferrer">Council for Insurance Ombudsmen <ExternalLink size={13} style={{ display: "inline" }} aria-hidden="true" /></a>
          </li>
        </ol>
      </section>

      <div className={s.bottom}>
        <button type="button" className="btn" onClick={onReset}><RotateCcw size={18} strokeWidth={1.75} aria-hidden="true" /> Check another claim</button>
        <button type="button" className="btn btn-ghost" onClick={share}><Share2 size={18} strokeWidth={1.75} aria-hidden="true" /> Share this tool</button>
        <span role="status" className="small muted">{shared}</span>
      </div>
      <p className={s.ephemeral}>This result lives only in this tab. We keep no copy: refresh or close the tab and it&apos;s gone.</p>
    </div>
  );
}
