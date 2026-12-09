---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: ["about.html","rules.html","equipment.html","events.html","standings.html","register.html","coming-soon.html","style.css","script.js"]
---

# Surface brief: TKF website (all pages)

Scope: index, about, rules, equipment, events, standings, register, coming-soon. Visitor mode: Persuade.

Audience and job: first-timers in San Francisco, usually on a phone at night, arriving from a friend's link. They must understand the sport in one screen, believe it is safe and structured, and join the notify list. No next event is scheduled, so the notify list is the only primary action.

Proof and content: the rulebook, the provided safety kit, three club nights already run. No fight photography exists; mood board pins are reference only and never ship.

Constraints: static HTML, CSS and vanilla JS, no build step. Binding: Bebas Neue, Barlow Condensed, Barlow; amber #F5C518; existing copy and voice; skull mascot art.

## Direction contract

THESIS: The site is what a thermal camera sees. Heat means contact, and contact is the score. It refuses the fight-night poster: black ground, one neon accent, glowing edges, a stat row.

OWN-WORLD: False colour on a cold indigo ground, one ramp from indigo through violet, magenta and red to amber and white-hot. Amber is the hot end, so the hottest thing on any screen is the action. Bodies are rendered live as low-resolution banded heat fields on a wireframe grid floor. Sharp corners, camera-frame corner ticks, readouts set in Barlow Condensed with `//` annotations. No glows, no drop shadows, no cards.

STORY: The visitor sees two bodies in a circle, learns that where you get tagged decides the points, sees that the kit and referee make it safe, and joins the list.

FIRST VIEWPORT: A full-bleed live thermal feed of two fighters facing off inside the circle on a grid floor. The headline TASER KNIFE FIGHTING sits bottom left over the cold floor with the tagline and the amber GET NOTIFIED action beside it. The camera's temperature scale runs down the right edge and is the scoring table: LIMB 1, BODY 3, RING-OUT 1, HEAD DQ. Each entry is a button that makes that zone flare on the fighter.

Signature interaction: tag a zone, watch it bloom and cool. Motion grammar: heat rises fast and decays slowly; nothing bounces.

Cross-surface: navigation is ordered along the ramp and each page owns a temperature, from The Sport (coldest) to Enter the Circle (amber). The home page scrolls through the same ramp.

FORM: thermal camera feed, candidate 1 on the ordered list, chosen by the owner as the pick card. seed:d91104f3098251bc

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
