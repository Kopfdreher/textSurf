import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

for (const dir of ["src", "test"]) {
  for (const entry of fs.readdirSync(dir, { recursive: true })) {
    if (entry.endsWith(".js")) {
      execFileSync(process.execPath, ["--check", path.join(dir, entry)], {
        stdio: "inherit",
      });
    }
  }
}
