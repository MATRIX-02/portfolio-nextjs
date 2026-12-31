# Design: one ink, many sheets

The site is printed. One navy ink and one candy pink run through every page, and only the paper changes. Every picture is drawn by the same set of about 15,000 dots, which rearrange as you scroll: first Mayank's face, then each thing he built.

The colours come from his portrait: the lime of the leaves behind him, the navy of his jacket. The pink is the stick of candy in his mouth. (His GitHub profile: "That is not a cigarette. It's candy.")

## Colour

| Token | Value | Use |
| --- | --- | --- |
| `--ink` | #141a33 | All text, dots and buttons |
| `--candy` | #ff3895 | The one accent: candy, guide cursor, one part of each picture, hover |
| `--lime` | #c8db3c | Hero and contact |
| `--gold` `--ice` `--lavender` `--mint` | #f7bb3f #a8d3ee #b9a9f5 #9fe3be | Bolo, Tern, Practice Desk, LifeSync |
| `--white` | #ffffff | Experience and the resume |

Sheets are flat and meet at a hard edge. No gradients, shadows or glass.

## Type
**Darker Grotesque** (variable, self-hosted, OFL) for everything. Headings are 900 at 0.7 line height; the round dots on its i's echo the halftone. It runs small, so body text is 1.4 to 1.8rem.

## The dots (`src/components/dots`)
- `shapes.js`: what they can draw. Pictures are dot maps in `src/assets/dots`, one pixel per dot on a hexagonal grid (red = ink, green = candy). Bolo's waveform, the "hi." and the ramp above Experience are drawn in code. Tern, LifeSync and Practice Desk use those projects' own artwork.
- `field.js`: one fixed WebGL canvas. Each section has a `[data-dots]` stage that reserves the picture's space, so the layout decides where dots go.
- **Scroll:** as a sheet slides up, dots fly to the next picture, tied to the scroll and reversible. Where text lies between two pictures (phones, and either side of the ramp), they fade out and gather again, so they never cross words.
- **Pointer:** dots move out of the way and spring back; a press sends a ripple.
- **Rest:** the loop stops when nothing is moving.

## The guide (`src/components/Guide.jsx`)
The old site had eighteen cursors. Movement at the edge of your eye pulls attention whether you want it to or not, so they competed with the reading, and a crowd of pointers makes it unclear which one is yours. Now there is one, with Mayank's name on it. It rests on one useful thing per section (`data-guide="note"`), moves only after you scroll, and never follows your pointer.

## Fallbacks
- **Reduced motion:** pictures swap without flying, nothing reacts to the pointer, the waveform holds still.
- **No WebGL or no script:** the hero shows a printed copy of the portrait and all the text stays.
