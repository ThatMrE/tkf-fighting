---
name: TKF. Taser Knife Fighting
description: Electric blade tag seen through a thermal camera. One temperature ramp, cold indigo to white-hot, with amber reserved for the action.
colors:
  amber: "#F5C518"
  white-hot: "#FFF7CF"
  orange: "#F5851C"
  rose: "#B8174F"
  magenta: "#8C1396"
  violet: "#4A0F8E"
  indigo: "#1A0B5E"
  cold: "#07041A"
  blood: "#CC2200"
  blood-band: "#A31A05"
  ink: "#F3EEFF"
  ink-soft: "#C9BEEA"
  coal: "#12061F"
typography:
  display:
    fontFamily: "Bebas Neue, Arial Narrow, sans-serif"
    fontSize: "clamp(3.25rem, 8.6vw, 6rem)"
    fontWeight: 400
    lineHeight: 0.92
    letterSpacing: "0.01em"
  headline:
    fontFamily: "Bebas Neue, Arial Narrow, sans-serif"
    fontSize: "clamp(2.6rem, 6vw, 4.75rem)"
    fontWeight: 400
    lineHeight: 0.92
    letterSpacing: "0.01em"
  title:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "0.08em"
  lead:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "clamp(1.125rem, 1.6vw, 1.3rem)"
    fontWeight: 400
    lineHeight: 1.5
  body:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0.14em"
  note:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "0.1em"
  button:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.1em"
rounded:
  none: "0px"
spacing:
  pad: "clamp(20px, 4vw, 56px)"
  band: "clamp(72px, 10vw, 136px)"
  nav-h: "60px"
  wrap: "1240px"
components:
  button-primary:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.coal}"
    typography: "{typography.button}"
    rounded: "{rounded.none}"
    padding: "12px 26px"
    height: "52px"
  button-primary-hover:
    backgroundColor: "{colors.white-hot}"
    textColor: "{colors.coal}"
  button-primary-active:
    backgroundColor: "{colors.orange}"
    textColor: "{colors.coal}"
  button-line:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.none}"
    padding: "12px 26px"
    height: "52px"
  button-line-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.coal}"
  button-on-hot:
    backgroundColor: "{colors.white-hot}"
    textColor: "{colors.coal}"
    rounded: "{rounded.none}"
    padding: "12px 26px"
    height: "52px"
  button-on-hot-hover:
    backgroundColor: "{colors.coal}"
    textColor: "{colors.white-hot}"
  zone:
    backgroundColor: "rgba(7, 4, 26, 0.78)"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "12px 14px"
    height: "56px"
  zone-hover:
    backgroundColor: "{colors.violet}"
    textColor: "{colors.ink}"
  zone-pressed:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.coal}"
  zone-dq-pressed:
    backgroundColor: "{colors.white-hot}"
    textColor: "{colors.blood}"
  input:
    backgroundColor: "{colors.white-hot}"
    textColor: "{colors.coal}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "12px 14px"
    height: "52px"
  tag:
    backgroundColor: "transparent"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "5px 8px"
  tag-fill:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.coal}"
    rounded: "{rounded.none}"
    padding: "5px 8px"
  nav:
    backgroundColor: "{colors.cold}"
    textColor: "{colors.ink}"
    height: "{spacing.nav-h}"
  ticker:
    backgroundColor: "{colors.rose}"
    textColor: "{colors.ink}"
    padding: "13px 0"
  log-open:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.coal}"
---

# Design System: TKF. Taser Knife Fighting

## Overview

**Creative North Star: "The Thermal Camera"**

The site is what a thermal camera sees. Heat means contact, and contact is the score. Everything on screen sits somewhere on one temperature ramp that runs from a cold indigo ground through violet, magenta, rose and orange to amber and white-hot. Amber is the hot end, so the hottest thing on any screen is the action the visitor can take.

Temperature is also the structure. The six destinations are ordered along the ramp (The Sport, Rules, Equipment, Events, Standings, Enter the Circle), each page opens on its own temperature, and the home page scrolls through the same six bands in the same order. Figures are never photographs: bodies, the circle and the blade are drawn live on canvas as grayscale temperature, softened at low resolution, then mapped through a 22-band false-colour ramp so heat reads as contours. The only raster art is the owner's skull and skeleton mascot illustrations, blended onto the cold ground.

