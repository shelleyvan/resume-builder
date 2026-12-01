// Builds a designed, two-page resume PDF from one JSON content file.
// Bebas Neue + Inter, green/orange/earth palette.
// Stays ATS-safe: single column, real text, no images or text boxes.
// Usage: node build-resume-pdf.js examples/master.json
//        node build-resume-pdf.js examples/master.json --public
//   --public drops the phone number, for a copy you post on your own website.
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const src = process.argv[2];
const isPublic = process.argv.includes("--public");
if (!src) { console.error("Usage: node build-resume-pdf.js <content.json>"); process.exit(1); }
const r = JSON.parse(fs.readFileSync(src, "utf8"));

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
// **double asterisks** mark key numbers to bold.
const rich = (s) => esc(s).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
const fontsCss = fs.readFileSync(path.join(__dirname, "fonts", "local-fonts.css"), "utf8");

const [phone, email, linkedin, site] = r.contact.split("•").map((s) => s.trim());
const headline = r.headline.split("|").map((s) => s.trim());
const education = r.showMajor ? r.educationWithMajor : r.education;

const html = `<!doctype html>
<html><head><meta charset="utf-8"><title>${esc(r.name)} Resume</title>
<style>
${fontsCss}
:root {
  --green: #00833e; --green-dark: #00622e; --orange: #f47920;
  --sand: #e8dcc8; --bark: #8b7355; --earth: #3d2e1e; --ink: #1c1510;
}
@page { size: Letter; margin: 0.5in 0.6in; }
html { background: #fff; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-variant-ligatures: none; font-kerning: none; font-feature-settings: "liga" 0, "calt" 0, "kern" 0; text-rendering: optimizeSpeed;
       font-family: 'Inter', sans-serif; font-size: 9.5pt; line-height: 1.4; color: var(--ink); background: #fff; }
header { border-bottom: 3px solid var(--orange); padding-bottom: 7pt; margin-bottom: 9pt; }
.name-row { display: flex; justify-content: space-between; align-items: flex-end; gap: 12pt; }
h1 { font-family: 'Bebas Neue', sans-serif; font-weight: 400; font-size: 31pt; line-height: 0.9;
     letter-spacing: 1.5pt; color: var(--earth); }
h1::after { content: "\\2002"; }
.contact { text-align: right; font-size: 8.8pt; line-height: 1.45; color: var(--bark); }
.contact a { color: inherit; text-decoration: none; }
.headline { margin-top: 6pt; font-family: 'Bebas Neue', sans-serif; font-size: 13pt; letter-spacing: 1pt;
            color: var(--green); }
.headline span + span::before { content: "/"; color: var(--orange); margin: 0 7pt; }
.summary p { margin-bottom: 5pt; }
h2 { font-family: 'Bebas Neue', sans-serif; font-weight: 400; font-size: 15.5pt; letter-spacing: 0.6pt;
     color: var(--green-dark); border-bottom: 1px solid var(--sand); margin: 10pt 0 4.5pt; padding-bottom: 1pt; break-after: avoid; }
.skills { color: var(--earth); }
.skills span { white-space: nowrap; display: inline-block; }
.skills span:not(:last-child)::after { content: "\\2002·\\2002"; color: var(--orange); font-weight: 700; }
.job { margin-bottom: 8pt; }
.job-head, .org { break-after: avoid; }
li { break-inside: avoid; }
.job-head { display: flex; justify-content: space-between; align-items: baseline; gap: 10pt; }
.title { font-weight: 700; font-size: 10.5pt; color: var(--ink); }
.dnote { font-style: italic; }
.dates { font-size: 8.8pt; color: var(--bark); white-space: nowrap; }
.org { font-weight: 600; color: var(--green); font-size: 9.6pt; margin-bottom: 2pt; }
ul { list-style: none; }
li { position: relative; padding-left: 11pt; margin-bottom: 2pt; }
li::before { content: ""; position: absolute; left: 1pt; top: 0.55em; width: 4pt; height: 4pt; background: var(--orange); }
strong { font-weight: 700; color: var(--earth); }
</style></head>
<body>
<header>
  <div class="name-row">
    <h1>${esc(r.name)}</h1>
    <div class="contact">
      ${esc(r.location)}<br>
      ${isPublic ? "" : `${esc(phone)} &nbsp;·&nbsp; `}<a href="mailto:${esc(email)}">${esc(email)}</a><br>
      <a href="https://${esc(linkedin)}">${esc(linkedin)}</a>&emsp;<a href="https://${esc(site)}">${esc(site)}</a>
    </div>
  </div>
  <div class="headline">${headline.map((h) => `<span>${esc(h)}</span>`).join("")}</div>
</header>
<section class="summary">${r.summary.map((p) => `<p>${rich(p)}</p>`).join("")}</section>
<h2>Core Expertise</h2>
<div class="skills">${r.expertise.map((s) => `<span>${esc(s)}</span>`).join("")}</div>
<h2>Professional Experience</h2>
${r.jobs.map((j) => `<div class="job">
  <div class="job-head"><div class="title">${esc(j.title)}</div><div class="dates">${esc(j.dates)}${j.dateNote ? `<span class="dnote"> · ${esc(j.dateNote)}</span>` : ""}</div></div>
  <div class="org">${esc(j.org)}</div>
  <ul>${j.bullets.map((b) => `<li>${rich(b)}</li>`).join("")}</ul>
</div>`).join("\n")}
<h2>Education</h2>
<div>${esc(education)}</div>
</body></html>`;

const dir = path.dirname(src);
const htmlPath = path.join(__dirname, "fonts", `${r.fileName}.html`); // next to fonts so they load
const pdfPath = path.resolve(dir, `${r.fileName}${isPublic ? "-public" : ""}.pdf`);
fs.writeFileSync(htmlPath, html);

const chrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
execFileSync(chrome, ["--headless", "--disable-gpu", "--no-pdf-header-footer", "--virtual-time-budget=3000",
  `--print-to-pdf=${pdfPath}`, `file://${htmlPath}`], { stdio: "ignore" });
fs.unlinkSync(htmlPath);
console.log(`Wrote ${pdfPath}`);
