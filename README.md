# Floating Circles / Flow

A browser port of the submitted openFrameworks / ChucK project. Six opaque drifting circles use the original paths, radii, colors and downbeat pulse. The supplied 96-second recording is the master clock (120 BPM, 4/4, 48 bars). The browser plays the prerecorded track; it does not run ChucK or receive live OSC.

## Play

Open `index.html` in a browser (keep all files together), or serve this directory on a static host. Click **Start with sound**. Mouse or touch steers the circles. Use Space / Play to pause, R / Restart to restart, 1–3 to queue a palette for the next bar, arrow up/down for spread, F for fullscreen and H to hide the interface. Touch buttons provide equivalent controls. Fullscreen availability and audio volume behavior depend on the browser.

## Publish on GitHub Pages

1. Create a repository (e.g. `floating-circles`), public if using GitHub Free.
2. Upload the files in this folder, not the zip itself. Put `index.html` at the repository root.
3. Settings → Pages → Build and deployment → Deploy from a branch → `main` → `/ (root)` → Save.
4. Open the published link shown in Pages. Confirm you have permission to publish the supplied music and samples as part of this public work.

No installation, build step, external libraries or network dependencies are required. The original submission remains unchanged.
