# Rounded Div Scrolling

[View the live demo](https://gearnoodle.org/rounded-divs/)

A small, dependency-free scrolling experiment built with HTML, CSS, and vanilla JavaScript. White rounded panels reveal and collapse over a vivid blue background while their headings and body copy are pulled upward with the panel motion.

## What it does

- Reveals five fixed, rounded panels as their full-height scroll tracks cross the viewport.
- Moves each panel's title and copy through the complete reveal, so the content and panel settle at exactly the same time.
- Generates only the complete lines of copy that fit at the current width and height.
- Recalculates text layout after desktop resizing or a mobile orientation change.
- Locks the mobile stage height with a small `24px` bottom reserve, preventing expanding and collapsing browser controls from shifting the content.
- Ends with a GitHub link that fades into the final panel during its entrance.
- Uses `requestAnimationFrame`, passive scroll handling, cached layout measurements, and active-panel-only updates to keep scrolling lightweight.

## Run locally

No build step or dependencies are required. Serve the directory with any static web server, then open `index.html` in a browser.

For example:

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Files

- `index.html` contains the panel structure and linked GitHub icon.
- `style.css` defines the blue canvas, rounded clipping, typography, responsive spacing, and stable stage sizing.
- `script.js` handles fitted copy, scroll progress, content movement, mobile height locking, and the final icon reveal.