The attitude is rebellious and the structure is strict. Surfaces are flat, corners are square, edges are rules and camera ticks. The system refuses the fight-night poster: black ground, one neon accent, glowing edges, a stat row. There are no glows, no drop shadows and no cards.

**Key Characteristics:**
- One ramp, cold to hot, used as palette, navigation order and page structure.
- Full-bleed temperature bands instead of cards or panels.
- Live canvas thermal feeds framed by white-hot corner ticks, each with a `//` caption.
- Tall condensed uppercase display type over plain readable body copy.
- Zero radius, zero shadow, zero blur. Depth comes from temperature only.
- Motion grammar: heat rises fast and decays slowly; nothing bounces.

## Colors

A single false-colour temperature ramp plus a small set of inks; no colour exists outside the ramp's logic.

### Primary
- **Electric Amber** (`amber`): the hot end and the action. Primary buttons, the pressed scoring zone, the open slot in the event log, the Enter the Circle band, the TKF wordmark, the score values in the scoring table, the `.hot` word in a headline, text selection. Owner-binding brand colour.
- **White-Hot** (`white-hot`): the peak above amber. Hover state of the primary button, the focus ring on cold bands, feed corner ticks and captions, form field fill, the disqualification state (white-hot ground with blood text).

### Secondary
- **Furnace Orange** (`orange`): the Standings temperature and the pressed state of the primary button. Carries coal text, never light ink.
- **Contact Rose** (`rose`): the Events temperature and the ticker strip.

### Tertiary
- **Charged Magenta** (`magenta`): the Equipment temperature; scrollbar thumb.
- **Cool Violet** (`violet`): the Rules temperature; hover state of a scoring zone.
- **Deep Indigo** (`indigo`): the Sport temperature, the coldest band above the ground.
- **Blood** (`blood`): warning ink only. Disqualification text on white-hot, invalid field border, input caret, text-link hover underline on hot bands.
- **Blood Band** (`blood-band`): the darker blood used as a full band ground for the safety and conduct section on Rules, so light ink holds contrast (6.8:1).

### Neutral
- **Cold Ground** (`cold`): the camera's zero. Page background, nav bar, footer, hero and feed ground, and the neutral band between temperature bands.
- **Ink** (`ink`): default text on every band from cold through rose. Tinted toward violet, never pure white.
- **Soft Ink** (`ink-soft`): notes and readouts on the cold ground, footer headings and legal line. On the indigo to rose bands and the blood band, notes lift to `#EBDFFF` for contrast.
- **Coal** (`coal`): text on orange, amber and white-hot, and the border of fields and buttons on hot bands. Tinted toward violet, never pure black.

### Named Rules
**The Hot End Rule.** Amber marks what the visitor can do or what just scored. It is never a decorative fill, a divider or a background for passive content. If two things on one screen are amber, one of them is wrong unless both are the same action.

**The One Ramp Rule.** A band takes its ground from the ramp in ramp order: indigo, violet, magenta, rose, orange, amber, with cold as the reset. A page's opening band is its own temperature. Do not introduce a hue that is not a stop on the ramp.

**The Ink Flip Rule.** Light ink on cold through rose; coal on orange, amber and white-hot. A hot band carries the hot-context modifier so buttons, notes, focus rings and links flip with it (buttons become white-hot with a coal border, focus rings become coal).

**The Canvas Ramp Rule.** The live feeds use their own nine-stop, 22-band lookup ramp from near-black indigo to white-hot, with amber at 0.92. Scenes are authored in grayscale temperature only; colour is applied by the lookup, never painted directly.

## Typography

**Display Font:** Bebas Neue (with Arial Narrow, sans-serif)
**Body Font:** Barlow (with system-ui, sans-serif)
**Label/Mono Font:** Barlow Condensed (with Arial Narrow, sans-serif)

**Character:** A tall, tight, all-caps poster face for anything shouted, a condensed tracked face for anything the camera or the referee would print, and a plain humanist sans for anything a first-timer needs to read calmly. All three are self-hosted as woff2 in `assets/fonts` (latin and latin-ext; Bebas Neue 400, Barlow Condensed 600 and 700, Barlow 400 and 500) with `font-display: swap`.

