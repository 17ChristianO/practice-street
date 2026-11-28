// Checks the practice authenticator against the official RFC 6238 test values.
// Run: node tools/test-totp.cjs
const assert = require("node:assert/strict");
require("../js/practice-totp.js");
const T = globalThis.PracticeTOTP;
const key = new TextEncoder().encode("12345678901234567890"); // RFC 6238 appendix B, SHA-1

(async () => {
  const vectors = [[59, "94287082"], [1111111109, "07081804"], [1111111111, "14050471"], [1234567890, "89005924"], [2000000000, "69279037"], [20000000000, "65353130"]];
  for (const [t, want] of vectors) { assert.equal(await T.totp(key, t * 1000, 8), want); console.log(`PASS RFC 6238 at t=${t}`); }
  assert.equal(await T.totp(key, 59000), "287082"); console.log("PASS 6 digits by default");
  assert.equal(T.base32Encode(key), "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ"); assert.deepEqual(T.base32Decode("GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ"), key); console.log("PASS base32 round trip");
  const a = T.newSecret(), b = T.newSecret();
  assert.notEqual(a, b); assert(T.isValidSecret(a)); assert(!T.isValidSecret("abc<script>")); console.log("PASS keys are random and checked");
  const s = T.base32Encode(key), now = 1700000000000;
  assert(await T.verify(s, await T.totp(s, now), now));
  assert(await T.verify(s, await T.totp(s, now - 30000), now));
  assert(await T.verify(s, await T.totp(s, now + 30000), now));
  assert(!(await T.verify(s, await T.totp(s, now - 90000), now)));
  assert(!(await T.verify(s, "12 34", now)));
  console.log("PASS accepts now and one step either side, not more");
  assert.equal(T.secondsLeft(0), 30); assert.equal(T.secondsLeft(29000), 1); console.log("PASS countdown 30 to 1");
})().catch(e => { console.error("FAIL", e.message); process.exit(1); });
