import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { cpSync, mkdirSync, existsSync } from "node:fs";

const require = createRequire(import.meta.url);
const source = dirname(require.resolve("pdfjs-dist/package.json"));
const target = new URL("../public/pdfjs/", import.meta.url);

mkdirSync(target, { recursive: true });

for (const name of ["cmaps", "standard_fonts", "wasm", "iccs"]) {
  const sourcePath = join(source, name);

  if (!existsSync(sourcePath)) {
    console.warn(`Folder aset PDF.js tidak ditemukan: ${name}, dilewati.`);
    continue;
  }

  cpSync(sourcePath, new URL(name, target), {
    recursive: true,
    force: true,
  });

  console.log(`Aset PDF.js berhasil disalin: ${name}`);
}

console.log("Proses penyalinan aset PDF.js selesai.");
