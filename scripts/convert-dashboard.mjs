import fs from "fs";
import path from "path";

const srcPath = "c:/Users/Truelink/Downloads/src (1)/src/index.tsx";
const src = fs.readFileSync(srcPath, "utf8");
const m = src.match(/return c\.render\(\s*([\s\S]*)\s*\)\s*\}\)/);
if (!m) {
  console.error("no match");
  process.exit(1);
}

let jsx = m[1].trim();
jsx = jsx.replace(/\bclass=/g, "className=");
jsx = jsx.replace(/stop-color/g, "stopColor");
jsx = jsx.replace(/\breadonly\b/g, "readOnly");
jsx = jsx.replace(/<option selected>/g, '<option value="Build Muscle">');

jsx = jsx.replace(/style="([^"]+)"/g, (_, s) => {
  const parts = s
    .split(";")
    .filter(Boolean)
    .map((p) => {
      const [k, v] = p.split(":").map((x) => x.trim());
      const key = k.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
      return `${key}: '${v}'`;
    });
  return `style={{ ${parts.join(", ")} }}`;
});

const outDir = "src/components/dashboard/_generated";
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "dashboard-markup.txt"), jsx);
console.log("written", jsx.length, "chars");
