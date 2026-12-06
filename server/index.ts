import fs from "node:fs";
import path from "node:path";
import { createExpressApp } from "./app";

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=(.*)$/);
    if (m && !process.env[m[1]]) {
      process.env[m[1]] = m[2].trim();
    }
  }
}

loadEnvLocal();

const port = Number(process.env.EXPRESS_PORT || 4000);
const app = createExpressApp();

app.listen(port, () => {
  console.log(`Huurbaken Express API listening on http://localhost:${port}`);
});
