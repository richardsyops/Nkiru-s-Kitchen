import { readdir, readFile, access } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const pages = [];
const errors = [];

async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === "node_modules") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(full);
    else if (entry.isFile() && entry.name.endsWith(".html")) pages.push(full);
  }
}

await walk(root);
if (!pages.length) throw new Error("No HTML pages found.");

for (const file of pages) {
  const html = await readFile(file, "utf8");
  const relative = path.relative(root, file);
  if (!/<title>[^<]+<\/title>/i.test(html)) errors.push(`${relative}: missing page title`);
  if (!/<meta\\s+name=["']viewport["']/i.test(html)) errors.push(`${relative}: missing viewport metadata`);
  if (!/class=["']skip-link["']/i.test(html)) errors.push(`${relative}: missing skip link`);
  if (/href=["']\\s*#["']/i.test(html)) errors.push(`${relative}: placeholder anchor found`);
  const ids = [...html.matchAll(/\\bid=["']([^"']+)["']/gi)].map(match => match[1]);
  if (new Set(ids).size !== ids.length) errors.push(`${relative}: duplicate id found`);
  for (const link of html.matchAll(/<a\\b([^>]*)>/gi)) {
    const attrs = link[1];
    if (/target=["']_blank["']/i.test(attrs) && !/rel=["'][^"']*(?:noopener|noreferrer)[^"']*["']/i.test(attrs)) errors.push(`${relative}: new-tab link missing rel protection`);
    const hash = attrs.match(/href=["']#([^"']+)["']/i);
    if (hash && !ids.includes(hash[1])) errors.push(`${relative}: missing in-page target #${hash[1]}`);
  }
  for (const match of html.matchAll(/\b(?:href|src)=["']([^"'#]+)["']/gi)) {
    const ref = match[1].trim();
    if (!ref || /^(?:https?:|mailto:|tel:|data:|javascript:|\/\/)/i.test(ref)) continue;
    const local = decodeURIComponent(ref.split(/[?#]/, 1)[0]);
    if (!local) continue;
    try { await access(path.resolve(path.dirname(file), local)); }
    catch { errors.push(`${relative}: missing local target ${ref}`); }
  }
  for (const image of html.matchAll(/<img\b[^>]*>/gi)) {
    if (!/\balt=["'][^"']*["']/i.test(image[0])) errors.push(`${relative}: image missing alt text`);
  }
}

const menuData = await readFile(path.join(root, "assets/js/menu-data.js"), "utf8");
const menuImageUrls = [...menuData.matchAll(/image:"([^"]+)"/g)].map(match => match[1]);
if (new Set(menuImageUrls).size < 4) errors.push("menu data should use at least four distinct food/drink images");

for (const file of ["assets/js/site.js","assets/js/menu-data.js","assets/js/menu.js","assets/js/cart.js"]) {
  try { await access(path.join(root,file)); }
  catch { errors.push(`missing script ${file}`); }
}
if (errors.length) {
  console.error(errors.map(error => `- ${error}`).join("\n"));
  process.exit(1);
}
console.log(`Site integrity passed: ${pages.length} HTML pages, local references and image alt text checked.`);
