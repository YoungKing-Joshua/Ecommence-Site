// Screenshots every page at desktop and mobile widths using the installed Edge/Chrome.
// Usage: tsx scripts/screenshots.ts <outDir> [baseUrl]
// Pass --design to shoot design/screens/*.html (file://) instead of the running app.
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";

const args = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const DESIGN = process.argv.includes("--design");
const out = path.resolve(args[0] ?? "shots");
const base = args[1] ?? "http://localhost:3100";
fs.mkdirSync(out, { recursive: true });

const APP_PAGES: [string, string][] = [
  ["home", "/"],
  ["products", "/products"],
  ["products-fashion-filtered", "/products?category=fashion&sort=price-asc"],
  ["product-detail", "/products/court-classic-sneakers"],
  ["cart-empty", "/cart"],
  ["enquiry-listing", "/products/two-bedroom-house"],
  ["about", "/about"],
  ["contact", "/contact"],
  ["delivery-and-returns", "/delivery-and-returns"],
  ["track-order", "/track"],
  ["account-login", "/account/login"],
  ["not-found", "/nope"],
  ["admin-login", "/admin/login"],
];
const DESIGN_PAGES: [string, string][] = ["home", "products", "product-detail", "cart-checkout"].map((n) => [n, "file:///" + path.resolve("design/screens", n + ".html").replace(/\\/g, "/")]);

const VIEWPORTS = { desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 } };

async function settle(page: import("playwright-core").Page) {
  // Scroll through the page so lazy-loaded images load before a full-page shot.
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(300);
}

async function main() {
  const exe = ["C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Google/Chrome/Application/chrome.exe"].find(fs.existsSync);
  const browser = await chromium.launch({ executablePath: exe, headless: true });
  for (const [vname, vp] of Object.entries(VIEWPORTS)) {
    const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, isMobile: vname === "mobile" });
    const page = await ctx.newPage();
    const pages = DESIGN ? DESIGN_PAGES : APP_PAGES;
    for (const [name, url] of pages) {
      await page.goto(DESIGN ? url : base + url, { waitUntil: "networkidle" }).catch(() => {});
      await page.waitForTimeout(DESIGN ? 1500 : 400);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (overflow > 0) console.log(`!! horizontal overflow ${overflow}px: ${vname} ${name}`);
      await settle(page);
      await page.screenshot({ path: path.join(out, `${name}.${vname}.jpg`), fullPage: true, type: "jpeg", quality: 78 });
      console.log("shot", vname, name);
    }
    if (!DESIGN) {
      // Cart with items + checkout, and a size-error state.
      await page.goto(base + "/products/court-classic-sneakers", { waitUntil: "networkidle" });
      await page.getByRole("button", { name: "Add to cart" }).click();
      await settle(page);
      await page.screenshot({ path: path.join(out, `product-size-error.${vname}.jpg`), fullPage: true, type: "jpeg", quality: 78 });
      await page.getByRole("button", { name: "42", exact: true }).click();
      await page.getByRole("button", { name: "Add to cart" }).click();
      await page.goto(base + "/products/roasted-coffee-beans", { waitUntil: "networkidle" });
      await page.getByRole("button", { name: "Add to cart" }).click();
      // Cart drawer: open from the header icon with two items in the cart.
      await page.goto(base + "/", { waitUntil: "networkidle" });
      await page.locator("[aria-label^='Cart,']").click();
      await page.waitForTimeout(700);
      await page.screenshot({ path: path.join(out, `cart-drawer.${vname}.jpg`), type: "jpeg", quality: 78 });
      await page.keyboard.press("Escape");
      await page.goto(base + "/cart", { waitUntil: "networkidle" });
      await page.waitForTimeout(600);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (overflow > 0) console.log(`!! horizontal overflow ${overflow}px: ${vname} cart`);
      await settle(page);
      await page.screenshot({ path: path.join(out, `cart-checkout.${vname}.jpg`), fullPage: true, type: "jpeg", quality: 78 });
    }
    await ctx.close();
  }
  await browser.close();
}
main();
