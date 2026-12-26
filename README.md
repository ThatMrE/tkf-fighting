# TKF — Taser Knife Fighting

Official site for Taser Knife Fighting (TKF), a competitive electric blade-tag sport. Fencing meets paintball: two fighters, one circle, blunt non-incapacitating blades. Season 01 runs in San Francisco at Frontier Tower.

**Live:** [https://taserknives.com](https://taserknives.com)

## Local development

Static HTML, CSS, and JavaScript. There is no build step and no package install.

```bash
python3 -m http.server 8080
```

Open [http://localhost:8080](http://localhost:8080) for the home page. Other pages are `about.html`, `events.html`, `rules.html`, `equipment.html`, `standings.html`, `register.html`, and `play.html`.

## Preview and deploy

Hosting is Netlify. `netlify.toml` publishes the repository root.

The full site is served; there is no coming-soon gate. An email signup popup (built in `script.js`) and the notify form on `register.html` both post to Netlify Forms. `play.html` is a playable first-person mock-up of a bout; `tools/playtest.js` runs automated matches against it.

`deploy.py` uploads a zip to the Netlify API. Set `NETLIFY_AUTH_TOKEN` in the environment before running it. Do not commit tokens.
