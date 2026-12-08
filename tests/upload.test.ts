import { expect, it } from "vitest";
import { sniffType } from "../src/lib/readFile";

const blob = (...parts: (number[] | string)[]) => new Blob(parts.map((p) => (typeof p === "string" ? p : new Uint8Array(p))));

it("detects real files by content", async () => {
  expect(await sniffType(blob("%PDF-1.4\n..."))).toBe("pdf");
  expect(await sniffType(blob("junk before header %PDF-1.7"))).toBe("pdf");
  expect(await sniffType(blob([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0]))).toBe("png");
  expect(await sniffType(blob([0xff, 0xd8, 0xff, 0xe0, 0]))).toBe("jpeg");
});

it("rejects renamed files", async () => {
  expect(await sniffType(blob("<html><script>alert(1)</script>"))).toBeNull(); // .html renamed to .pdf
  expect(await sniffType(blob("MZ\x90\x00"))).toBeNull(); // Windows .exe renamed to .png
  expect(await sniffType(blob(""))).toBeNull();
});
