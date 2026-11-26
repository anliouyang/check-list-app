# Ether · Four-Quadrant Checklist

A calm, single-page checklist that organises your day with the **Eisenhower matrix**
(urgency × importance) and colour-codes every task by the **effort** it demands.

No build step, no dependencies, no server required — just open `index.html`.

## Run it

```bash
open index.html          # macOS
# or, for a proper origin (recommended):
python3 -m http.server 8080
# → http://localhost:8080
```

## The four quadrants

| Quadrant | Urgency | Importance | Intent |
|---|---|---|---|
| **Do first** | urgent | important | Handle now |
| **Schedule** | not urgent | important | Protect time for it |
| **Delegate** | urgent | not important | Hand off or shortcut |
| **Let go** | not urgent | not important | Drop it |

## The effort colour code

| Colour | Level | Meaning |
|---|---|---|
| 🟣 Purple | **Intense** | Deep, uninterrupted focus required |
| 🔴 Red | **Hard work** | Sustained effort needed |
| 🟡 Yellow | **Attention** | Needs care, not stamina |
| 🟢 Green | **Light** | Little attention — fragmented time is fine |

The colour appears as a glowing edge on each card and as a tag, so you can scan a
quadrant and immediately see what you have the energy for. Within a quadrant, heavier
tasks float to the top.

## Using it

- **Add a task** — type it, pick urgency / importance / effort, press `Enter` or **Add**.
- **Re-sort** — drag any card into another quadrant to change its urgency/importance.
- **Complete** — click the round checkbox. Completed tasks sink to the bottom.
- **Filter by energy** — the colour tags tell you which tasks suit a 10-minute gap.
- **Load sample** — fill the matrix with a demo set of 14 tasks.
- **Clear completed** / **Reset day** — tidy up from the footer.

Everything is saved to `localStorage`, so your list survives a refresh. **Reset day**
clears it when you want a clean slate.

The first time you open the app (or after a reset) the sample tasks are loaded
automatically, so the matrix is never a blank page. Use **Load sample** to bring them
back at any time, or **Reset day** to start empty.

## Files

| File | Purpose |
|---|---|
| `index.html` | Structure and content |
| `styles.css` | The ethereal glass-and-light visual system |
| `app.js` | State, rendering, drag & drop, persistence |
| `slides.html` | A 6-slide, 3-minute presentation of the app |

## Presenting it

Open `slides.html` (or http://127.0.0.1:8080/slides.html) and present from the browser.

| Key | Action |
|---|---|
| `→` `Space` `Enter` / click | Next slide |
| `←` `Backspace` | Previous slide |
| `Home` / `End` | First / last slide |
| `N` | Toggle speaker notes |
| `T` | Start / pause the 3-minute countdown |
| `F` | Fullscreen |
| `Esc` | Close notes |

The deck is timed to ~3 minutes across six slides: **title (0:15) → the problem (0:35)
→ the four quadrants (0:40) → the effort colour code (0:40) → in practice (0:35) →
close (0:15)**. Speaker notes with timings sit under each slide.

To export a PDF, open the deck and print (`⌘P`) — the print stylesheet lays one slide
per landscape page.

## Design notes

The "ethereal" direction is built from four layers: a drifting aurora of blurred
colour blobs, frosted-glass panels with soft white borders, a light serif
(**Fraunces**) for headings against **Inter** for text, and a generous amount of
whitespace. Motion is slow and gentle, and is disabled automatically for anyone who
prefers reduced motion.

## Accessibility

- Full keyboard support for adding, completing and deleting tasks.
- `aria-pressed` on toggles, labelled icon buttons, `role="status"` toasts.
- Colour is never the only signal — every effort level is also named in text.
