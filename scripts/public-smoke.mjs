import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const probe = createServer();
await new Promise((resolve, reject) => {
  probe.once("error", reject);
  probe.listen(0, "127.0.0.1", resolve);
});
const address = probe.address();
assert.ok(address && typeof address !== "string");
const origin = `http://127.0.0.1:${address.port}`;
await new Promise((resolve, reject) =>
  probe.close((error) => (error ? reject(error) : resolve())),
);

// Child-only dummy configuration proves public routes do not depend on a real
// database. Never expose parent secrets or connect to the user's PostgreSQL.
const child = spawn(
  process.execPath,
  [
    require.resolve("next/dist/bin/next"),
    "start",
    "--hostname",
    "127.0.0.1",
    "--port",
    String(address.port),
  ],
  {
    cwd: fileURLToPath(new URL("../", import.meta.url)),
    env: {
      ...process.env,
      NODE_ENV: "production",
      FORCE_COLOR: "0",
      DATABASE_URL: "postgresql://smoke:smoke@127.0.0.1:1/no_database",
      NEXTAUTH_SECRET: randomBytes(32).toString("hex"),
      NEXTAUTH_URL: origin,
      PUBLIC_SIGNUP_ENABLED: "false",
    },
    stdio: ["ignore", "pipe", "pipe"],
  },
);
let logs = "";
const append = (chunk) => {
  logs = (logs + String(chunk)).slice(-8000);
};
child.stdout.on("data", append);
child.stderr.on("data", append);

try {
  const deadline = Date.now() + 30000;
  let ready = false;
  while (Date.now() < deadline && child.exitCode === null) {
    try {
      ready = (await fetch(origin, { signal: AbortSignal.timeout(2000) })).ok;
    } catch {
      /* The server has not bound its socket yet. */
    }
    if (ready) break;
    await delay(150);
  }
  assert.ok(
    ready,
    "Production server did not become ready. Build before running smoke checks.",
  );
  for (const [path, text] of [
    ["/", "Explore the live demo"],
    ["/demo", "Read-only demo."],
    ["/privacy", "Privacy notice"],
    ["/terms", "Terms of use"],
    ["/signup", "Account creation is currently closed."],
  ]) {
    const response = await fetch(origin + path, {
      signal: AbortSignal.timeout(10000),
    });
    assert.equal(response.status, 200, path);
    assert.ok(
      (await response.text()).includes(text),
      `${path}: missing expected content`,
    );
    console.log(`PASS public ${path}`);
  }
  for (const path of ["/account", "/applications/new"]) {
    const response = await fetch(origin + path, {
      redirect: "manual",
      signal: AbortSignal.timeout(5000),
    });
    assert.equal(response.status, 307, path);
    assert.ok(response.headers.get("location")?.includes("/login"), path);
    console.log(`PASS protected ${path}`);
  }
  const tutorial = await fetch(origin + "/api/tutorial-state", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ state: "COMPLETED" }),
    signal: AbortSignal.timeout(5000),
  });
  assert.equal(tutorial.status, 401);
  console.log("PASS anonymous tutorial mutation rejected");
  console.log(
    "Production public-route smoke checks passed with PostgreSQL intentionally unavailable.",
  );
} catch (error) {
  console.error(error.message);
  console.error(logs);
  process.exitCode = 1;
} finally {
  child.kill();
}
