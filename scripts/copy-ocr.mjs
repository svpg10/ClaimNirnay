// Copies Tesseract's worker, engine and English data into public/ocr so photo OCR never fetches from a CDN.
import { copyFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";

const out = "public/ocr";
mkdirSync(out, { recursive: true });
const core = "node_modules/tesseract.js-core";
const files = [
  ["node_modules/tesseract.js/dist/worker.min.js", "worker.min.js"],
  ["node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz", "eng.traineddata.gz"],
  ...readdirSync(core).filter((f) => f.endsWith("-lstm.wasm.js")).map((f) => [`${core}/${f}`, f]),
];
for (const [from, to] of files) {
  if (!existsSync(from)) throw new Error(`Missing ${from}: run npm install`);
  copyFileSync(from, `${out}/${to}`);
}
console.log(`copied ${files.length} OCR files to ${out}`);
