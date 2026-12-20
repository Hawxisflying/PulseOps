/// <reference types="node" />
import { test } from "node:test";
import assert from "node:assert/strict";
import { validateUrl } from "../src/utils/safeUrl";

const blockedUrls = [
  "http://127.0.0.1",
  "http://localhost",
  "http://10.0.0.1",
  "http://192.168.1.1",
  "http://172.16.0.1",
  "http://169.254.169.254",
  "http://0.0.0.0",
  "http://[::1]",
  "http://[::ffff:127.0.0.1]",
  "ftp://example.com",
  "http://example.com:8080",
  "https://user:password@example.com"
];

for (const url of blockedUrls) {
  test(`Reject restricted URL: ${url}`, async () => {
    await assert.rejects(() => validateUrl(url));
  });
}

test("Allow public HTTPS endpoint", async () => {
  const result = await validateUrl(
    "https://1.1.1.1"
  );

  assert.equal(result.address, "1.1.1.1");
  assert.equal(result.url.protocol, "https:");
});