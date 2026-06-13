from datetime import datetime, timezone

from flask_login import UserMixin

from database import db

# ---------------------------------------------------------------------------
# Catalogues — the options the app offers (not database tables)
# ---------------------------------------------------------------------------

STYLES = [
    {"id": "chunky",  "label": "Chunky"},
    {"id": "sleek",   "label": "Sleek"},
    {"id": "pixel",   "label": "Pixel"},
    {"id": "classic", "label": "Classic"},
]

# Species change the body SHAPE (drawn in fish.js bodyFor*). "fish" uses the
# chosen style above; the others are their own distinct shapes.
SPECIES = [
    {"id": "fish",       "label": "Classic fish"},
    {"id": "puffer",     "label": "Pufferfish"},
    {"id": "eel",        "label": "Eel"},
    {"id": "seahorse",   "label": "Seahorse"},
    {"id": "shark",      "label": "Lil shark"},
]

# Patterns overlay on the body (drawn in fish.js patternSVG) using a second colour.
PATTERNS = [
    {"id": "none",    "label": "Plain"},
    {"id": "stripes", "label": "Stripes"},
    {"id": "spots",   "label": "Spots"},
    {"id": "belly",   "label": "Two-tone belly"},
    {"id": "fade",    "label": "Gradient fade"},
]

# Accessories stack ON TOP of hats + outfits (drawn in fish.js accessorySVG).
ACCESSORIES = [
    {"id": "none",     "label": "None"},
    {"id": "glasses",  "label": "Glasses"},
    {"id": "shades",   "label": "Sunglasses"},
    {"id": "monocle",  "label": "Monocle"},
    {"id": "bowtie",   "label": "Bow tie"},
    {"id": "mustache", "label": "Moustache"},
    {"id": "pipe",     "label": "Bubble pipe"},
    {"id": "earring",  "label": "Earring"},
]

HATS = [
    {"id": "none",       "label": "No hat"},
    {"id": "party",      "label": "Party hat"},
    {"id": "top",        "label": "Top hat"},
    {"id": "crown",      "label": "Crown"},
    {"id": "viking",     "label": "Viking helmet"},
    {"id": "wizard",     "label": "Wizard hat"},
    {"id": "pirate",     "label": "Pirate hat"},
    {"id": "chef",       "label": "Chef hat"},
    {"id": "beret",      "label": "French beret"},
    {"id": "roman",      "label": "Roman helmet"},
    {"id": "santa",      "label": "Santa hat"},
    {"id": "cowboy",     "label": "Cowboy hat"},
    {"id": "snorkel",    "label": "Snorkel"},
    {"id": "headphones", "label": "Headphones"},
    {"id": "flower",     "label": "Flower"},
]

OUTFITS = [
    {"id": "none",      "label": "No outfit"},
    {"id": "labcoat",   "label": "Lab technician"},
    {"id": "toga",      "label": "Roman toga"},
    {"id": "gladiator", "label": "Gladiator armour"},
    {"id": "cape",      "label": "Superhero cape"},
    {"id": "tux",       "label": "Tuxedo"},
    {"id": "scarf",     "label": "Cosy scarf"},
    {"id": "hula",      "label": "Hula skirt"},
    {"id": "lifevest",  "label": "Life vest"},
    {"id": "goldchain", "label": "Gold chain"},
]

THEMES = [
    {"id": "classic",   "label": "Classic Reef",      "emoji": "🪸", "preview": ["#0d7ea8", "#0a5e8c", "#062f52"]},
    {"id": "colosseum", "label": "Roman Colosseum",   "emoji": "🏛️", "preview": ["#3aa68f", "#2b7f70", "#14474a"]},
    {"id": "paris",     "label": "Sunken Paris",      "emoji": "🥖", "preview": ["#7a89c2", "#4a5a9e", "#232c5e"]},
    {"id": "atlantis",  "label": "Atlantis",          "emoji": "🔱", "preview": ["#2bb3c0", "#1b6e9e", "#2a1f63"]},
    {"id": "pirate",    "label": "Pirate Cove",       "emoji": "🏴‍☠️", "preview": ["#3d8a6d", "#2a6350", "#12332c"]},
    {"id": "neon",      "label": "Neon Abyss",        "emoji": "🪩", "preview": ["#0b1026", "#070b1c", "#03050f"]},
    {"id": "japan",     "label": "Koi Garden",        "emoji": "⛩️", "preview": ["#56b8c9", "#3a8aa3", "#1f4e63"]},
    {"id": "arctic",    "label": "Arctic Waters",     "emoji": "🧊", "preview": ["#a8dfee", "#6db5d8", "#2f6e96"]},
    {"id": "volcano",   "label": "Volcano Reef",      "emoji": "🌋", "preview": ["#7a2f23", "#4a1a14", "#1f0a08"]},
    {"id": "egypt",     "label": "Sunken Nile",       "emoji": "🐪", "preview": ["#d4a843", "#a87f2f", "#5e451a"]},
    {"id": "lagoon",    "label": "Tropical Lagoon",   "emoji": "🌺", "preview": ["#19c2d8", "#0e93b8", "#075e85"]},
    {"id": "city",      "label": "Sunken City",       "emoji": "🏙️", "preview": ["#5d6b7a", "#3a4654", "#1b222c"]},
]

