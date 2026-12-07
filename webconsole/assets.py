"""Public console URLs mapped to the frontend files that implement each feature."""
from pathlib import Path


STATIC = Path(__file__).resolve().parents[1] / "frontend" / "static"
CITY_DIRECTORY = STATIC / "map" / "map-cities.json"

ASSETS = {"/": "index.html", "/app.js": "app.js", "/style.css": "style.css"}
for folder, names in {
    "map": ("city-map.html", "city-map.css", "city-map.js", "map-assessment.js", "map-cities.json",
            "map-view.js", "map-tools.js", "site-dialog.js", "activity-scenes.webp"),
    "knowledge": ("kb.js", "galaxy-view.html", "galaxy-layout.js", "galaxy-render.js", "galaxy-host.css"),
    "archives": ("archives.js", "reviews.js", "signoff.js"),
    "admin": ("accounts.js", "settings.js"),
    "shared": ("kb.css", "report-text.js"),
    "assets": ("district.png",),
}.items():
    for name in names:
        ASSETS["/" + name] = f"{folder}/{name}"

for asset in ("leaflet/leaflet.js", "leaflet/leaflet.css", "three/three.module.min.js", "three/three.core.min.js",
              "galaxy-view/view.js", "galaxy-view/force.js", "galaxy-view/styles.css", "galaxy-view/LICENSE.txt"):
    ASSETS["/vendor/" + asset] = "vendor/" + asset