### Hierarchy
- **Display** (400, clamp(3.25rem, 8.6vw, 6rem), 0.92, uppercase, balanced): page h1. The home hero runs clamp(3.5rem, 9.2vw, 6rem) with one word per line.
- **Headline** (400, clamp(2.6rem, 6vw, 4.75rem), 0.92, uppercase, balanced): band h2. The same face at smaller fixed sizes sets list numerals and names: 3.4rem log numbers, 2.4rem score values, 2.2rem board positions, 2rem pillar terms, 1.9rem log and score names, 1.75rem zone names, 1.4rem fact values.
- **Title** (Barlow Condensed 700, 1.25rem, 1.15, 0.08em, uppercase): h3 and column heads, usually over a 2px rule.
- **Lead** (Barlow 400, clamp(1.125rem, 1.6vw, 1.3rem), 1.5): the one paragraph directly under a heading.
- **Body** (Barlow 400, 1.0625rem, 1.6): running copy, capped at 66ch. Weight 500 inside form fields.
- **Label** (Barlow Condensed 700, 0.875rem, 0.14em, uppercase): table heads, fact terms, tags, feed captions (0.8125rem).
- **Note** (Barlow Condensed 600, 0.9375rem, 0.1em, uppercase): camera readouts and annotations, written in the owner's `// comment` form.
- **Button** (Barlow Condensed 700, 1.0625rem, 0.1em, uppercase): buttons; nav links use the same face at 0.9375rem and 0.12em.

### Named Rules
**The Three Voices Rule.** Bebas Neue shouts, Barlow Condensed annotates, Barlow explains. Never set running sentences in Bebas Neue and never set a headline in Barlow.

**The Readout Rule.** `//` annotations are camera readouts: feed captions, live status lines, page metadata under the lead, the disclosure that a feed is a render. They sit beside or below the thing they describe. They are not eyebrows stacked above headings.

**The Tabular Rule.** Scores and standings use tabular numerals so columns hold still.

## Layout

Pages are a vertical stack of full-bleed bands under a fixed 60px nav bar. Each band is one flat temperature with block padding of clamp(72px, 10vw, 136px); content sits in a centred wrapper of at most 1240px with side padding of clamp(20px, 4vw, 56px). Inner pages open with a page-head band in the page's own temperature (clamp(56px, 8vw, 104px) top, clamp(48px, 6vw, 80px) bottom), then alternate between the cold ground and temperature bands.

Inside a band the default is a two-column split at 1.1fr to 0.9fr with a gap of clamp(32px, 6vw, 88px), centred or top-aligned, optionally flipped; the body-map split uses a fixed 360px feed column. Vertical rhythm inside a column is a 20px stack, 24px after a heading, 32px before actions, 36px before a trailing link. Equal columns use auto-fit grids (260px minimum for kit columns, 300px for fact lists).

The home hero fills the viewport below the nav: a full-bleed live feed, copy bottom left over a horizontal cold fade, and the scoring scale on the right at min(300px, 30vw).

Responsive behaviour, as built:
- **900px and below:** nav collapses to a MENU / CLOSE text toggle. The open menu fills the screen as six stacked blocks, each filled with its own ramp temperature and set in 2.25rem display type, coal text on the two hot blocks.
- **820px and below:** splits become one column. The hero feed becomes a block 38svh tall (250px minimum) with a vertical fade, copy overlaps it by 34px, the two hero buttons share one row, and the scale becomes a 2 by 2 grid under a horizontal ramp bar.
- **760px:** the event log drops to two columns with detail and action spanning. **700px:** footer columns go to two. **640px:** the wide feed changes from 16:5.4 to 4:3. **520px:** pillar rows stack.

Touch targets: 52px buttons and fields, 56px scoring zones, 44px menu toggle, 64px minimum menu rows.

## Elevation & Depth

Flat. There are no box shadows, no text shadows, no blur and no glows anywhere in the stylesheet. Depth is conveyed by temperature: a hotter surface reads as nearer and more urgent than a colder one, and state changes move an element up the ramp (hover on a primary button goes amber to white-hot, a pressed zone goes cold to amber). The only overlays are the linear cold fades that keep hero copy legible over the feed, and the scale's 78 percent cold backing.

