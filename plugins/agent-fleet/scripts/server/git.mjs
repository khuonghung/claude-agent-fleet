// The git collector: commits of each agent's branch over the base, and which reached integration.
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const run = promisify(execFile);

/** The package a file belongs to: `apps/api/src/x.ts` → `apps/api`; a file at the root → "(root)". */
const PACKAGE_ROOTS = new Set(["apps", "packages", "libs", "services", "modules", "crates", "plugins"]);
export function packageOf(file) {
  const parts = file.split("/");
  if (parts.length === 1) return "(root)";
  return PACKAGE_ROOTS.has(parts[0]) && parts.length > 2 ? `${parts[0]}/${parts[1]}` : parts[0];
}

async function git(dir, ...args) {
  try {
    const { stdout } = await run("git", ["-C", dir, ...args], { timeout: 15000, maxBuffer: 8 * 1024 * 1024, windowsHide: true });
    return stdout.trim();
  } catch {
    return "";
  }
}

/**
 * The branch the builders' work is merged into: the plan's `repo.integration`, else the branch the release manager
 * recorded in the roster (their worktree branch is the integration branch). None when neither is known yet.
 */
export function integrationOf(cfg, roster) {
  if (cfg.repo.integration) return cfg.repo.integration;
  const manager = cfg.agents.find((agent) => agent.role === "release-manager");
  return (manager && roster[manager.id]?.branch) || undefined;
}

export async function readGit(cfg, roster, tickets = []) {
  const { dir, base, baseline } = cfg.repo;
  const integration = integrationOf(cfg, roster);
  // A member's work is its worktree's branch and the ticket branches its `Fix:` lines name (one branch per ticket,
  // `fix/da-004-expired-session-401`); only branches that exist are read, so a typo in a ticket costs nothing.
  const heads = new Set((await git(dir, "for-each-ref", "--format=%(refname:short)", "refs/heads")).split("\n").filter(Boolean));
  const fixBranch = (fix) => String(fix ?? "").split("@")[0].trim();
  const own = cfg.agents
    .map((agent) => {
      const home = roster[agent.id]?.branch;
      const homeRef = home && home !== base && home.includes("/") ? home : undefined;
      const fixes = tickets.filter((t) => t.owner === agent.id).map((t) => fixBranch(t.fix));
      const refs = [...new Set([homeRef, ...fixes.filter((b) => b !== base && b !== integration && heads.has(b))].filter(Boolean))];
      return { agent: agent.id, branch: homeRef ?? refs[0], refs };
    })
    .filter(({ refs }) => refs.length > 0);
  // A named integration branch (often without a slash, made by the lead) is read too, as the integrator's.
  if (integration && !own.some(({ branch }) => branch === integration)) {
    const integrator = cfg.agents.find((agent) => agent.role === "release-manager") ?? cfg.agents.find((agent) => agent.launch === "self");
    own.push({ agent: integrator?.id ?? "lead", branch: integration, refs: [integration] });
  }
  // All git reads at once: a dozen members cost one round trip, not a dozen.
  const [reached, baseHead, reads] = await Promise.all([
    integration ? git(dir, "rev-list", `${base}..${integration}`) : "",
    git(dir, "rev-parse", "--short=8", base),
    Promise.all(
      own.map(({ refs }) =>
        Promise.all([
          // Several refs: newest first, a commit never before the ones built on it.
          git(dir, "log", "-n", "60", "--date-order", "--format=%H%x1f%h%x1f%cI%x1f%s%x1f%P", ...refs, "--not", base),
          // What the branches change over the base, as merges would bring them: lines, and files by package.
          ...refs.map((ref) => git(dir, "diff", "--numstat", `${base}...${ref}`)),
        ]),
      ),
    ),
  ]);
  const integrated = new Set(reached.split("\n").filter(Boolean));
  const branches = own.map(({ agent, branch, refs }, i) => {
    const [log, ...numstats] = reads[i];
    // A file two ticket branches both change (one cut from the other) counts once, at its larger change.
    const files = new Map();
    for (const line of numstats.flatMap((n) => (n ? n.split("\n") : []))) {
      const [add, del, file] = line.split("\t");
      if (!file) continue;
      const seen = files.get(file) ?? { add: 0, del: 0 };
      files.set(file, { add: Math.max(seen.add, Number(add) || 0), del: Math.max(seen.del, Number(del) || 0) });
    }
    const stat = { files: files.size, insertions: 0, deletions: 0 };
    const packages = {};
    for (const [file, { add, del }] of files) {
      stat.insertions += add;
      stat.deletions += del;
      const name = packageOf(file.includes(" => ") ? file.replace(/\{([^}]*) => ([^}]*)\}/, "$2").split(" => ").at(-1) : file);
      packages[name] = (packages[name] ?? 0) + 1;
    }
    return {
      agent,
      branch,
      refs,
      stat,
      packages,
      commits: log
        ? log.split("\n").map((line) => {
            const [hash, sha, at, subject, parents] = line.split("\x1f");
            return { sha, at, subject, merge: (parents ?? "").split(" ").length > 1, integrated: branch === integration || integrated.has(hash) };
          })
        : [],
    };
  });
  return { base, baseHead, baselineHead: baseline, baseUntouched: !baseline || baseHead.startsWith(baseline) || baseline.startsWith(baseHead), integration: integration ?? null, branches };
}
