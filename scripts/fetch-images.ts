// Downloads temporary placeholder photos (Pixabay) into public/images/products,
// resized to 800px wide, and writes CREDITS.md. Falls back to picsum.photos
// per image if the key is missing or a request fails.
// Usage: PIXABAY_API_KEY=... npm run images [-- --force]
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { SEED_PRODUCTS } from "../src/data/products";

const KEY = process.env.PIXABAY_API_KEY;
const FORCE = process.argv.includes("--force");
const root = path.resolve(__dirname, "..");
const outDir = path.join(root, "public", "images", "products");
const creditsFile = path.join(root, "data", "image-credits.json");

type Credit = {
  file: string;
  subject: string;
  source: "pixabay" | "picsum";
  pageUrl: string;
  user?: string;
  query: string;
  pixabayId?: number;
};

const credits: Record<string, Credit> = fs.existsSync(creditsFile)
  ? JSON.parse(fs.readFileSync(creditsFile, "utf8"))
  : {};

const jobs = [
  ...SEED_PRODUCTS.map((p) => ({ key: p.slug, subject: p.name, query: p.query, pixabayId: p.pixabayId, dir: outDir, file: `${p.slug}.jpg` }))
];

async function save(url: string, dest: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`download ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  await sharp(buf).resize({ width: 800, withoutEnlargement: true }).jpeg({ quality: 78, mozjpeg: true }).toFile(dest);
}

async function fromPixabay(job: (typeof jobs)[number]): Promise<Credit> {
  if (!KEY) throw new Error("PIXABAY_API_KEY not set");
  const q = new URLSearchParams(job.pixabayId ? { key: KEY, id: String(job.pixabayId) } : { key: KEY, q: job.query, image_type: "photo", per_page: "5", safe_search: "true", orientation: "horizontal" });
  const res = await fetch(`https://pixabay.com/api/?${q}`);
  if (!res.ok) throw new Error(`pixabay ${res.status}`);
  const data = (await res.json()) as { hits: { pageURL: string; user: string; largeImageURL: string; webformatURL: string }[] };
  const hit = data.hits[0]; // look at a few, take the first and move on
  if (!hit) throw new Error("no results");
  await save(hit.largeImageURL || hit.webformatURL, path.join(job.dir, job.file));
  return { file: job.file, subject: job.subject, source: "pixabay", pageUrl: hit.pageURL, user: hit.user, query: job.query, pixabayId: job.pixabayId };
}

async function fromPicsum(job: (typeof jobs)[number]): Promise<Credit> {
  await save(`https://picsum.photos/seed/${job.key}/1000/750`, path.join(job.dir, job.file));
  return { file: job.file, subject: job.subject, source: "picsum", pageUrl: `https://picsum.photos/seed/${job.key}`, query: job.query };
}

async function main() {
  fs.mkdirSync(outDir, { recursive: true });
  let fallbacks = 0;
  for (const job of jobs) {
    const dest = path.join(job.dir, job.file);
    if (!FORCE && fs.existsSync(dest) && credits[job.key] && credits[job.key].pixabayId === job.pixabayId) continue;
    try {
      credits[job.key] = await fromPixabay(job);
      console.log("ok      ", job.key);
    } catch (e) {
      console.warn("fallback", job.key, "-", (e as Error).message);
      credits[job.key] = await fromPicsum(job);
      fallbacks++;
    }
    await new Promise((r) => setTimeout(r, 700)); // stay well under rate limits
  }
  // Drop photos and credits for products that no longer exist in the seed.
  const keep = new Set(jobs.map((j) => j.key));
  for (const key of Object.keys(credits)) {
    if (keep.has(key)) continue;
    fs.rmSync(path.join(outDir, credits[key].file), { force: true });
    delete credits[key];
  }
  fs.writeFileSync(creditsFile, JSON.stringify(credits, null, 2));

  const rows = Object.values(credits).map((c) => {
    const where = `public/images/products/${c.file}`;
    const by = c.source === "pixabay" ? `Pixabay user ${c.user}` : "picsum.photos (neutral filler)";
    return `| ${c.subject} | \`${where}\` | ${by} | ${c.pageUrl} |`;
  });
  fs.writeFileSync(
    path.join(root, "CREDITS.md"),
    `# Image credits\n\n> **PLACEHOLDERS.** Every image listed here is a temporary stock photo from Pixabay\n> (or picsum.photos where Pixabay was unavailable), used under their licences.\n> They are NOT real product photos. Replace each one with a real photo before launch.\n> Replace a file in place (same name) or change the product image in /admin.\n\n| Used for | File | Source | Page |\n|---|---|---|---|\n${rows.join("\n")}\n`,
  );
  console.log(`done. ${jobs.length - fallbacks} Pixabay, ${fallbacks} picsum fallback.`);
}

main();


