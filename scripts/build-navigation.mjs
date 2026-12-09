import { readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const templates = Object.fromEntries(await Promise.all(
  ["en", "zh"].map(async language => [
    language,
    (await readFile(path.join(root, "_includes", `site-navigation-${language}.html`), "utf8")).trim()
  ])
));

const footer = (await readFile(path.join(root, "_includes", "site-footer.html"), "utf8")).trim();

for (const entry of await readdir(root, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile() || entry.name !== "index.html") continue;

  const file = path.join(entry.parentPath, entry.name);
  const directory = path.relative(root, entry.parentPath);
  if (directory.startsWith("_") || directory.startsWith(".")) continue;
  const source = await readFile(file, "utf8");
  const mast = /<header class="frame mast\b[^>]*>[\s\S]*?<\/header>/;
  if (!mast.test(source)) continue;

  const depth = directory ? directory.split(path.sep).length : 0;
  const prefix = depth ? "../".repeat(depth) : "./";
  const language = /<html lang="zh/i.test(source) ? "zh" : "en";
  const header = templates[language].replaceAll("{{root}}", prefix);
  const result = source.replace(mast, header).replace(/<footer class="frame footer"[^>]*>[\s\S]*?<\/footer>/, footer);
  if (result !== source) await writeFile(file, result);
}
