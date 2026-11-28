# Practice Street

A pretend town where people with low digital confidence practise using online services safely:
protecting an email account (strong password, password manager, passkey, backup codes, account recovery),
booking a GP appointment, spotting scam texts, and paying a council tax bill.

Everything is fictional test data, nothing is saved (state lives only in the page's memory, with a 15-minute idle auto-wipe),
and every verification message is simulated on an on-screen pretend phone.

## Run it (VS Code Live Server)
1. Open this folder in VS Code.
2. Install the **Live Server** extension (Ritwick Dey) if you don't have it.
3. Right-click `index.html` → **Open with Live Server**. It opens at http://127.0.0.1:5500.

Any static server also works: `npx serve .` or `python3 -m http.server`.
Opening the file directly (file://) works too, but the ElevenLabs clips won't load that way.

## Practice navigation
- **Back** returns to the previous step and restores form entries. On the first step it returns to the street.
- **Retry this step** restarts the current step while keeping earlier steps. Quiz answers are reset without counting points twice.
- Navigation history is memory-only and is cleared on Home or Wipe.
- Run navigation checks with `node tools/test-navigation.cjs`.

## What's in it
- `index.html`: the app's markup and JavaScript. Each screen is a function in the `screens` object.
- `css/styles.css`: all styling, in numbered sections (tokens, layout, coach, phone, forms, each task, menu). Design rule: one accent colour, one filled button per screen, no flashing.
- Coach lines: the `<script id="coach-lines">` JSON block near the bottom of `index.html`.
- `audio/`: ElevenLabs clips + `manifest.json`. Lines without a clip use the browser's built-in voice.
- `tools/generate-voice.mjs`: records the coach lines with ElevenLabs.
- `tools/build-artifact.mjs`: makes `dist/artifact.html` for the claude.ai live demo link.

## Voice coach (ElevenLabs)
    ELEVENLABS_API_KEY=sk_... node tools/generate-voice.mjs          # all lines
    ELEVENLABS_API_KEY=sk_... node tools/generate-voice.mjs mail_home # just one line after editing it
Optional: `VOICE_ID=...` to change the voice. Commit the `audio/` folder afterwards.

## Scam phone call (ElevenLabs, several voices)
The pretend phone rings with a call from "Penny Bank". The caller asks for a code; the learner taps what they'd say
(they never need to speak), hangs up, looks at the warning signs, then practises dialling 159.
- Every word appears as a live caption, so it works with the sound off, with a screen reader, and for people who can't speak.
- The call's lines are in the `<script id="call-lines">` block. Each line has a role: `caller`, `line159` or `bank`.
- Record them with a different ElevenLabs voice per role:

      ELEVENLABS_API_KEY=sk_... node tools/generate-call-voices.mjs           # all call lines
      ELEVENLABS_API_KEY=sk_... node tools/generate-call-voices.mjs c_hello   # one line after editing it

  This writes `audio/call_<id>.mp3` and `audio/call-manifest.json`. Change voices with `CALLER_VOICE_ID`,
  `LINE159_VOICE_ID` or `BANK_VOICE_ID`. Without clips, the call uses the browser's voices, or captions only.
- Sam's new lines (`call_*` in coach-lines and coach-short) are recorded with `generate-voice.mjs` as usual.

## Practise on your own phone (2-step with an authenticator)
In Penny Mail's "Add a second lock", **Use an authenticator app on your own phone** shows a QR code.
The learner scans it with their own phone, which opens `phone.html`: a practice authenticator showing a new
6-digit code every 30 seconds. They type it into the laptop.
- The QR code holds only a random practice key, after `#` in the address, which browsers never send to a server.
  No name, number or email is used. The phone page removes the key from its address bar, and Delete (or closing the tab) removes it.
- Codes follow RFC 6238 (`js/practice-totp.js`, shared by both pages). Check it with `node tools/test-totp.cjs`.
- The phone must be able to open the site's address, so this needs the public web link (for example GitHub Pages),
  not Live Server's `127.0.0.1`. Without a smartphone, "Show the practice phone on this screen" works anywhere.
- QR codes are drawn by `vendor/qrcode.js` (qrcode-generator 1.4.4, MIT licence, Kazuhiko Arase), kept in the repo so nothing loads from elsewhere.

## Privacy protections
- **Real-details guard:** if anything typed looks like a real email address, UK phone number or bank card, it's cleared
  straight away (checked in the page, never kept or sent) and the learner is shown the pretend one to use. The pretend
  phone numbers are from Ofcom's ranges for TV and drama (for example 07700 900123), so they're never real.
- **Confidence question (1 to 5)** at the start and on the badges page, kept in memory only and shown in the Helper view.
- Text size and contrast settings are kept for this tab only (`sessionStorage`). No cookies, no `localStorage`.

## Adding a task
1. Add coach lines to the JSON block.
2. Add screen functions to `screens` (use `say("line_id")`, `sms(from, html)` for the phone, `hintSel` for "Show me where").
3. Add a shop card in `screens.hub` and any badge in `screens.badges`.

## Team workflow
Pull before you start (`git pull`), commit small, push often. Don't add inline `style=""` attributes; add a class in `css/styles.css` instead.
After changing anything, run `node tools/build-artifact.mjs` so the live demo copy matches.

Password words: "Make one for me" uses the EFF long wordlist (CC BY 3.0, https://www.eff.org/dice), filtered to 4–8 letter words.
