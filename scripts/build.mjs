/**
 * Zero-dependency Node.js build script for gvara.site.
 * Copies static HTML, CSS, JS, and PWA files into dist/ and injects
 * configured Vercel environment variables into dist/index.html as window.ENV
 * before js/main.js executes.
 */

import fs from "node:fs";
import path from "node:path";

const ROOT_DIR = process.cwd();
const DIST_DIR = path.join(ROOT_DIR, "dist");
const MODULE_SCRIPT_MARKER = '<script type="module" src="./js/main.js"></script>';

/**
 * Recursively copies a directory tree from src to dest.
 * @param {string} srcDir
 * @param {string} destDir
 */
function copyDirectory(srcDir, destDir) {
  fs.mkdirSync(destDir, { recursive: true });
  const entries = fs.readdirSync(srcDir, { withFileTypes: true });

  for (const entry of entries) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyDirectory(srcPath, destPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

/**
 * Reads supported Vercel/CI environment variables and parses structured JSON values safely.
 * @returns {Record<string, unknown>}
 */
function collectRuntimeEnv() {
  const env = {};

  if (process.env.FORM_ENDPOINT) {
    env.FORM_ENDPOINT = process.env.FORM_ENDPOINT.trim();
  }
  if (process.env.SITE_NAME) {
    env.SITE_NAME = process.env.SITE_NAME.trim();
  }
  if (process.env.WHATSAPP_COMMUNITY_URL) {
    env.WHATSAPP_COMMUNITY_URL = process.env.WHATSAPP_COMMUNITY_URL.trim();
  }

  if (process.env.FORM_FIELDS_MAP) {
    try {
      const parsedMap = JSON.parse(process.env.FORM_FIELDS_MAP);
      if (parsedMap && typeof parsedMap === "object" && !Array.isArray(parsedMap)) {
        env.FORM_FIELDS_MAP = parsedMap;
      }
    } catch {
      process.stderr.write("Warning: FORM_FIELDS_MAP is not valid JSON; using default mapping.\n");
    }
  }

  if (process.env.SCHOOLS) {
    const rawSchools = process.env.SCHOOLS.trim();
    try {
      const parsedSchools = JSON.parse(rawSchools);
      if (Array.isArray(parsedSchools) && parsedSchools.length > 0) {
        env.SCHOOLS = parsedSchools.map((item) => String(item).trim()).filter(Boolean);
      }
    } catch {
      const csvSchools = rawSchools
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
      if (csvSchools.length > 0) {
        env.SCHOOLS = csvSchools;
      }
    }
  }

  return env;
}

/**
 * Safely serializes an object for inline <script> injection, preventing </script> breakouts.
 * @param {Record<string, unknown>} data
 * @returns {string}
 */
function serializeForInlineScript(data) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

function build() {
  fs.rmSync(DIST_DIR, { recursive: true, force: true });
  fs.mkdirSync(DIST_DIR, { recursive: true });

  // Copy modular static folders
  copyDirectory(path.join(ROOT_DIR, "css"), path.join(DIST_DIR, "css"));
  copyDirectory(path.join(ROOT_DIR, "js"), path.join(DIST_DIR, "js"));

  // Copy PWA root assets
  for (const fileName of ["manifest.json", "sw.js"]) {
    const srcFile = path.join(ROOT_DIR, fileName);
    if (fs.existsSync(srcFile)) {
      fs.copyFileSync(srcFile, path.join(DIST_DIR, fileName));
    }
  }

  // Transform index.html with optional window.ENV injection
  let html = fs.readFileSync(path.join(ROOT_DIR, "index.html"), "utf8");
  const injectedEnv = collectRuntimeEnv();
  const injectedKeys = Object.keys(injectedEnv);

  if (injectedKeys.length > 0) {
    if (!html.includes(MODULE_SCRIPT_MARKER)) {
      throw new Error(`Expected module script marker not found in index.html: ${MODULE_SCRIPT_MARKER}`);
    }
    const envScript = `<script>window.ENV=${serializeForInlineScript(injectedEnv)};</script>\n  `;
    html = html.replace(MODULE_SCRIPT_MARKER, `${envScript}${MODULE_SCRIPT_MARKER}`);
  }

  fs.writeFileSync(path.join(DIST_DIR, "index.html"), html, "utf8");
  process.stdout.write(
    `Build completed -> dist/ (injected ENV keys: ${injectedKeys.length ? injectedKeys.join(", ") : "none"})\n`
  );
}

build();