# Events. "continuous": True ones toggle on/off and keep running; the rest
# fire once. The tank treats continuous toggles via the `active_events` set.
EVENTS = [
    {"id": "rain",      "label": "Rain",             "emoji": "🌧️", "continuous": True,  "desc": "Rain falls over the tank"},
    {"id": "snow",      "label": "Snow",             "emoji": "❄️",  "continuous": True,  "desc": "Gentle snowfall"},
    {"id": "lightning", "label": "Lightning",        "emoji": "⚡", "continuous": True,  "desc": "Storm flashes light up the water"},
    {"id": "bubbles",   "label": "Bubble storm",     "emoji": "🫧", "continuous": True,  "desc": "Extra bubbles everywhere"},
    {"id": "disco",     "label": "Disco mode",       "emoji": "🪩", "continuous": True,  "desc": "Disco ball + colour wash"},
    {"id": "santa",     "label": "Santa flyby",      "emoji": "🎅", "continuous": False, "desc": "Santa crosses the tank once"},
    {"id": "cat",       "label": "Visiting cat",     "emoji": "🐈", "continuous": False, "desc": "A cat strolls in and paws at fish"},
    {"id": "crab",      "label": "Crab visit",       "emoji": "🦀", "continuous": False, "desc": "A crab scuttles out of its cave"},
    {"id": "shark",     "label": "Shark!",           "emoji": "🦈", "continuous": False, "desc": "A shark silhouette glides past"},
    {"id": "treasure",  "label": "Treasure burst",   "emoji": "💰", "continuous": False, "desc": "A chest bursts with coins"},
    {"id": "jelly",     "label": "Jellyfish parade", "emoji": "🪼", "continuous": False, "desc": "Jellyfish drift up the tank"},
]

STYLE_IDS = {s["id"] for s in STYLES}
SPECIES_IDS = {s["id"] for s in SPECIES}
PATTERN_IDS = {p["id"] for p in PATTERNS}
ACCESSORY_IDS = {a["id"] for a in ACCESSORIES}
HAT_IDS = {h["id"] for h in HATS}
OUTFIT_IDS = {o["id"] for o in OUTFITS}
THEME_IDS = {t["id"] for t in THEMES}
EVENT_IDS = {e["id"] for e in EVENTS}
CONTINUOUS_EVENTS = {e["id"] for e in EVENTS if e["continuous"]}

COLOURS = [
    "#ff8c42", "#ffd23f", "#3bceac", "#0ead69",
    "#4cc9f0", "#4361ee", "#b5179e", "#f72585",
    "#ff595e", "#8ac926", "#a98467", "#f0f0f0",
]


# ---------------------------------------------------------------------------
# Tables
# ---------------------------------------------------------------------------

class Office(db.Model):
    __tablename__ = "office"

    office_id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(80), nullable=False)
    slug = db.Column(db.String(80), unique=True, nullable=False)

    theme = db.Column(db.String(40), nullable=False, default="classic")
    night = db.Column(db.Boolean, nullable=False, default=False)
    global_speed = db.Column(db.Float, nullable=False, default=1.0)
    global_sway = db.Column(db.Float, nullable=False, default=1.0)

    # comma-separated list of currently-on continuous events (e.g. "rain,disco")
    active_events = db.Column(db.String(255), nullable=False, default="")
    # last one-shot event + timestamp (tank screens replay newly-changed ones)
    event = db.Column(db.String(40), nullable=True)
    event_at = db.Column(db.String(40), nullable=True)

    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    fish = db.relationship("Fish", backref="office", lazy=True)

    def active_event_list(self):
        return [e for e in (self.active_events or "").split(",") if e]


class User(UserMixin, db.Model):
    __tablename__ = "user"

    user_id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(64), unique=True, nullable=False)
    password_hash = db.Column(db.String(256), nullable=False)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    fish = db.relationship("Fish", backref="owner", lazy=True)

    def get_id(self):
        return str(self.user_id)


class Fish(db.Model):
    __tablename__ = "fish"

    fish_id = db.Column(db.Integer, primary_key=True)
    office_id = db.Column(db.Integer, db.ForeignKey("office.office_id"), nullable=False)
    name = db.Column(db.String(32), nullable=False)

    colour = db.Column(db.String(16), nullable=False, default="#ff8c42")
    colour2 = db.Column(db.String(16), nullable=False, default="#ffffff")  # for patterns
    style = db.Column(db.String(20), nullable=False, default="chunky")
    species = db.Column(db.String(20), nullable=False, default="fish")
    pattern = db.Column(db.String(20), nullable=False, default="none")
    hat = db.Column(db.String(40), nullable=False, default="none")
    outfit = db.Column(db.String(40), nullable=False, default="none")
    accessory = db.Column(db.String(40), nullable=False, default="none")
    name_emoji = db.Column(db.String(8), nullable=False, default="")

    speed = db.Column(db.Float, nullable=False, default=1.0)    # 0.2 .. 3.0
    sway = db.Column(db.Float, nullable=False, default=1.0)     # 0.0 .. 3.0
    size = db.Column(db.Float, nullable=False, default=1.0)     # 0.6 .. 1.6
    # when True the fish picks its own random speed/sway so it doesn't move in sync
    randomize = db.Column(db.Boolean, nullable=False, default=False)

    guest_token = db.Column(db.String(64), nullable=True, index=True)
    owner_user_id = db.Column(db.Integer, db.ForeignKey("user.user_id"), nullable=True)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            "fish_id": self.fish_id,
            "name": self.name,
            "colour": self.colour,
            "colour2": self.colour2,
            "style": self.style,
            "species": self.species,
            "pattern": self.pattern,
            "hat": self.hat,
            "outfit": self.outfit,
            "accessory": self.accessory,
            "name_emoji": self.name_emoji,
            "speed": self.speed,
            "sway": self.sway,
            "size": self.size,
            "randomize": self.randomize,
        }


