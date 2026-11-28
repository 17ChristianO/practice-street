// Practice authenticator codes (TOTP, RFC 6238): HMAC-SHA1, 30-second steps, 6 digits.
// The laptop (index.html) and the learner's own phone (phone.html) both load this file.
// They share only a random practice key, so they make the same code at the same time.
// No name, number or email is ever involved, and nothing is sent anywhere.
(function (g) {
  "use strict";
  const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const STEP = 30, DIGITS = 6;

  function base32Encode(bytes) {
    let bits = 0, value = 0, out = "";
    for (const b of bytes) {
      value = (value << 8) | b; bits += 8;
      while (bits >= 5) { out += B32[(value >>> (bits - 5)) & 31]; bits -= 5; }
    }
    if (bits > 0) out += B32[(value << (5 - bits)) & 31];
    return out;
  }
  function base32Decode(text) {
    const clean = String(text).toUpperCase().replace(/[^A-Z2-7]/g, "");
    let bits = 0, value = 0; const out = [];
    for (const ch of clean) {
      value = (value << 5) | B32.indexOf(ch); bits += 5;
      if (bits >= 8) { out.push((value >>> (bits - 8)) & 255); bits -= 8; }
    }
    return new Uint8Array(out);
  }
  // a new random practice key (20 bytes, like real authenticator apps)
  function newSecret() { const b = new Uint8Array(20); g.crypto.getRandomValues(b); return base32Encode(b); }
  // the key arrives in a web address, so check it before using it
  const isValidSecret = s => /^[A-Z2-7]{16,64}$/.test(String(s));

  // HOTP (RFC 4226): HMAC-SHA1 of the counter, then "dynamic truncation"
  async function hotp(key, counter, digits = DIGITS) {
    const msg = new Uint8Array(8);
    let c = counter;
    for (let i = 7; i >= 0; i--) { msg[i] = c & 0xff; c = Math.floor(c / 256); }
    const k = await g.crypto.subtle.importKey("raw", key, { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
    const mac = new Uint8Array(await g.crypto.subtle.sign("HMAC", k, msg));
    const o = mac[mac.length - 1] & 0x0f;
    const bin = ((mac[o] & 0x7f) << 24) | (mac[o + 1] << 16) | (mac[o + 2] << 8) | mac[o + 3];
    return (bin % 10 ** digits).toString().padStart(digits, "0");
  }
  // TOTP: the counter is "how many 30-second blocks since 1970"
  function totp(secret, nowMs = Date.now(), digits = DIGITS) {
    const key = typeof secret === "string" ? base32Decode(secret) : secret;
    return hotp(key, Math.floor(nowMs / 1000 / STEP), digits);
  }
  // seconds until the code changes (30 down to 1)
  const secondsLeft = (nowMs = Date.now()) => STEP - (Math.floor(nowMs / 1000) % STEP);
  // accept the current code and one either side, in case the two clocks differ a little
  async function verify(secret, code, nowMs = Date.now()) {
    const typed = String(code).replace(/\D/g, "");
    if (typed.length !== DIGITS) return false;
    for (const drift of [0, -1, 1]) if (await totp(secret, nowMs + drift * STEP * 1000) === typed) return true;
    return false;
  }

  g.PracticeTOTP = { STEP, DIGITS, newSecret, isValidSecret, base32Encode, base32Decode, hotp, totp, secondsLeft, verify };
})(typeof window !== "undefined" ? window : globalThis);
