import { PDFDocument } from "pdf-lib";
import fs from "fs";

const file = process.argv[2];
const merged = "public/documents/my-document-all.pdf";
const out = await PDFDocument.load(fs.readFileSync(merged), { ignoreEncryption: true });
const bytes = fs.readFileSync(file);

if (/\.pdf$/i.test(file)) {
  const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
  (await out.copyPages(src, src.getPageIndices())).forEach((p) => out.addPage(p));
  console.log("added", src.getPageCount(), "page(s)");
} else {
  const img = /\.png$/i.test(file) ? await out.embedPng(bytes) : await out.embedJpg(bytes);
  const W = 595.28, H = 841.89, M = 28;
  const s = Math.min((W - 2 * M) / img.width, (H - 2 * M) / img.height);
  const w = img.width * s, h = img.height * s;
  out.addPage([W, H]).drawImage(img, { x: (W - w) / 2, y: (H - h) / 2, width: w, height: h });
  console.log("added 1 image page");
}
fs.writeFileSync(merged, await out.save());
console.log("merged document pages:", out.getPageCount());