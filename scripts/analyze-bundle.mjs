#!/usr/bin/env node

// Bundle analysis script for MathGenius.
// Run: node scripts/analyze-bundle.mjs

import { execSync } from "child_process";
import { readFileSync, readdirSync, statSync } from "fs";
import { join, extname } from "path";

const DIST_DIR = ".output";
const MAX_INITIAL_KB = 200;

console.log("🔨 Building for production...\n");

try {
  execSync("npm run build", { stdio: "inherit" });
} catch {
  console.error("❌ Build failed.");
  process.exit(1);
}

console.log("\n📊 Analyzing bundle sizes...\n");

function walkDir(dir, files = []) {
  try {
    const entries = readdirSync(dir);
    for (const entry of entries) {
      const full = join(dir, entry);
      const stat = statSync(full);
      if (stat.isDirectory()) {
        walkDir(full, files);
      } else {
        files.push({ path: full, size: stat.size });
      }
    }
  } catch {
    // directory might not exist
  }
  return files;
}

const files = walkDir(DIST_DIR);
const jsFiles = files.filter((f) => extname(f.path) === ".js");
const cssFiles = files.filter((f) => extname(f.path) === ".css");

const totalJs = jsFiles.reduce((sum, f) => sum + f.size, 0);
const totalCss = cssFiles.reduce((sum, f) => sum + f.size, 0);

const formatKB = (bytes) => (bytes / 1024).toFixed(1) + " KB";

console.log("─".repeat(60));
console.log(`  JS files:  ${jsFiles.length} totaling ${formatKB(totalJs)}`);
console.log(`  CSS files: ${cssFiles.length} totaling ${formatKB(totalCss)}`);
console.log("─".repeat(60));

// Top 10 largest JS files
console.log("\n📦 Top 10 largest JS chunks:\n");
jsFiles
  .sort((a, b) => b.size - a.size)
  .slice(0, 10)
  .forEach((f, i) => {
    const rel = f.path.replace(DIST_DIR + "/", "");
    console.log(`  ${i + 1}. ${formatKB(f.size).padStart(10)}  ${rel}`);
  });

console.log("\n" + "─".repeat(60));

if (totalJs / 1024 > MAX_INITIAL_KB * 5) {
  console.log(`\n⚠️  Total JS bundle (${formatKB(totalJs)}) is large. Consider:`);
  console.log("   - Lazy-loading recharts, katex, jspdf");
  console.log("   - Checking for duplicate dependencies");
  console.log("   - Using dynamic imports for heavy pages");
} else {
  console.log(`\n✅ Bundle size looks reasonable (${formatKB(totalJs)} JS).`);
}

console.log("");
