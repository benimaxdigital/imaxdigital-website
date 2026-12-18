import { readdir, readFile, writeFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const partial = (name) => readFile(new URL("partials/" + name + ".html", import.meta.url), "utf8");
const [header, footer, entries] = await Promise.all([partial("header"), partial("footer"), readdir(root)]);

function insertPartial(html, name, content) {
  const start = "<!-- shared:" + name + " -->";
  const end = "<!-- /shared:" + name + " -->";
  const first = html.indexOf(start);
  const last = html.indexOf(end);
  if (first < 0 || last < first) throw new Error("Missing shared " + name + " markers");
  return html.slice(0, first + start.length) + "\n" + content.trim() + "\n" + html.slice(last);
}

for (const name of entries.filter((entry) => entry.endsWith(".html"))) {
  const file = new URL(name, root);
  const html = await readFile(file, "utf8");
  const activePage = name.startsWith("blog-") ? "blog.html" : name;
  const pageHeader = header.replaceAll(
    'href="' + activePage + '"',
    'href="' + activePage + '" aria-current="page"',
  );
  const updated = insertPartial(insertPartial(html, "header", pageHeader), "footer", footer);
  if (updated !== html) await writeFile(file, updated, "utf8");
}
