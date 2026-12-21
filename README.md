# TKF — Taser Knife Fighting

Official site for Taser Knife Fighting (TKF), a competitive electric blade-tag sport. Fencing meets paintball: two fighters, one circle, blunt non-incapacitating blades. Season 01 runs in San Francisco at Frontier Tower.

**Live:** [https://taserknives.com](https://taserknives.com)

## Local development

Static HTML, CSS, and JavaScript. There is no build step and no package install.

```bash
python3 -m http.server 8080
```

Open [http://localhost:8080](http://localhost:8080) for the home page. Other pages are `about.html`, `events.html`, `rules.html`, `equipment.html`, `standings.html`, and `register.html`.

## Preview and deploy

Hosting is Netlify. `netlify.toml` publishes the repository root.

While the coming-soon gate is in place, Netlify rewrites page routes to `coming-soon.html`. That rule does not apply to the local server above, which serves each file directly. `favicon.svg` and `og.png` stay reachable in production so the placeholder can use a favicon and social preview. Remove the catch-all redirect in `netlify.toml` to bring the full site back online.

`deploy.py` uploads a zip to the Netlify API. Set `NETLIFY_AUTH_TOKEN` in the environment before running it. Do not commit tokens.
