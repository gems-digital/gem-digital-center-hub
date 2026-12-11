#!/usr/bin/env node
// Render every ```mermaid block in the given Markdown files with mermaid-cli
// and fail on the first parse error of each block. Used by
// .github/workflows/mermaid.yml; runs the same way locally:
//
//   node scripts/mermaid-check.mjs omni-web/specs/diagram-kit.md
//   node scripts/mermaid-check.mjs --list <files…>      # extract only, no render
//
// Options: --mmdc "<command>" (default: $MMDC or "mmdc") ·
//          --puppeteer-config <file> (CI runners need --no-sandbox).
// Only top-level fences count: a ```mermaid inside a ````text example is not
// rendered by GitHub either, so it is not checked here.
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

/** @returns {{line: number, code: string}[]} line = 1-based line of the opening fence */
export function extractMermaidBlocks(text) {
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  const blocks = [];
  let open = null; // { char, len, mermaid, line, body: [] }
  lines.forEach((raw, i) => {
    if (open) {
      const close = raw.match(/^ {0,3}(`{3,}|~{3,})\s*$/);
      if (close && close[1][0] === open.char && close[1].length >= open.len) {
        if (open.mermaid) blocks.push({ line: open.line, code: open.body.join("\n") });
        open = null;
      } else if (open.mermaid) {
        open.body.push(raw);
      }
      return;
    }
    const fence = raw.match(/^ {0,3}(`{3,}|~{3,})\s*([^`\s]*)/);
    if (!fence) return;
    // A backtick fence's info string may not contain a backtick (CommonMark).
    if (fence[1][0] === "`" && raw.slice(raw.indexOf(fence[1]) + fence[1].length).includes("`")) return;
    open = {
      char: fence[1][0],
      len: fence[1].length,
      mermaid: fence[2].toLowerCase() === "mermaid",
      line: i + 1,
      body: [],
    };
  });
  // An unclosed fence runs to the end of the document, as GitHub renders it.
  if (open?.mermaid) blocks.push({ line: open.line, code: open.body.join("\n") });
  return blocks;
}

/** First meaningful lines of mmdc's error output, without the stack trace. */
export function summarizeError(output) {
  const lines = output.split("\n");
  const start = lines.findIndex((l) => l.startsWith("Error:"));
  if (start === -1) return lines.filter((l) => l.trim()).slice(-3).join(" | ");
  const kept = [];
  for (const l of lines.slice(start)) {
    if (/^\s+at |parseError \(|^\S+ \(https?:/.test(l) || !l.trim()) break;
    kept.push(l);
  }
  return kept.join(" | ");
}

function parseArgs(argv) {
  const opts = { list: false, mmdc: process.env.MMDC || "mmdc", puppeteer: null, files: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--list") opts.list = true;
    else if (a === "--mmdc") opts.mmdc = argv[++i];
    else if (a === "--puppeteer-config") opts.puppeteer = argv[++i];
    else opts.files.push(a);
  }
  return opts;
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const [cmd, ...cmdArgs] = opts.mmdc.split(" ").filter(Boolean);
  const dir = mkdtempSync(join(tmpdir(), "mermaid-check-"));
  let total = 0;
  let failed = 0;
  try {
    for (const file of opts.files) {
      const blocks = extractMermaidBlocks(readFileSync(file, "utf8"));
      for (const [n, block] of blocks.entries()) {
        total++;
        const where = `${file}:${block.line}`;
        if (opts.list) {
          console.log(`${where} (${block.code.split("\n").length} lines)`);
          continue;
        }
        const input = join(dir, `${total}.mmd`);
        writeFileSync(input, `${block.code}\n`);
        const args = [...cmdArgs, "-q", "-i", input, "-o", join(dir, `${total}.svg`)];
        if (opts.puppeteer) args.push("-p", opts.puppeteer);
        const run = spawnSync(cmd, args, { encoding: "utf8" });
        if (run.status === 0) {
          console.log(`ok    ${where} (block ${n + 1})`);
          continue;
        }
        failed++;
        const message = summarizeError(`${run.stderr ?? ""}\n${run.stdout ?? ""}`) || String(run.error ?? "mmdc failed");
        // "Parse error on line N" counts from the first line inside the fence.
        const at = message.match(/on line (\d+)/);
        const line = at ? block.line + Number(at[1]) : block.line;
        console.log(`FAIL  ${file}:${line} (block ${n + 1}) ${message}`);
        if (process.env.GITHUB_ACTIONS) console.log(`::error file=${file},line=${line}::${message}`);
      }
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  console.log(`${total} mermaid block(s) in ${opts.files.length} file(s), ${failed} failed`);
  process.exit(failed ? 1 : 0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
