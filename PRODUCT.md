# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: first-timers in San Francisco who heard about Taser Knife Fighting and are curious. They arrive cold, often on a phone, often from a Luma link, a QR code at the venue, or a friend's message. Their job is to understand what the sport is within seconds, decide it is safe and worth a night, and get on the list for the next club night.

Secondary (confirmed to exist, not the priority): returning fighters checking schedule and standings.

## Product Purpose

The public website for Taser Knife Fighting (TKF), a competitive 1v1 electric blade tag sport. It explains the sport, its rules, equipment and competition classes, shows the season's events and standings, and converts curious visitors into people who show up.

Success: a first-time visitor knows what TKF is, believes it is safe and structured, and signs up to be notified or registers for an event.

## Positioning

"Electric blade tag. Fencing meets paintball." Two fighters, one circle, blunt low-voltage shock blades, points for tagging valid zones. Enough consequence to feel real, held inside a safe, refereed structure. The sport is rebellious; the safety standards are not.

## Operating Context

- Events are club nights at Frontier Tower, San Francisco: open ring at 6:30pm (anyone can step up), then a first-come-first-served mini tournament at 7:30pm.
- Registration happens on Luma. The site's own form collects name, email, competition class and weight division for the notify list.
- Blades, eye protection and gloves are provided. Fighters bring close-fitting clothing (natural fibers preferred) and closed-toed shoes.
- Hosted as a static site on Netlify. Every route currently serves `coming-soon.html` through a forced redirect in `netlify.toml`.

## Capabilities and Constraints

- Static HTML, CSS and vanilla JS. No build step, no framework.
- Pages: home, the sport, events, rules, equipment, standings, register, coming soon.
- Rules of record: body tag 3 points, limb 1, ring-out 1, yield 1, head or neck contact is a disqualification. First to 3 points wins a round, best of 3 rounds, 3 minutes per round maximum.
- Classes: Amateur (open, walk-in), Professional (qualifying), Exhibition (invitation). Weight divisions: Lightweight under 150 lbs, Middleweight 150 to 200, Heavyweight 200 and up.
- **No next event is scheduled** (confirmed December 2026). Club Nights #001 (Mar 16, 2026), #002 (Apr 9, 2026) and #003 (Apr 25, 2026) are history. The primary action is getting on the notify list until a date exists.
- Undecided: the next event date, whether Season 01 is closed, and when the coming-soon gate comes down.

## Brand Commitments

Confirmed binding by the owner:

- **Name and marks:** Taser Knife Fighting, TKF.
- **Copy and voice:** direct, declarative, rebellious but structured, dark humor welcome. Speaks to fighters ("Step into the circle"). Tagline "Electric blade tag. Fencing meets paintball." Catchphrase "No real blades. No real injuries. All real adrenaline." CTAs such as ENTER THE CIRCLE. Section labels in `// CODE-COMMENT` form.
- **Fonts:** Bebas Neue (display), Barlow Condensed (labels, buttons, nav), Barlow (body).
- **Amber accent:** electric amber `#F5C518` stays the primary color.
- **Skull mascot art:** the pink lightning skull and the electric skeleton illustrations stay in use.

## Evidence on Hand

- Three club nights were run in 2026. No tournament results were ever published: the standings table holds placeholders.
- Owner's mood board: the "Taser Knife Fighting" Pinterest board (175 pins), and 36 reference images plus 14 named brand images in the TKF Design System export.
- No photography or video of actual TKF fights exists in the project. Do not present mood board images as event photography.
- No testimonials, press, fighter profiles, or sponsor names. Do not invent them.

## Product Principles

1. Explain the sport before selling the night. A stranger must be able to say what TKF is after one screen.
2. Dangerous name, safe sport. Every page lets the safety structure be found without softening the attitude.
3. One action at a time. With no date set, that action is the notify list.
4. Never fake the scene. No invented results, fighters, crowds or dates.
5. Arrive as a character. The culture of monikers and themed gear is part of the product.
