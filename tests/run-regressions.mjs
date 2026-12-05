import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const output = mkdtempSync(join(tmpdir(), "leadradar-tests-"));
try {
  execFileSync(process.execPath, [
    "node_modules/typescript/bin/tsc", "--strict", "--esModuleInterop", "--skipLibCheck",
    "--module", "commonjs", "--target", "es2023", "--outDir", output,
    "tests/demo.test.ts",
  ], { stdio: "inherit" });
  execFileSync(process.execPath, ["--test", join(output, "tests/demo.test.js")], { stdio: "inherit" });
} catch (error) {
  process.exitCode = error.status || 1;
} finally {
  rmSync(output, { recursive: true, force: true });
}
