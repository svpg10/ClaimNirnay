"use client";
import { Check, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import s from "./Flow.module.css";

const LINES = ["Reading your letter…", "Identifying the rejection reason…", "Checking admissibility rules…", "Searching past Ombudsman rulings…", "Preparing your letters…"];
const STEP_MS = 650;
export const ANALYSING_MS = STEP_MS * LINES.length + 300;

export function Analysing() {
  const [n, setN] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setN((x) => Math.min(x + 1, LINES.length)), STEP_MS);
    return () => clearInterval(t);
  }, []);
  return (
    <div className={`wrap ${s.flow}`}>
      <div className={`card ${s.analysing}`} role="status" aria-live="polite">
        <h1 className={s.title}>Checking your claim</h1>
        <ul className={s.lines}>
          {LINES.map((line, i) => i <= n && (
            <li key={line} className={s.line}>
              {i < n ? <Check size={18} className={s.tick} aria-hidden="true" /> : <Loader2 size={18} className={s.spin} aria-hidden="true" />}
              <span className={i < n ? undefined : "muted"}>{line}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
