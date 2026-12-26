// 3D motoru tek dosyada toplar:  node kaynak/derle.mjs <three'nin kurulu olduğu klasör>/node_modules
import { createRequire } from "module"; import path from "path"; import { fileURLToPath } from "url";
const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), nm = path.resolve(process.argv[2] || path.join(kok, "node_modules"));
const { build } = createRequire(path.join(kok, "../sadece-sehir/x.js"))("esbuild");
await build({ entryPoints: [path.join(kok, "kaynak/oda.js")], bundle: true, minify: true, format: "iife", target: "es2021", nodePaths: [nm], outfile: path.join(kok, "oda.js"), legalComments: "eof" });
