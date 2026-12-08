"use client";
import { Copy, Download, Printer } from "lucide-react";
import { useState } from "react";
import s from "./Flow.module.css";

const TABS = [
  { key: "grievance", label: "To the insurer's grievance officer", file: "grievance-letter" },
  { key: "ombudsman", label: "Ombudsman complaint summary", file: "ombudsman-complaint-summary" },
] as const;

export function Letters({ letters }: { letters: { grievance: string; ombudsman: string } }) {
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("grievance");
  const [status, setStatus] = useState("");
  const current = TABS.find((t) => t.key === tab)!;
  const text = letters[tab];

  async function copy() {
    try { await navigator.clipboard.writeText(text); setStatus("Copied to clipboard."); }
    catch { setStatus("Couldn't copy. Select the text and copy it manually."); }
  }

  async function docx() {
    try {
      const { Document, Packer, Paragraph, TextRun } = await import("docx");
      const doc = new Document({ sections: [{ children: text.split("\n").map((l) => new Paragraph({ children: [new TextRun({ text: l, font: "Calibri", size: 22 })] })) }] });
      const url = URL.createObjectURL(await Packer.toBlob(doc));
      Object.assign(document.createElement("a"), { href: url, download: `${current.file}.docx` }).click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setStatus("Downloaded. Fill in the parts in [brackets] before sending.");
    } catch { setStatus("Couldn't create the file. Use Copy instead."); }
  }

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const next = TABS[(TABS.findIndex((t) => t.key === tab) + 1) % TABS.length];
    setTab(next.key);
    document.getElementById(`tab-${next.key}`)?.focus();
  };

  return (
    <section className={`card ${s.block}`} aria-labelledby="h-letters">
      <h2 id="h-letters" className={s.blockTitle}>Letters you can send today</h2>
      <div role="tablist" aria-label="Letters" className={s.tabs} onKeyDown={onKey}>
        {TABS.map((t) => (
          <button key={t.key} id={`tab-${t.key}`} role="tab" type="button" aria-selected={tab === t.key} aria-controls="letter-panel"
            tabIndex={tab === t.key ? 0 : -1} className={s.tab} onClick={() => { setTab(t.key); setStatus(""); }}>
            {t.label}
          </button>
        ))}
      </div>
      <div id="letter-panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
        <pre className={`${s.letter} printable`} tabIndex={0}>{text}</pre>
        <div className={s.letterActions}>
          <button type="button" className="btn btn-ghost" onClick={copy}><Copy size={18} strokeWidth={1.75} aria-hidden="true" /> Copy</button>
          <button type="button" className="btn btn-ghost" onClick={docx}><Download size={18} strokeWidth={1.75} aria-hidden="true" /> Download .docx</button>
          <button type="button" className="btn btn-ghost" onClick={() => window.print()}><Printer size={18} strokeWidth={1.75} aria-hidden="true" /> Print or save as PDF</button>
        </div>
        <p role="status" className={`small ${s.letterStatus}`}>{status}</p>
      </div>
    </section>
  );
}
