#!/usr/bin/env node
/**
 * Build the site and publish dist/ to the gh-pages branch.
 *
 * GitHub Pages serves that branch at https://iveerdavinder-hub.github.io/portfolio/.
 * The commit is assembled in a throwaway repo in the temp folder, so the main
 * working tree, its index and its history are never touched. If gh-pages
 * already exists the new commit is built on top of it, so the push is a
 * normal fast-forward.
 */
import { execFileSync, execSync } from "node:child_process";
import { cpSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const PAGES_URL = "https://iveerdavinder-hub.github.io/portfolio/";

const git = (args, options = {}) =>
  String(execFileSync("git", args, { encoding: "utf8", ...options }) ?? "").trim();

console.log("› building");
execSync("npm run build", { stdio: "inherit" });

// Jekyll would otherwise strip files; the site is already static.
writeFileSync(join("dist", ".nojekyll"), "");

const remote = git(["remote", "get-url", "origin"]);

// The throwaway repo has no identity of its own; reuse the one main uses.
const authorName = git(["config", "user.name"]) || "AI KE JUGAADU";
const authorEmail = git(["config", "user.email"]) || "hello@aikejugaadu.com";

const tmp = mkdtempSync(join(tmpdir(), "akj-pages-"));

try {
  git(["-C", tmp, "init", "-q"]);

  console.log("› preparing gh-pages");
  let parent = "";
  try {
    git(["-C", tmp, "fetch", "-q", remote, "gh-pages"]);
    parent = git(["-C", tmp, "rev-parse", "FETCH_HEAD"]);
    git(["-C", tmp, "reset", "-q", "--hard", parent]);
  } catch {
    parent = "";
  }

  // Clear whatever the previous deploy left behind so removed files disappear.
  for (const entry of readdirSync(tmp)) {
    if (entry !== ".git") rmSync(join(tmp, entry), { recursive: true, force: true });
  }

  cpSync("dist", tmp, { recursive: true });

  git(["-C", tmp, "add", "-A", "."]);
  const message = "Deploy " + new Date().toISOString();
  git([
    "-c", `user.name=${authorName}`,
    "-c", `user.email=${authorEmail}`,
    "-C", tmp, "commit", "-q", "--allow-empty",
    "-m", message,
  ]);
  const commit = git(["-C", tmp, "rev-parse", "HEAD"]);

  console.log(`› pushing gh-pages${parent ? " (fast-forward)" : " (new branch)"}`);
  git(["-C", tmp, "push", remote, `${commit}:refs/heads/gh-pages`], {
    stdio: "inherit",
  });
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

console.log("› done — Pages redeploys in a few moments");
console.log("  " + PAGES_URL);
