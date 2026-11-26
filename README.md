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
