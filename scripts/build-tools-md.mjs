#!/usr/bin/env node
/*
 * Generates TOOLS.md from data/tools.json.
 *
 * data/tools.json is a copy of the file the product repo generates from the
 * server's own tool definitions and the permission gate each handler runs, so
 * this reference is a rendering of the server rather than a description of it.
 *
 *   node scripts/build-tools-md.mjs            write TOOLS.md
 *   node scripts/build-tools-md.mjs --check    fail if TOOLS.md is stale
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const data = JSON.parse(fs.readFileSync(path.join(ROOT, "data/tools.json"), "utf8"));
const OUT = path.join(ROOT, "TOOLS.md");
const check = process.argv.includes("--check");

const byName = new Map(data.tools.map((t) => [t.name, t]));

const access = (t) => (t.readOnly ? "read" : "write");

function flags(t) {
  const out = [];
  if (t.deletion === "soft") out.push("deletes, recoverable for 30 days");
  else if (t.deletion === "permanent") out.push("deletes permanently");
  else if (t.destructive) out.push("overwrites or unlinks");
  if (t.needsAdmin) out.push("admin only");
  if (t.needsConfirmation) out.push("confirmation required");
  return out.join(", ");
}

function permissions(t) {
  if (t.dynamicPermission) {
    return `\`<parent>.${t.dynamicPermission}\``;
  }
  if (!t.permissions.length) return "none";
  return t.permissions.map((p) => `\`${p.feature}.${p.action}\``).join(", ");
}

/* The Projects right of a role (Settings > Roles and permissions > Project management). */
const OPTION = {
  documents: "Documents",
  team: "Team",
  status: "Status",
  customer: "Customer access",
  plan: "Plan",
  money: "Money",
};
function requirementWords(r) {
  if (r === "manage") return "Create and manage projects";
  if (r === "money.view") return "Money at View or more";
  if (r === "hours.view") return "an option that shows hours, at View or more";
  if (r === "open") return "a role that opens the project";
  const [option, level] = r.split(".");
  if (level === "edit" && OPTION[option]) return `${OPTION[option]} at Edit`;
  throw new Error(`Unknown project right "${r}" in data/tools.json`);
}
function projectRights(t) {
  const reqs = t.projectRights ?? [];
  if (!reqs.length) return "";
  const words = reqs.map((alts) => {
    const text = alts.map(requirementWords).join(" or ");
    return reqs.length > 1 && alts.length > 1 ? `(${text})` : text;
  });
  return words.join(" and ");
}

const adminOnly = data.tools.filter((t) => t.needsAdmin).length;
const lines = [];

lines.push("# Tool reference");
lines.push("");
lines.push(
  `All ${data.counts.total} tools the server publishes, exactly as a connected client receives them. ` +
    "This file is generated from the server's own definitions; see [CONTRIBUTING](#keeping-this-file-honest) below.",
);
lines.push("");
lines.push("| | |");
lines.push("| --- | --- |");
lines.push(`| Tools | ${data.counts.total} |`);
lines.push(`| Read-only | ${data.counts.readOnly} |`);
lines.push(`| Can write | ${data.counts.write} |`);
lines.push(`| Can delete, recoverable for 30 days | ${data.counts.softDelete} |`);
lines.push(`| Can delete, permanent | ${data.counts.permanentDelete} |`);
lines.push(`| Overwrite or unlink existing data | ${data.counts.destructive - data.counts.softDelete - data.counts.permanentDelete} |`);
lines.push(`| Require a confirmation phrase | ${data.counts.needsConfirmation} |`);
lines.push(`| Restricted to workspace admins | ${adminOnly} |`);
lines.push(`| Behind a finance permission | ${data.counts.financeGated} |`);
lines.push(`| Behind a project right | ${data.counts.projectRightGated} |`);
lines.push(
  `| Read or change project money | ${data.counts.projectMoneyGated} (${data.counts.projectMoneyRead} read, ${data.counts.projectMoneyWrite} change) |`,
);
lines.push("");
lines.push(
  "The **Permission** column is the feature permission the handler checks before it does anything, " +
    "the same permission the SUNAGO Matrix interface checks. " +
    "The **Project right** column is the Projects right of your role, set in " +
    "Settings > Roles and permissions > Project management. When it lists several requirements, " +
    "all of them must hold, and \"or\" inside one requirement means any one is enough. " +
    "A workspace admin passes all of them, as in the app. " +
    "Where the Permission column says `none` and the Project right column is empty, the handler checks no feature permission itself: " +
    "the database applies row-level security and the app's own rules as you, " +
    "so the tool reaches what you can reach in Matrix. " +
    "Tools marked admin only refuse everyone who is not a workspace admin.",
);
lines.push("");
lines.push("## Contents");
lines.push("");
for (const g of data.groups) {
  lines.push(`- [${g.label}](#${g.label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}) (${g.tools.length})`);
}
lines.push("");

for (const g of data.groups) {
  const tools = g.tools.map((n) => byName.get(n)).filter(Boolean);
  lines.push(`## ${g.label}`);
  lines.push("");
  lines.push(g.blurb);
  lines.push("");
  lines.push("| Tool | Access | Permission | Project right | Notes |");
  lines.push("| --- | --- | --- | --- | --- |");
  for (const t of tools) {
    lines.push(
      `| \`${t.name}\` | ${access(t)} | ${permissions(t)} | ${projectRights(t)} | ${flags(t) || ""} |`,
    );
  }
  lines.push("");
  for (const t of tools) {
    if (t.summary) lines.push(`- **\`${t.name}\`** ${t.summary}`);
  }
  lines.push("");
}

lines.push("## Keeping this file honest");
lines.push("");
lines.push(
  "`data/tools.json` is generated in the product repository from the live tool definitions and " +
    "the permission gate in each handler, and copied here. `TOOLS.md` is rendered from it by " +
    "`scripts/build-tools-md.mjs`. Nothing in this file is written by hand, so a tool that changes " +
    "in the server changes here rather than quietly disagreeing with it.",
);
lines.push("");
lines.push("```bash");
lines.push("node scripts/build-tools-md.mjs --check   # fails if TOOLS.md is stale");
lines.push("```");
lines.push("");

const markdown = `${lines.join("\n")}`;
const existing = fs.existsSync(OUT) ? fs.readFileSync(OUT, "utf8") : null;

if (check) {
  if (existing !== markdown) {
    console.error("TOOLS.md is stale. Run: node scripts/build-tools-md.mjs");
    process.exit(1);
  }
  console.log(`TOOLS.md is up to date (${data.counts.total} tools).`);
} else {
  fs.writeFileSync(OUT, markdown, "utf8");
  console.log(`Wrote TOOLS.md - ${data.counts.total} tools in ${data.groups.length} groups.`);
}
