#!/usr/bin/env node
// Cross-platform launcher: prefers the project virtualenv, falls back to `python`.
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";

const venv =
  process.platform === "win32" ? ".venv/Scripts/python.exe" : ".venv/bin/python";
const python = existsSync(venv) ? venv : process.platform === "win32" ? "python" : "python3";

const child = spawn(
  python,
  [
    "-m",
    "uvicorn",
    "backend.app:app",
    "--reload",
    "--host",
    "127.0.0.1",
    "--port",
    process.env.AKJ_API_PORT || "8000",
  ],
  { stdio: "inherit" }
);

child.on("exit", (code) => process.exit(code ?? 0));
process.on("SIGINT", () => child.kill("SIGINT"));
process.on("SIGTERM", () => child.kill("SIGTERM"));
