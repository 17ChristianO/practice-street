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

## Adding a task
1. Add coach lines to the JSON block.
2. Add screen functions to `screens` (use `say("line_id")`, `sms(from, html)` for the phone, `hintSel` for "Show me where").
3. Add a shop card in `screens.hub` and any badge in `screens.badges`.

## Team workflow
Pull before you start (`git pull`), commit small, push often. Don't add inline `style=""` attributes; add a class in `css/styles.css` instead.
After changing anything, run `node tools/build-artifact.mjs` so the live demo copy matches.

Password words: "Make one for me" uses the EFF long wordlist (CC BY 3.0, https://www.eff.org/dice), filtered to 4–8 letter words.
