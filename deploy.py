import os, json, zipfile, requests, io
from pathlib import Path

TOKEN = os.environ.get("NETLIFY_AUTH_TOKEN")
if not TOKEN:
    raise SystemExit("Set NETLIFY_AUTH_TOKEN before deploying.")

SITE_DIR = Path(r"C:\Users\ercre\.openclaw\workspace\tkf-website")
HEADERS = {"Authorization": f"Bearer {TOKEN}"}

# Find or create site
sites = requests.get("https://api.netlify.com/api/v1/sites", headers=HEADERS).json()
site = next((s for s in sites if "tkf" in s.get("name", "")), None)

if not site:
    r = requests.post("https://api.netlify.com/api/v1/sites",
        headers={**HEADERS, "Content-Type": "application/json"},
        json={"name": "tkf-fighting"})
    site = r.json()
    print("Created:", site.get("name"), site.get("id"))
else:
    print("Using existing:", site.get("name"), site.get("id"))

site_id = site["id"]
site_name = site.get("name", "tkf-fighting")

# Zip files
buf = io.BytesIO()
with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as zf:
    for f in SITE_DIR.rglob("*"):
        if not f.is_file():
            continue
        rel = f.relative_to(SITE_DIR)
        if any(p.startswith(".") for p in rel.parts):
            continue
        if f.name in ("deploy.py",):
            continue
        zf.write(f, str(rel))
        print("+", f.name)

buf.seek(0)
zip_data = buf.read()
print(f"Zip: {len(zip_data):,} bytes")

resp = requests.post(
    f"https://api.netlify.com/api/v1/sites/{site_id}/deploys",
    headers={**HEADERS, "Content-Type": "application/zip"},
    data=zip_data)

d = resp.json()
print("State:", d.get("state"))
live_url = f"https://{site_name}.netlify.app"
print("LIVE:", live_url)
