# Fishtank 🐠

A silly underwater fish tank for offices. Anyone can add a fish — no account
needed. Everything is run from overlays *on top of* the tank, so you always
see your changes happening live.

## Running it on Windows

```
venv\Scripts\activate
python app.py
```
Open http://127.0.0.1:5000

The database (fishtank.db) creates itself on first run with a "Test Office"
and seven default fish across the different art styles. Upgrading keeps your
old fish — new columns are added automatically.

## How you use it

- **Add a fish** — top-right button, or "Add a new fish" inside Tank settings.
- **Edit any fish** — click it in the tank, or open Tank settings → Manage fish.
  Both open the editor as a side panel; the tank stays visible behind it.
- **Delete a fish** — in the editor, Advanced tab → Delete this fish.
- **Tank settings** — themes, events, tank-wide speed/bobbing, day/night,
  and the full fish list. Slides in from the right; scrolls; tank stays visible.

## Fish editor

- **Basics tab**: name, **art style** (Chunky / Sleek / Pixel / Classic),
  colour (12 swatches + picker), 15 hats, 10 outfits.
- **Advanced tab**: Random movement toggle (each fish picks its own speed &
  bobbing so they don't move in sync), plus manual Speed / Bobbing / Size
  sliders, and Delete.

## Tank settings

- **12 themes** (Classic Reef, Roman Colosseum, Sunken Paris, Atlantis, Pirate
  Cove, Neon Abyss, Koi Garden, Arctic, Volcano, Sunken Nile, Tropical Lagoon,
  Sunken City).
- **Events** — two kinds:
  - **Toggles** (stay running until turned off): Rain, Snow, Lightning,
    Bubble storm, Disco mode. The button stays highlighted while on.
  - **One-shots** (play once): Santa flyby, Visiting cat, Crab visit, Shark,
    Treasure burst, Jellyfish parade.
- **Day / night** toggle, **all-fish speed** and **all-fish bobbing** sliders.

Everything syncs: the tank polls every 4 seconds, so changes from any device
appear on the office screen within a few seconds.

## Adding more later

- **Hat**: add to `HATS` in `models.py` + a `case` in `hatSVG()` in `static/js/fish.js`.
- **Outfit**: add to `OUTFITS` + a `case` in `outfitSVG()`.
- **Style**: add to `STYLES` + a `body*` function in `fish.js` (register it in BODIES).
- **Theme**: add to `THEMES` in `models.py` + an entry in the `THEMES` object in `tank.html`.
- **Event**: add to `EVENTS` in `models.py` (set `continuous` true/false) + a
  player in `CONTINUOUS` or `ONESHOT` in `tank.html`.

## Note on art

All fish, hats, outfits and scenery are drawn as SVG in code, so each fish is
unique (its own style + colour + hat + outfit) and scales crisply on a big
screen — and it's all yours with no licensing strings for the public site
later. Pixel-style fish show smooth hats/outfits for now; fully-pixelated
costumes can be added per the steps above.

## File map

```
app.py                  Routes + JSON APIs (state, settings, fish save/delete, accounts)
models.py               Tables + catalogues (styles/hats/outfits/themes/events) + seed
database.py             SQLAlchemy setup
config.py               Settings (SQLite path, secret key)
templates/tank.html     The tank + settings overlay + editor overlay + events
templates/login.html    Login
templates/register.html Register
static/js/fish.js       Draws fish in 4 styles with hats + outfits (shared everywhere)
fishtank.db             The database (auto-created; delete to reset)
```
