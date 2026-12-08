import { Check } from "lucide-react";
import s from "./Flow.module.css";

const STEPS = ["Upload", "Confirm", "Results"];

export function Stepper({ current }: { current: 1 | 2 }) {
  return (
    <ol className={s.stepper} aria-label="Progress">
      {STEPS.map((label, i) => {
        const state = i < current ? "done" : i === current ? "now" : "next";
        return (
          <li key={label} className={s[`s_${state}`]} aria-current={state === "now" ? "step" : undefined}>
            <span className={s.stepDot}>{state === "done" ? <Check size={14} strokeWidth={2.5} aria-hidden="true" /> : i + 1}</span>
            {label}
          </li>
        );
      })}
    </ol>
  );
}
