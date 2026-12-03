// Finds user-facing string literals in TSX that are not routed through t().
// Usage: node scripts/audit-i18n.mjs [--json]
import ts from "typescript";
import fs from "node:fs";
import path from "node:path";

const ATTRS = new Set(["placeholder", "title", "aria-label", "alt", "label", "aria-description", "description"]);
const root = path.resolve("src");
const out = [];

function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.tsx$/.test(e.name) && fs.statSync(p).size > 0) scan(p);
  }
}
const looksLikeText = (s) => /[A-Za-z]{3,}/.test(s) && /\s|^[A-Z]/.test(s.trim()) && !/^[a-z0-9_\-:./#@[\]()%\s]+$/.test(s.trim()) ;

function scan(file) {
  const src = fs.readFileSync(file, "utf8");
  const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const rel = path.relative(process.cwd(), file);
  const add = (node, kind, text) => {
    const { line } = sf.getLineAndCharacterOfPosition(node.getStart());
    out.push({ file: rel, line: line + 1, kind, text: text.trim().replace(/\s+/g, " ").slice(0, 90) });
  };
  (function visit(n) {
    if (ts.isJsxText(n)) {
      const t = n.getText().trim();
      if (t && /[A-Za-z]{2,}/.test(t)) add(n, "jsx-text", t);
    } else if (ts.isJsxAttribute(n) && ATTRS.has(n.name.getText()) && n.initializer && ts.isStringLiteral(n.initializer)) {
      if (/[A-Za-z]{2,}/.test(n.initializer.text)) add(n, `attr:${n.name.getText()}`, n.initializer.text);
    } else if (ts.isJsxExpression(n) && n.expression && (ts.isStringLiteral(n.expression) || ts.isNoSubstitutionTemplateLiteral(n.expression))) {
      if (n.parent && ts.isJsxElement(n.parent) && /[A-Za-z]{2,}/.test(n.expression.text)) add(n, "jsx-expr-string", n.expression.text);
    } else if (ts.isConditionalExpression(n)) {
      for (const b of [n.whenTrue, n.whenFalse]) {
        if (ts.isStringLiteral(b) && looksLikeText(b.text) && ts.isJsxExpression(n.parent)) add(b, "ternary-string", b.text);
      }
    }
    ts.forEachChild(n, visit);
  })(sf);
}
walk(root);
if (process.argv.includes("--json")) console.log(JSON.stringify(out, null, 1));
else {
  const byFile = {};
  for (const o of out) (byFile[o.file] ??= []).push(o);
  for (const [f, items] of Object.entries(byFile)) {
    console.log(`\n${f} (${items.length})`);
    for (const i of items) console.log(`  ${i.line}\t${i.kind}\t${i.text}`);
  }
  console.log(`\nTOTAL: ${out.length}`);
}
