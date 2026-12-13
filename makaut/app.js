/* Assignment front page generator — plain JS version */

const LOGO_URL = "/makaut/makaut-logo.png";
const LOGO_PREVIEW_URL = "/makaut/makaut-logo-120.png";
const JSPDF_URL = "/vendor/jspdf.umd.min.js";

/* jsPDF and the logo are loaded only when needed (first interaction / PDF / Print) so the page itself stays light. */
let jsPdfPromise = null;
function ensureJsPdf() {
  if (window.jspdf) return Promise.resolve();
  if (!jsPdfPromise) {
    jsPdfPromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = JSPDF_URL;
      s.onload = resolve;
      s.onerror = () => {
        jsPdfPromise = null;
        reject(new Error("Could not load the PDF library"));
      };
      document.head.appendChild(s);
    });
  }
  return jsPdfPromise;
}
let logoDataPromise = null;
function getLogoData() {
  if (LOGO_URL.startsWith("data:")) return Promise.resolve(LOGO_URL);
  if (!logoDataPromise) {
    logoDataPromise = fetch(LOGO_URL)
      .then((r) => r.blob())
      .then(
        (b) =>
          new Promise((res) => {
            const fr = new FileReader();
            fr.onload = () => res(fr.result);
            fr.onerror = () => res(null);
            fr.readAsDataURL(b);
          }),
      )
      .catch(() => null);
  }
  return logoDataPromise;
}
function warmUpPdf() {
  ensureJsPdf().catch(() => {});
  getLogoData();
}

const W = 595.28;
const H = 841.89;

const currentYear = new Date().getFullYear();

/** Odd semesters (1st, 3rd, 5th…) -> ODD, even ones -> EVEN; year is always the current year. */
function semesterTerm(semester) {
  const n = parseInt(String(semester).replace(/\D/g, ""), 10);
  const parity = Number.isFinite(n) && n % 2 === 0 ? "EVEN" : "ODD";
  return `MAKAUT ${parity} SEMESTER ${currentYear}`;
}

const initial = {
  title: "ASSIGNMENT",
  stream: "",
  course: "BACHELOR OF COMPUTER APPLICATIONS",
  name: "",
  subject: "",
  subjectCode: "",
  roll: "",
  regn: "",
  semester: "",
  year: "",
  session: "",
  university: "MAULANA ABUL KALAM AZAD UNIVERSITY OF TECHNOLOGY",
  teacher: "",
};

let data = { ...initial };

const inputs = Array.from(document.querySelectorAll("input[data-key]"));
const sheet = document.getElementById("sheet");

const u = (n) => `calc(${n} * var(--pt))`;

/** Absolutely positioned text using PDF baseline coordinates (y from top). */
function text({ x, y, size, bold, center, value }) {
  const el = document.createElement("span");
  el.textContent = value;
  const s = el.style;
  s.position = "absolute";
  s.top = u(y - size * 0.78);
  s.fontSize = u(size);
  s.lineHeight = "1";
  s.whiteSpace = "nowrap";
  if (bold) s.fontWeight = "bold";
  if (center) {
    s.left = "0";
    s.width = "100%";
    s.textAlign = "center";
  } else {
    s.left = u(x || 0);
  }
  return el;
}

