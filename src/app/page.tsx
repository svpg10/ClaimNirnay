"use client";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { AboutModal } from "@/components/AboutModal";
import { Analysing, ANALYSING_MS } from "@/components/Analysing";
import { DetailsForm } from "@/components/DetailsForm";
import { Landing } from "@/components/Landing";
import { Results } from "@/components/Results";
import { Footer, Header } from "@/components/Shell";
import { extractFields } from "@/lib/extract";
import { fromExtracted, toClaim, type FormState } from "@/lib/form";
import type { AnalyseResult, ClaimInput, Extracted } from "@/lib/types";

type Stage = "landing" | "details" | "analysing" | "results";
const READ_FAIL = "We couldn't read everything from your letter. Please fill in what you can.";

const fade = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } },
  exit: { opacity: 0, y: -12, transition: { duration: 0.2 } },
} as const;

export default function Page() {
  const [stage, setStage] = useState<Stage>("landing");
  const [busy, setBusy] = useState(false);
  const [landingError, setLandingError] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(fromExtracted());
  const [notice, setNotice] = useState<string | null>(null);
  const [flowError, setFlowError] = useState<string | null>(null);
  const [claim, setClaim] = useState<ClaimInput | null>(null);
  const [result, setResult] = useState<AnalyseResult | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const aboutRef = useRef<HTMLDialogElement>(null);

  // A tab restored from the back/forward cache would still hold the last result in memory: start fresh instead.
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => e.persisted && location.reload();
    addEventListener("pageshow", onShow);
    return () => removeEventListener("pageshow", onShow);
  }, []);

  const go = (s: Stage) => { setStage(s); window.scrollTo({ top: 0, behavior: "smooth" }); };

  async function startWith(getText: () => Promise<string>) {
    setBusy(true);
    setLandingError(null);
    setFlowError(null);
    let fields: Partial<Extracted> = {};
    try {
      const text = await getText();
      if (!text.trim()) throw new Error("no text");
      fields = extractFields(text);
      const found = Object.values(fields).filter((v) => v != null && v !== "").length;
      setNotice(found >= 4 ? null : READ_FAIL);
    } catch {
      setNotice(READ_FAIL); // still continue: the user can type the details in
    }
    setForm(fromExtracted(fields));
    setBusy(false);
    go("details");
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      setLandingError("This file is larger than 15 MB. Try a smaller scan or a photo.");
      return;
    }
    const { readFileText, sniffType } = await import("@/lib/readFile");
    const kind = await sniffType(file);
    if (!kind) {
      setLandingError("Please upload a PDF, JPG or PNG file.");
      return;
    }
    startWith(() => readFileText(file, kind));
  }

  async function check(f: FormState) {
    const c = toClaim(f);
    setClaim(c);
    setFlowError(null);
    go("analysing");
    try {
      const [{ analyse }] = await Promise.all([import("@/lib/analyse"), new Promise((r) => setTimeout(r, ANALYSING_MS))]);
      setResult(analyse(c));
      go("results");
    } catch {
      setFlowError("Something went wrong while checking your claim. Please try again.");
      go("details");
    }
  }

  const home = () => { setResult(null); setLandingError(null); go("landing"); };
  const how = () => {
    if (stage !== "landing") setStage("landing");
    setTimeout(() => document.getElementById("how")?.scrollIntoView({ behavior: "smooth" }), stage === "landing" ? 0 : 450);
  };

  return (
    <MotionConfig reducedMotion="user">
      <Header onHome={home} onHow={how} onAbout={() => aboutRef.current?.showModal()} />
      <input ref={fileRef} type="file" accept="application/pdf,image/jpeg,image/png" hidden onChange={onFile} />
      <main id="main">
        <AnimatePresence mode="wait">
          <motion.div key={stage} {...fade}>
            {stage === "landing" && (
              <Landing busy={busy} error={landingError} onUpload={() => fileRef.current?.click()} onSample={() => startWith(async () => (await fetch("/sample_letter.txt")).text())} />
            )}
            {stage === "details" && <DetailsForm form={form} setForm={setForm} notice={notice} error={flowError} onSubmit={check} />}
            {stage === "analysing" && <Analysing />}
            {stage === "results" && result && claim && <Results result={result} claim={claim} onReset={home} />}
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer onAbout={() => aboutRef.current?.showModal()} />
      <AboutModal ref={aboutRef} />
    </MotionConfig>
  );
}
