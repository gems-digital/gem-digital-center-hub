// node --test scripts/mermaid-check.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import { extractMermaidBlocks, summarizeError } from "./mermaid-check.mjs";

test("extracts a block with the line of its opening fence", () => {
  const md = "# T\n\n```mermaid\nflowchart LR\n  A --> B\n```\n";
  assert.deepEqual(extractMermaidBlocks(md), [{ line: 3, code: "flowchart LR\n  A --> B" }]);
});

test("ignores other languages and a mermaid example nested in a longer fence", () => {
  const md = "```text\nclassDef x\n```\n````markdown\n```mermaid\nflowchart LR\n```\n````\n";
  assert.deepEqual(extractMermaidBlocks(md), []);
});

test("does not close on a shorter or different fence", () => {
  const md = "````mermaid\nflowchart LR\n```\n~~~\n  A --> B\n````\n";
  assert.deepEqual(extractMermaidBlocks(md), [{ line: 1, code: "flowchart LR\n```\n~~~\n  A --> B" }]);
});

test("accepts tilde fences, indentation up to three spaces and CRLF", () => {
  const md = "   ~~~mermaid\r\nsequenceDiagram\r\n   ~~~\r\n";
  assert.deepEqual(extractMermaidBlocks(md), [{ line: 1, code: "sequenceDiagram" }]);
});

test("keeps an unclosed block, which GitHub renders to the end of the file", () => {
  assert.deepEqual(extractMermaidBlocks("```mermaid\nflowchart LR"), [{ line: 1, code: "flowchart LR" }]);
});

test("finds every block, in order", () => {
  const md = "```mermaid\na\n```\ntext\n```mermaid\nb\n```\n";
  assert.deepEqual(extractMermaidBlocks(md).map((b) => b.line), [1, 5]);
});

test("summarizes mmdc's parse error without the stack trace", () => {
  const out = [
    "Generating single mermaid chart",
    "",
    "Error: Parse error on line 3:",
    "...,stroke:#1a7f37 %% mới",
    "-----------------------^",
    "Expecting 'SEMI', got 'UNICODE_TEXT'",
    "Parser.parseError (https://mermaid-cli-intercept.invalid/x.mjs:1:2)",
    "    at #evaluate (file:///x.js:1:1)",
  ].join("\n");
  assert.equal(
    summarizeError(out),
    "Error: Parse error on line 3: | ...,stroke:#1a7f37 %% mới | -----------------------^ | Expecting 'SEMI', got 'UNICODE_TEXT'",
  );
});
