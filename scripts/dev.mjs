#!/usr/bin/env node
// Runs Vite and the FastAPI service together: `npm run dev:all`.
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";

const isWin = process.platform === "win32";
const venv = isWin ? ".venv/Scripts/python.exe" : ".venv/bin/python";
const python = existsSync(venv) ? venv : isWin ? "python" : "python3";
const npx = isWin ? "npx.cmd" : "npx";

const children = [];

function run(name, command, args) {
  const child = spawn(command, args, { stdio: "inherit", shell: false });
  child.on("exit", (code) => {
    console.log(`[${name}] exited with code ${code}`);
    shutdown(code ?? 0);
  });
  children.push(child);
  return child;
}

function shutdown(code = 0) {
  for (const child of children) {
    if (!child.killed) child.kill();
  }
  process.exit(code);
}

run("api", python, [
  "-m",
  "uvicorn",
  "backend.app:app",
  "--reload",
  "--host",
  "127.0.0.1",
  "--port",
  process.env.AKJ_API_PORT || "8000",
]);
run("web", npx, ["vite"]);

process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));