The mascot illustrations use `mix-blend-mode: lighten` so their black field disappears into the cold ground; they are only placed on cold.

### Named Rules
**The No Glow Rule.** Heat is shown by colour band, never by blur, bloom shadow or outer glow in CSS. The only bloom in the system is inside the canvas, drawn as grayscale and quantised by the ramp.

## Shapes

Square. Every corner is 0 radius: buttons, fields, tags, feeds, bands. Edges are drawn with rules instead of boxes: a 2px current-colour rule opens a list or table and sits under column heads, 1px current-colour rules at 24 to 34 percent opacity separate rows. Buttons, tags and fields carry a 2px border.

The recurring marks are the camera's own: 22px by 2px white-hot corner ticks inset 10px on all four corners of a feed frame; a 3px ramp gradient line along the bottom of the nav and the top of the footer columns; a 12px ramp bar down the left edge of the scoring scale. List markers are a 14px by 3px dash for allowed items and a 14px drawn cross for banned ones. The ticker separator is a 9px square rotated 45 degrees. The one icon is an 18px stroked arrow (2.4 stroke, square joins) inside primary actions.

## Components

Tactile, blunt and legible: big square targets that change temperature when touched.

### Buttons
- **Shape:** square (0 radius), 2px border, 52px minimum height, 12px 26px padding, 10px gap to the optional 18px arrow.
- **Primary:** amber fill and border, coal text.
- **Hover / Active / Focus:** hover heats to white-hot, active drops to orange; 0.18s on the system ease. Focus is a 2px white-hot outline offset 3px (coal on hot bands).
- **Line:** transparent with a current-colour border and ink text; fills with ink and flips to coal text on hover.
- **On hot bands:** primary becomes white-hot with a coal border and inverts to coal with white-hot text on hover; line becomes coal-outlined and fills coal with amber text.
- **Text link:** label face at 1rem, underlined 2px with a 6px offset; the underline turns amber on hover (blood on hot bands).

### Tags
- **Style:** label type in a 2px current-colour outline, 5px 8px padding, square.
- **Fill variant:** amber fill with coal text for the one status that is open or live.

### Bands
- **Corner Style:** square, full-bleed.
- **Background:** one ramp colour per band; cold is the reset band.
- **Shadow Strategy:** none, see Elevation & Depth.
- **Border:** none between bands; colours butt directly.
- **Internal Padding:** the band and pad spacing tokens.

### Inputs / Fields
- **Style:** used on the amber Enter the Circle band. White-hot fill, coal text, 2px coal border, square, 52px minimum height, 12px 14px padding, Barlow 500. Labels are label-face uppercase above the field; helper text drops back to sentence-case Barlow.
- **Focus:** 3px coal outline offset 2px and the fill brightens to pure white.
- **Error:** after user interaction an invalid field takes a blood border and a pale blood fill (`#FFE7DF`). Caret is blood.

### Navigation
- **Style:** fixed 60px cold bar with the 3px ramp line on its bottom edge. Wordmark: TKF in amber display type with the full name beside it in tracked soft ink (hidden at 900px and below).
- **Links:** label face 0.9375rem, 0.12em, uppercase, each with a 3px underline in its own page temperature (indigo and violet are lifted to `#5B43E6` and `#8B3FF2` so they show on the cold bar). Hover and current page turn the text amber. The last item is a compact 40px primary button.
- **Order:** The Sport, Rules, Equipment, Events, Standings, Enter the Circle. The order is the ramp and is not rearranged.
- **Mobile:** see Layout. Escape closes the menu and returns focus to the toggle.

### Thermal Feed (signature)
A canvas rendered by `thermal.js` inside a square-cornered frame with white-hot corner ticks and a white-hot `//` caption at the bottom or top. Scenes: `duel` (two fighters in guard on a perspective grid floor inside a taped circle), `circle` (top view, two bodies orbiting), `body` (one front-on figure whose selected zone heats to maximum), `blade` (warm grip, cold polymer, pulsing contact strip). Aspect ratios: square, 3:4.4 tall, 16:5.4 wide.

