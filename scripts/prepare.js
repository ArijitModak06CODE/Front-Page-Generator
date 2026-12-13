/* Vercel build step: copies the public site into dist/ and fills in your real domain
   (canonical links, social-share URLs, sitemap, robots.txt). Never edit dist/ by hand. */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "dist");
const PUBLIC = ["index.html", "404.html", "gate.js", "robots.txt", "sitemap.xml", "favicon.ico", "favicon-32.png", "apple-touch-icon.png",
  "jadavpur", "makaut", "calcutta", "fonts", "vendor", "og"];

/* SITE_URL (optional, set it in Vercel if you use a custom domain) wins; otherwise Vercel's production domain is used. */
const raw = process.env.SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL || "";
const host = raw.trim().replace(/^https?:\/\//i, "").replace(/\/+$/, "");
const SITE = host ? "https://" + host : "";

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
for (const item of PUBLIC) {
  const from = path.join(ROOT, item);
  if (fs.existsSync(from)) fs.cpSync(from, path.join(OUT, item), { recursive: true });
}

function fill(file) {
  const p = path.join(OUT, file);
  let t = fs.readFileSync(p, "utf8");
  if (SITE) {
    t = t.split("__SITE_URL__").join(SITE);
  } else {
    /* no domain known: drop absolute-URL tags instead of shipping broken ones */
    t = t.split("\n").filter((l) => !(l.includes("__SITE_URL__") && l.trim().startsWith("<"))).join("\n").split("__SITE_URL__").join("");
  }
  fs.writeFileSync(p, t);
}
const pages = ["index.html", "404.html", "jadavpur/index.html", "makaut/index.html", "calcutta/index.html"];
pages.forEach(fill);
if (SITE) {
  fill("sitemap.xml");
  fill("robots.txt");
} else {
  fs.rmSync(path.join(OUT, "sitemap.xml"), { force: true });
  fs.writeFileSync(path.join(OUT, "robots.txt"), "User-agent: *\nAllow: /\nDisallow: /api/\n");
}
console.log(SITE ? `prepare: site URL = ${SITE}` : "prepare: WARNING no domain found (set SITE_URL) — canonical/sitemap skipped");
