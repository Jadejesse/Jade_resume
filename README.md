# Jade Chen · Interactive résumé V8.4

[View the live résumé](https://jadejesse.github.io/Jade_resume/) · [Open the résumé page](https://jadejesse.github.io/Jade_resume/#/resume)

GitHub Actions builds the Vite app on pushes to `main` and deploys `dist/` to GitHub Pages under `/Jade_resume/`. The original site is archived in `legacy/`.

## Preview

Use Node.js 20 or newer. In this folder, run `npm ci` and `npm run dev`, then open the local URL printed by Vite. The main routes are `#/` and `#/resume`. Section links such as `#/resume#skills` jump to individual sections.

- `npm run build` produces the normal split build in `dist/` for a local HTTP server. Use `npm run preview` to serve it.
- `npm run build:local` makes `local/Jade-Resume-V8.4.html` for opening directly in a recent Chrome, Edge or Safari browser. This file embeds all code, fonts, images, original Lo-fi track, click and Konami samples and the CV. It loads the chart module on demand, but all bytes travel with the file.
- The original 2:27 Lo-fi track starts on page load and loops. If the browser requires a gesture, the first click, tap or keypress starts playback. Use Lo-fi Music to pause or resume. Moving between Home and Resume keeps the current playhead and respects a manual pause. Reloading the document starts a fresh playback attempt. The weather and optional original avatar soundtrack use the internet. All interactions have local audio.
- The embedded recording is the original project's primary audio file from [Pixabay CDN](https://cdn.pixabay.com/audio/2022/05/27/audio_1808fbf07a.mp3), stored at `public/assets/audio/lofi.mp3`. The player uses the local file only.
- The click sound is the original [Mixkit sample 2568](https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3), included as `public/assets/audio/tile.mp3`.
- Tap the avatar ten times to reveal the wallpaper. On the first tap the browser preloads the [original avatar cue](https://cdn.pixabay.com/audio/2022/11/22/audio_3d52a1d6cc.mp3). The tenth tap plays that cue at volume 0.4 for up to five seconds when ready. The URL returned HTTP 403 during testing. If unavailable, the same tap immediately plays the bundled [original Konami cue](https://cdn.pixabay.com/audio/2021/08/04/audio_0625c1539c.mp3) instead. Closing the image stops either sound.
- The keyboard sequence ↑ ↑ ↓ ↓ ← → ← → B A plays the bundled Konami sound at its original volume of 0.3.
- Effects start automatically on both pages and use a lighter setting for narrow screens, low-power devices and data saver. The system reduced-motion setting still applies.

## Checks

Run `npm run lint` and `npm test`. The frame-budget tests simulate timestamps, not physical phone performance.

- On a phone, scroll down past the profile and back up. Check the current section, tap its button to expand the navigation, then jump to Skills. Verify that loading the chart does not move Projects.
- Open Skills and use the sun or moon button. The sky, profile skyline, navigation, glass and radar should change between neon green daylight and the original night colors. The current section and music should remain unchanged.
- With the network disconnected in the single-file build, tap the avatar nine times. Each tap should click quietly without a visible counter. The next tap should play the separate unlock cue and open the five-second image. Check that the sequence can repeat. Verify that the music control and PDF download still work. With WebGL unavailable, the separate sky layers still supply the glow.
- For speed measurements, use the normal split build on an actual phone. Compare sustained scrolling, rotation and foreground recovery under the same conditions.

## Project map

- `src/data` contains the résumé text. The existing PDF is in `public/`.
- `src/config/effects.config.js` sets the normal and reduced rendering budgets.
- `ThreeBackground.jsx` draws stars, nebula and large independently pulsing lights. `frameBudget.js` adjusts mobile cadence and resolution. `SkyLight.jsx` paints the additional sky layers.
- `PointerFx.jsx` uses one canvas for the original mouse trail and sparks. The historical DOM-based effect files remain unmounted.
- `useResumeNavigation.js` tracks scroll position and updates the navigation. `MobileNavigation.css` handles the folding second row.
- The optimized mobile sky is a WebP encoding of the same 1920 × 1080 JPEG used on desktop.
