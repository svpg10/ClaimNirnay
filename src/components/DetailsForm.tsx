"use client";
import { AlertCircle } from "lucide-react";
import { useState } from "react";
import { validate, type FormState } from "@/lib/form";
import s from "./Flow.module.css";
import { Stepper } from "./Stepper";

type Props = { form: FormState; setForm: (f: FormState) => void; notice: string | null; error: string | null; onSubmit: (f: FormState) => void };

const FIELDS: { key: keyof FormState; label: string; optional?: boolean; type?: string; mode?: "numeric" | "decimal"; textarea?: boolean }[] = [
  { key: "insurer", label: "Insurance company" },
  { key: "policyNumber", label: "Policy number", optional: true },
  { key: "claimAmount", label: "Claim amount (₹)", mode: "decimal" },
  { key: "rejectionDate", label: "Date of rejection letter", type: "date" },
  { key: "rejectionReasonText", label: "Reason given for rejection", textarea: true },
  { key: "clauseCited", label: "Policy clause they cited", optional: true },
];

function Choice<T extends string>({ name, legend, value, options, onChange }: { name: string; legend: string; value: T | ""; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <fieldset className={s.fieldset}>
      <legend className={s.legend}>{legend}</legend>
      <div className={s.pills}>
        {options.map(([v, label]) => (
          <label key={v} className={s.pill}>
            <input type="radio" name={name} value={v} checked={value === v} onChange={() => onChange(v)} />
            <span>{label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function DetailsForm({ form, setForm, notice, error, onSubmit }: Props) {
  const [errors, setErrors] = useState<ReturnType<typeof validate>>({});
  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setForm({ ...form, [k]: v });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) document.getElementById(`f-${first}`)?.focus();
    else onSubmit(form);
  }

  return (
    <div className={`wrap ${s.flow}`}>
      <Stepper current={1} />
      <form className={`card ${s.formCard}`} onSubmit={submit} noValidate autoComplete="off">
        <div className={s.formHead}>
          <h1 className={s.title}>Let&apos;s confirm a few details</h1>
          <p className="muted">We read these from your letter. Fix anything that&apos;s wrong.</p>
        </div>
        {notice && <p className={s.notice} role="status"><AlertCircle size={18} strokeWidth={1.75} aria-hidden="true" /> {notice}</p>}
        {error && <p className={s.errorBox} role="alert"><AlertCircle size={18} strokeWidth={1.75} aria-hidden="true" /> {error}</p>}

        <div className={s.grid}>
          {FIELDS.map((f) => {
            const err = errors[f.key];
            const props = {
              id: `f-${f.key}`, value: form[f.key], "aria-invalid": err ? true : undefined, "aria-describedby": err ? `e-${f.key}` : undefined,
              onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(f.key, e.target.value as never),
            };
            return (
              <div key={f.key} className={`${s.field} ${f.textarea ? s.wide : ""}`}>
                <label htmlFor={props.id}>{f.label}{f.optional && <span className={s.opt}> (optional)</span>}</label>
                {f.textarea ? <textarea rows={3} {...props} /> : <input type={f.type ?? "text"} inputMode={f.mode} {...props} />}
                {err && <p id={`e-${f.key}`} className={s.fieldErr}>{err}</p>}
              </div>
            );
          })}
        </div>

        <div className={s.questions}>
          <Choice name="wrote" legend="Have you written to the insurer's grievance officer about this rejection?" value={form.wroteToInsurer}
            options={[["yes", "Yes"], ["no", "No"], ["not_sure", "Not sure"]]} onChange={(v) => set("wroteToInsurer", v)} />
          {form.wroteToInsurer === "yes" && (
            <>
              <div className={s.field}>
                <label htmlFor="f-grievanceDate">When did you write to them?</label>
                <input id="f-grievanceDate" type="date" value={form.grievanceDate} onChange={(e) => set("grievanceDate", e.target.value)}
                  aria-invalid={errors.grievanceDate ? true : undefined} aria-describedby={errors.grievanceDate ? "e-grievanceDate" : undefined} />
                {errors.grievanceDate && <p id="e-grievanceDate" className={s.fieldErr}>{errors.grievanceDate}</p>}
              </div>
              <Choice name="reply" legend="Did they reply?" value={form.insurerReply}
                options={[["rejected_again", "Yes, they rejected again"], ["no_reply", "No reply yet"], ["partly_accepted", "They partly accepted"]]}
                onChange={(v) => set("insurerReply", v)} />
            </>
          )}
        </div>

        <div className={s.formFoot}>
          <button type="submit" className="btn">Check my claim</button>
          <p className="small muted">Not sure about something? Leave it blank. We&apos;ll tell you what&apos;s missing.</p>
        </div>
      </form>
    </div>
  );
}