function renderSheet() {
  sheet.innerHTML = "";

  const border = document.createElement("div");
  Object.assign(border.style, {
    position: "absolute",
    pointerEvents: "none",
    top: u(30),
    left: u(30),
    width: u(W - 60),
    height: u(H - 60),
    borderWidth: u(2),
    borderStyle: "solid",
    borderColor: "currentColor",
  });
  sheet.appendChild(border);

  sheet.appendChild(text({ y: 80, size: 24, bold: true, center: true, value: data.title }));
  sheet.appendChild(text({ y: 110, size: 14, center: true, value: semesterTerm(data.semester) }));

  // course name inside a box that hugs the text
  const courseWrap = document.createElement("div");
  Object.assign(courseWrap.style, {
    position: "absolute",
    top: u(185 - 18 * 0.78 - 10),
    left: "0",
    width: "100%",
    textAlign: "center",
  });
  const courseBox = document.createElement("span");
  courseBox.textContent = data.course;
  Object.assign(courseBox.style, {
    display: "inline-block",
    borderStyle: "solid",
    borderWidth: u(1),
    borderColor: "currentColor",
    padding: `${u(10)} ${u(16)}`,
    fontSize: u(18),
    lineHeight: "1",
    fontWeight: "bold",
    fontStyle: "normal",
    whiteSpace: "nowrap",
  });
  courseWrap.appendChild(courseBox);
  sheet.appendChild(courseWrap);

  const rows = [
    [80, 290, `NAME : ${data.name}`],
    [80, 310, `SUBJECT NAME : ${data.subject}`],
    [80, 330, `SUBJECT CODE : ${data.subjectCode}`],
    [80, 390, `ROLL NO : ${data.roll}`],
    [W - 300, 390, `REGISTRATION NO : ${data.regn}`],
    [80, 410, `STREAM : ${data.stream}`],
    [W - 300, 410, `SEMESTER : ${data.semester}`],
    [80, 430, `YEAR : ${data.year}`],
    [W - 300, 430, `SESSION : ${data.session}`],
  ];
  rows.forEach(([x, y, value]) => sheet.appendChild(text({ x, y, size: 14, value })));

  {
    const submitWrap = document.createElement("div");
    Object.assign(submitWrap.style, {
      position: "absolute",
      top: u(480 - 11 * 0.78),
      left: "0",
      width: "100%",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: u(12),
    });
    const mkLine = () => {
      const l = document.createElement("span");
      Object.assign(l.style, {
        display: "inline-block",
        width: u(60),
        height: u(1),
        background: "currentColor",
      });
      return l;
    };
    const submitLabel = document.createElement("span");
    submitLabel.textContent = "ASSIGNMENT SUBMITTED TO";
    Object.assign(submitLabel.style, {
      fontSize: u(11),
      fontWeight: "bold",
      letterSpacing: u(1.5),
      whiteSpace: "nowrap",
    });
    submitWrap.appendChild(mkLine());
    submitWrap.appendChild(submitLabel);
    submitWrap.appendChild(mkLine());
    sheet.appendChild(submitWrap);

    sheet.appendChild(text({ y: 515, size: 20, bold: true, center: true, value: data.teacher }));

    const roleLine = text({ y: 540, size: 12, center: true, value: "Course Instructor" });
    roleLine.style.fontStyle = "italic";
    sheet.appendChild(roleLine);
  }

  const img = document.createElement("img");
  img.src = LOGO_PREVIEW_URL;
  img.alt = "";
  img.decoding = "async";
  img.alt = "";
  Object.assign(img.style, {
    position: "absolute",
    top: u(H - 140 - 80),
    left: u(W / 2 - 40),
    width: u(80),
    height: u(80),
    objectFit: "contain",
  });
  sheet.appendChild(img);

  sheet.appendChild(
    text({ y: H - 100, size: 14, bold: true, center: true, value: data.university }),
  );
}

/* ---------- form ---------- */

const termLine = document.getElementById("term-line");

function fillInputs() {
  inputs.forEach((input) => {
    input.value = data[input.dataset.key] ?? "";
  });
  if (termLine) termLine.value = semesterTerm(data.semester);
}

inputs.forEach((input) => {
  input.addEventListener("input", () => {
    data[input.dataset.key] = input.value;
    if (termLine) termLine.value = semesterTerm(data.semester);
    renderSheet();
  });
});

document.getElementById("reset").addEventListener("click", () => {
  data = { ...initial };
  fillInputs();
  renderSheet();
});

/* ---------- PDF ---------- */

/* Draws text, but renders every "-" as a thin vector line so the hyphen looks
   identical in every PDF viewer / print pipeline (some substitute a heavier glyph). */
function drawThinHyphenText(doc, text, x, y) {
  const size = doc.getFontSize();
  const parts = String(text).split("-");
  let cx = x;
  parts.forEach((part, i) => {
    if (part) {
      doc.text(part, cx, y);
      cx += doc.getTextWidth(part);
    }
    if (i < parts.length - 1) {
      const hw = size * 0.333;
      const pad = hw * 0.1;
      const ly = y - size * 0.25;
      doc.setDrawColor(0, 0, 0);
      doc.setLineWidth(size * 0.04);
      doc.line(cx + pad, ly, cx + hw - pad, ly);
      cx += hw;
    }
  });
}

