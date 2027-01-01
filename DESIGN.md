# Design: one ink, many sheets

The site is printed. One navy ink and one pink run through every page, and only the paper changes. Every dotted picture is drawn by the same set of about 15,000 dots, which rearrange as you scroll: first Mayank's face, then each thing he built. Then his cursor puts the page together in front of you.

The lime is the leaves behind him in the original photo, and the navy is his jacket.

## Colour

| Token | Value | Use |
| --- | --- | --- |
| `--ink` | #141a33 | All text, dots and buttons |
| `--pink` | #ff3895 | The one accent: the guide cursor, one part of each picture, hover. Never on the portrait |
| `--lime` | #c8db3c | Hero and contact |
| `--gold` `--ice` `--lavender` `--mint` | #f7bb3f #a8d3ee #b9a9f5 #9fe3be | Bolo, Tern, Practice Desk, LifeSync |
| `--white` | #ffffff | Experience and the resume |

Sheets are flat and meet at a hard edge. No gradients or glass. Shadows are printed in dots.

## Type
**Darker Grotesque** (variable, self-hosted, OFL) for everything. Headings are 900 at 0.7 line height. It runs small, so body text is 1.4 to 1.8rem.

## Motion

Three things move, and each has one job.

### The guide builds (`src/components/Guide.jsx`)
An older version had eighteen cursors rebuilding the page. It was the best and the most annoying part: movement at the edge of your eye pulls attention whether you want it to or not, and a crowd of pointers makes it unclear which one is yours. So now there is one, with Mayank's name on it, and it does one thing at a time.
- `data-build="text"`: drags a box across a heading and the letters drop in.
- `data-build="frame"`: draws a screenshot's frame with its live size, then the picture wipes in.
- `data-build="spread"`: deals the phones out, each from the one before.
- `data-guide="Note"`: where it rests afterwards. Notes read "Mayank: It transcribes offline".

Each thing is built once, when you reach it. Anything you scroll past is finished at once, and several waiting at a time go faster. The cursor lives in the document, so it never follows the visitor's pointer, and it fades out when it has nothing to say.

### The dots live (`src/components/dots`)
- `shapes.js`: what they can draw, and how each picture moves. The hunter's eyes follow your pointer and he blinks, Tern's feathers beat, the lotus opens, Bolo's waveform talks. Pictures are dot maps in `src/assets/dots`, one pixel per dot on a hexagonal grid (red = ink, green = pink).
- `field.js`: one fixed WebGL canvas. `[data-dots]` elements reserve each picture's space, so the layout decides where dots go. Between pictures they fly, tied to the scroll and reversible; where text lies between, they fade out and gather again.
- **Pointer:** dots move out of the way. A press sends a ripple; holding gathers them into a ball that bursts when you let go.
- Drawing stops when no living picture is on screen.

### The print is loose (`src/components/Springs.jsx`)
Big letters lean away from the pointer and spring back. Buttons fill from where you touched them.

## Screens (`src/components/Screens.jsx`)
Real builds of the apps, run on invented sample data. Never a real account, project, path or recording.

## Fallbacks
- **Reduced motion:** nothing is hidden or built, pictures swap without flying, and nothing reacts to the pointer.
- **No WebGL:** the hero shows a printed copy of the portrait.
- **Scripts blocked or slow:** headings and screens show by themselves after 4 seconds.