Rendering: heat is drawn at 1/2.5 scale and upsampled so edges soften, composited with lighten over a grayscale grid, given plus or minus 2 levels of noise, then mapped through the 22-band lookup. Frames are throttled to about 25 per second, paused off screen and when the tab is hidden. With reduced motion the feed renders a single still frame and a tag jumps straight to its landed state. Every feed has `role="img"` with a text description.

### Scoring Scale (signature)
The camera's temperature scale doubles as the scoring table. Four zone buttons (Head DQ, Body 3 PTS, Limb 1 PT, Ring-out 1 PT) hang off a 12px vertical ramp bar: zone name in display type, value in label type, on a 78 percent cold backing with hairline dividers. Pressing a zone turns it amber (head turns white-hot with blood text), fires the strike on the feed and writes a `//` readout into a polite live region. The same pattern drives the rules page, where the score table rows select zones on the body map. Until the visitor touches it, the hero plays an unprompted exchange every 5.6 seconds; that demo stops for good on first interaction and never runs under reduced motion.

Motion: the strike rises in 0.22s on a quartic ease-out, the heat mark decays exponentially over about a second, and the state clears after 3.4s. Fast up, slow down, no overshoot.

### Fact Lists, Score Table, Log, Board
Data is set as ruled rows, never boxed. Terms in label type on the left, values in display type on the right. In the score table the value column is amber and the disqualification row is white-hot with blood text. The event log is a four-column row (number, date, detail, status) where the open slot is a full amber row with coal text and a button, and past nights carry an outlined tag. The standings board is the same row language inside a horizontally scrollable wrapper.

### Ticker
A rose strip of label-type phrases separated by small ink diamonds, scrolling at 44s linear, paused on hover or focus, hidden from assistive tech. With reduced motion it stops and wraps.

### Entrance
One authored entrance only: hero copy wipes up into place (clip from the bottom, 18px rise, 0.9s on `cubic-bezier(0.16, 1, 0.3, 1)`, three children staggered 0.08s). Nothing else animates on scroll.

## Do's and Don'ts

### Do:
- **Do** give every new section a temperature from the ramp and keep sections in ramp order, with cold as the reset between them.
- **Do** reserve amber for the action and the score. On orange and amber bands the action becomes a white-hot button with a coal border.
- **Do** flip to coal text on orange, amber and white-hot, and add the hot-context modifier so focus rings and links flip too.
- **Do** draw any new figure, diagram or object as a thermal feed scene in grayscale temperature and let the 22-band ramp colour it.
- **Do** frame feeds with the corner ticks and caption them with a `//` readout in Barlow Condensed.
- **Do** keep every corner square and separate content with 2px and 1px current-colour rules.
- **Do** keep the nav in ramp order: The Sport, Rules, Equipment, Events, Standings, Enter the Circle.
- **Do** place mascot art only on the cold ground, with the lighten blend.
- **Do** respect reduced motion: still feeds, no ticker scroll, no demo exchange, no entrance.
- **Do** mirror any change to shared tokens, buttons or the renderer into `coming-soon.html`, which carries its own inline copy of both because every route is redirected to it.
- **Do** keep the owner's copy and voice as written; the system styles the words, it does not rewrite them.

### Don't:
- **Don't** add glows, drop shadows, text shadows or blur. Heat is a colour band, not a halo.
- **Don't** put content in cards, panels or rounded containers. Bands and ruled rows are the only containers.
- **Don't** build the fight-night poster: black ground, one neon accent, glowing edges, a stat row.
- **Don't** introduce a colour that is not a stop on the ramp, and don't use pure black or pure white as a surface.
- **Don't** use amber as decoration, for dividers, or for more than one kind of thing on a screen.
- **Don't** put amber text on rose (3.9:1) or light ink on orange or amber.
- **Don't** use photographs or mood board images as event photography; no fight photography exists. Feeds are labelled as renders.
- **Don't** paint colour directly into a feed scene; author temperature and let the lookup map it.
- **Don't** add bounce, spring or overshoot. Heat rises fast and decays slowly.
- **Don't** swap the three typefaces or set long sentences in Bebas Neue.
