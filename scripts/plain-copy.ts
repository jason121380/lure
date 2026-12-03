/**
 * 全站文案去標點（改寫原始碼）：npx tsx scripts/plain-copy.ts [--check]
 *
 * 用 TypeScript AST 只改「含中文的字串常值、樣板字串片段與 JSX 文字」，
 * class 名稱、正規式、註解、程式結構都不碰。規則見 src/lib/plain.ts。
 * - 保留「｜」：PageHead 用它切 h1 主標與副標，標題（meta title）在 pageMetadata 才換成空白
 * - 含 {{待填 的字串不動（佔位格式要留著給 grep）
 * - 後台（admin）、資料庫結構、JSON-LD（lib/jsonld.ts）、console 記錄、plain.ts 本身不在範圍內
 * --check：只列出會改的地方，不寫檔
 */
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";
import { plain } from "../src/lib/plain";

const ROOT = path.resolve(__dirname, "..");
const SKIP = [/\/app\/admin\//, /\/lib\/admin\//, /\/components\/admin\//, /\/db\//, /\/lib\/plain\.ts$/, /\/lib\/jsonld\.ts$/];
const CJK = /[\u3000-\u303f\u3400-\u9fff\uff00-\uffef]/;
const check = process.argv.includes("--check");

function walk(dir: string, out: string[] = []) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) walk(p, out);
    else if (/\.(ts|tsx)$/.test(f.name) && !SKIP.some((r) => r.test(p))) out.push(p);
  }
  return out;
}

let total = 0;
for (const file of walk(path.join(ROOT, "src"))) {
  const src = fs.readFileSync(file, "utf8");
  const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true, file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const edits: { start: number; end: number; text: string }[] = [];

  const visit = (node: ts.Node) => {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) return;
    // console 記錄不是可見文字
    if (ts.isCallExpression(node) && /^console\./.test(node.expression.getText(sf))) return;
    let raw: string | null = null;
    let start = 0, end = 0, trim = true;
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      // 物件的鍵名不改
      if (node.parent && ts.isPropertyAssignment(node.parent) && node.parent.name === node) return;
      start = node.getStart(sf) + 1;
      end = node.getEnd() - 1;
      raw = src.slice(start, end);
    } else if (ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node)) {
      start = node.getStart(sf) + 1;
      end = node.getEnd() - (ts.isTemplateTail(node) ? 1 : 2);
      raw = src.slice(start, end);
      trim = false;
    } else if (ts.isJsxText(node)) {
      start = node.getStart(sf);
      end = node.getEnd();
      raw = src.slice(start, end);
      trim = false;
    }
    if (raw !== null && CJK.test(raw) && !raw.includes("{{待填")) {
      let next = plain(raw, { keepBar: true, trim });
      if (!trim) {
        // 片段：只在整段樣板的最前／最後去掉多出來的空白
        if (ts.isTemplateHead(node)) next = next.replace(/^ +/, "");
        if (ts.isTemplateTail(node)) next = next.replace(/ +$/, "");
      }
      // 只剩標點的片段（例如 join("、")）保留一個空白當分隔
      if (!next.trim() && raw.trim()) next = ts.isJsxText(node) ? "" : " ";
      if (ts.isStringLiteral(node) && next === " " && !trim) next = " ";
      if (next !== raw) edits.push({ start, end, text: next });
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  if (!edits.length) continue;
  total += edits.length;
  const rel = path.relative(ROOT, file);
  if (check) {
    for (const e of edits) console.log(`${rel}: ${JSON.stringify(src.slice(e.start, e.end))} → ${JSON.stringify(e.text)}`);
    continue;
  }
  let out = src;
  for (const e of edits.sort((a, b) => b.start - a.start)) out = out.slice(0, e.start) + e.text + out.slice(e.end);
  fs.writeFileSync(file, out);
  console.log(`${rel}: ${edits.length} 處`);
}
console.log(`共 ${total} 處${check ? "（--check，未寫檔）" : ""}`);