function buildPdf(logoData) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: "pt", format: "a4", orientation: "portrait" });
  const pw = doc.internal.pageSize.getWidth();
  const ph = doc.internal.pageSize.getHeight();

  doc.setLineWidth(2);
  doc.rect(30, 30, pw - 60, ph - 60);

  doc.setFont("times", "bold");
  doc.setFontSize(24);
  doc.text(data.title, pw / 2, 80, { align: "center" });

  doc.setFont("times", "normal");
  doc.setFontSize(14);
  doc.text(semesterTerm(data.semester), pw / 2, 110, { align: "center" });

  doc.setFont("times", "bold");
  doc.setFontSize(18);
  const size = 18;
  const padX = 16;
  const padY = 10;
  const baseline = 185;
  const tw = Math.min(doc.getTextWidth(data.course), pw - 120);
  const boxW = tw + padX * 2;
  const boxH = size + padY * 2;
  doc.setLineWidth(1);
  doc.rect(pw / 2 - boxW / 2, baseline - size * 0.78 - padY, boxW, boxH);
  doc.text(data.course, pw / 2, baseline, { align: "center", maxWidth: pw - 120 });

  doc.setFont("times", "normal");
  doc.setFontSize(14);
  drawThinHyphenText(doc, `NAME : ${data.name}`, 80, 290);
  drawThinHyphenText(doc, `SUBJECT NAME : ${data.subject}`, 80, 310);
  drawThinHyphenText(doc, `SUBJECT CODE : ${data.subjectCode}`, 80, 330);
  drawThinHyphenText(doc, `ROLL NO : ${data.roll}`, 80, 390);
  drawThinHyphenText(doc, `REGISTRATION NO : ${data.regn}`, pw - 300, 390);
  drawThinHyphenText(doc, `STREAM : ${data.stream}`, 80, 410);
  drawThinHyphenText(doc, `SEMESTER : ${data.semester}`, pw - 300, 410);
  drawThinHyphenText(doc, `YEAR : ${data.year}`, 80, 430);
  drawThinHyphenText(doc, `SESSION : ${data.session}`, pw - 300, 430);

  {
    doc.setFont("times", "bold");
    doc.setFontSize(11);
    const submitLabel = "ASSIGNMENT SUBMITTED TO";
    const submitLabelHalfWidth = doc.getTextWidth(submitLabel) / 2;
    const lineGap = 10;
    const lineLen = 55;

    doc.setDrawColor(60, 60, 60);
    doc.setLineWidth(0.75);
    doc.line(
      pw / 2 - submitLabelHalfWidth - lineGap - lineLen,
      476,
      pw / 2 - submitLabelHalfWidth - lineGap,
      476,
    );
    doc.line(
      pw / 2 + submitLabelHalfWidth + lineGap,
      476,
      pw / 2 + submitLabelHalfWidth + lineGap + lineLen,
      476,
    );

    doc.text(submitLabel, pw / 2, 480, { align: "center" });

    doc.setFont("times", "bold");
    doc.setFontSize(20);
    if (data.teacher) doc.text(data.teacher, pw / 2, 515, { align: "center" });

    doc.setFont("times", "italic");
    doc.setFontSize(12);
    doc.text("Course Instructor", pw / 2, 540, { align: "center" });
  }

  if (logoData) {
    doc.addImage(logoData, "PNG", pw / 2 - 40, ph - 140 - 80, 80, 80);
  }

  doc.setFont("times", "bold");
  doc.setFontSize(14);
  doc.text(data.university, pw / 2, ph - 100, { align: "center", maxWidth: pw - 80 });

  while (doc.getNumberOfPages() > 1) doc.deletePage(doc.getNumberOfPages());
  return doc;
}

const pdfBtn = document.getElementById("pdf");
const printBtn = document.getElementById("print");
["pointerenter", "focus", "touchstart"].forEach((ev) => {
  pdfBtn.addEventListener(ev, warmUpPdf, { once: true, passive: true });
  printBtn.addEventListener(ev, warmUpPdf, { once: true, passive: true });
});
document.addEventListener("input", warmUpPdf, { once: true, passive: true });

pdfBtn.addEventListener("click", async () => {
  try {
    const [, logoData] = await Promise.all([ensureJsPdf(), getLogoData()]);
    const safe = (data.name || "front-page").trim().replace(/\s+/g, "-");
    buildPdf(logoData).save(`${safe}-front-page.pdf`);
  } catch (e) {
    alert("Could not create the PDF. Please check your connection and try again.");
  }
});

printBtn.addEventListener("click", async () => {
  const preview = window.open("", "_blank");
  try {
    const [, logoData] = await Promise.all([ensureJsPdf(), getLogoData()]);
    const doc = buildPdf(logoData);
    doc.setProperties({ title: `${data.name || "Assignment"} - Front Page` });
    doc.autoPrint();
    const url = URL.createObjectURL(doc.output("blob"));
    if (preview) preview.location.replace(url);
    else window.location.assign(url);
  } catch (e) {
    if (preview) preview.close();
    alert("Could not create the PDF. Please check your connection and try again.");
  }
});

fillInputs();
/* draw the preview after first paint so it never delays the page */
if ("requestIdleCallback" in window) requestIdleCallback(renderSheet, { timeout: 400 });
else setTimeout(renderSheet, 0);
