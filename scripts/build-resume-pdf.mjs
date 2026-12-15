import { chromium } from "playwright";
import { PDFDocument } from "pdf-lib";
import fs from "fs";

const url = process.env.RESUME_URL || "http://localhost:3100";
const expected = (process.env.RESUME_TITLE || "GPS Data Control").toLowerCase();
const docsFile = "public/documents/my-document-all.pdf";
const outFile = "public/Natinael_Ejeta_Resume_with_Documents.pdf";

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(url, { waitUntil: "networkidle" });

const h1 = (await page.locator("h1").first().innerText()).trim();
console.log("page title (h1):", h1);
if (!h1.toLowerCase().includes(expected)) {
  console.error("STOP: the page does not say", expected, "- not building.");
  await browser.close();
  process.exit(1);
}

await page.emulateMedia({ media: "print" });
const resume = await page.pdf({ format: "A4", printBackground: true, margin: { top: "10mm", bottom: "10mm", left: "10mm", right: "10mm" } });
await browser.close();

const out = await PDFDocument.create();
const r = await PDFDocument.load(resume);
(await out.copyPages(r, r.getPageIndices())).forEach((p) => out.addPage(p));
console.log("resume pages:", r.getPageCount());

if (fs.existsSync(docsFile)) {
  const d = await PDFDocument.load(fs.readFileSync(docsFile), { ignoreEncryption: true });
  (await out.copyPages(d, d.getPageIndices())).forEach((p) => out.addPage(p));
  console.log("document pages:", d.getPageCount());
} else {
  console.log("MISSING", docsFile, "(resume only)");
}

fs.writeFileSync(outFile, await out.save());
console.log("DONE ->", outFile);