# ---------------------------------------------------------------------------
# Seed + lightweight migration
# ---------------------------------------------------------------------------

def ensure_columns():
    # This lightweight migration is for upgrading an existing SQLite file
    # (your laptop). On MySQL/Postgres, db.create_all() already made the
    # full schema, and PRAGMA isn't supported there — so skip it.
    if not db.engine.url.get_backend_name().startswith("sqlite"):
        return

    from sqlalchemy import text
    wanted = {
        "fish": {
            "style":      "VARCHAR(20) NOT NULL DEFAULT 'chunky'",
            "species":    "VARCHAR(20) NOT NULL DEFAULT 'fish'",
            "pattern":    "VARCHAR(20) NOT NULL DEFAULT 'none'",
            "colour2":    "VARCHAR(16) NOT NULL DEFAULT '#ffffff'",
            "accessory":  "VARCHAR(40) NOT NULL DEFAULT 'none'",
            "name_emoji": "VARCHAR(8) NOT NULL DEFAULT ''",
            "outfit":     "VARCHAR(40) NOT NULL DEFAULT 'none'",
            "speed":      "FLOAT NOT NULL DEFAULT 1.0",
            "sway":       "FLOAT NOT NULL DEFAULT 1.0",
            "size":       "FLOAT NOT NULL DEFAULT 1.0",
            "randomize":  "BOOLEAN NOT NULL DEFAULT 0",
        },
        "office": {
            "night":         "BOOLEAN NOT NULL DEFAULT 0",
            "global_speed":  "FLOAT NOT NULL DEFAULT 1.0",
            "global_sway":   "FLOAT NOT NULL DEFAULT 1.0",
            "active_events": "VARCHAR(255) NOT NULL DEFAULT ''",
            "event":         "VARCHAR(40)",
            "event_at":      "VARCHAR(40)",
        },
    }
    with db.engine.connect() as con:
        for table, cols in wanted.items():
            existing = {row[1] for row in con.execute(text(f"PRAGMA table_info({table})"))}
            for col, ddl in cols.items():
                if col not in existing:
                    con.execute(text(f"ALTER TABLE {table} ADD COLUMN {col} {ddl}"))
        con.commit()


def seed_if_empty():
    if Office.query.first() is not None:
        return

    office = Office(name="Test Office", slug="test-office")
    db.session.add(office)
    db.session.flush()

    # name, colour, style, species, pattern, hat, outfit, accessory
    defaults = [
        ("Bubbles",      "#ff8c42", "chunky", "fish",     "stripes", "party",  "none",      "none"),
        ("Captain Fins", "#4cc9f0", "sleek",  "fish",     "none",    "viking", "gladiator", "none"),
        ("Nigel",        "#0ead69", "chunky", "fish",     "spots",   "top",    "tux",       "monocle"),
        ("Sushi",        "#f72585", "sleek",  "fish",     "belly",   "none",   "scarf",     "shades"),
        ("Gandalfish",   "#b5179e", "chunky", "fish",     "fade",    "wizard", "cape",      "glasses"),
        ("Dr. Gill",     "#f0f0f0", "sleek",  "fish",     "none",    "none",   "labcoat",   "glasses"),
        ("8-Bit Bob",    "#8ac926", "pixel",  "fish",     "none",    "crown",  "none",      "none"),
        ("Sir Puff",     "#ffd23f", "chunky", "puffer",   "spots",   "none",   "bowtie",    "mustache"),
        ("Slinky",       "#0ead69", "chunky", "eel",      "stripes", "none",   "none",      "none"),
        ("Neddy",        "#4361ee", "chunky", "seahorse", "none",    "none",   "none",      "none"),
        ("Chompers",     "#9aa3ad", "sleek",  "shark",    "belly",   "none",   "none",      "shades"),
    ]
    for name, colour, style, species, pattern, hat, outfit, accessory in defaults:
        db.session.add(Fish(office_id=office.office_id, name=name, colour=colour,
                            style=style, species=species, pattern=pattern, hat=hat,
                            outfit=outfit, accessory=accessory, randomize=True))

    db.session.commit()
    print("Seeded database with Test Office and default fish.")
