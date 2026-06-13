import re
import uuid
from datetime import datetime, timezone

from flask import (
    Flask, render_template, request, redirect, url_for,
    jsonify, make_response, abort,
)
from flask_login import (
    LoginManager, login_user, logout_user, current_user,
)
from werkzeug.security import generate_password_hash, check_password_hash

from config import Config
from database import db
from models import (
    Office, User, Fish, seed_if_empty, ensure_columns,
    STYLES, SPECIES, PATTERNS, ACCESSORIES, HATS, OUTFITS, THEMES, EVENTS, COLOURS,
    STYLE_IDS, SPECIES_IDS, PATTERN_IDS, ACCESSORY_IDS,
    HAT_IDS, OUTFIT_IDS, THEME_IDS, EVENT_IDS, CONTINUOUS_EVENTS,
)

app = Flask(__name__)
app.config.from_object(Config)
db.init_app(app)

login_manager = LoginManager(app)
login_manager.login_view = "login"


@login_manager.user_loader
def load_user(user_id):
    return db.session.get(User, int(user_id))


with app.app_context():
    db.create_all()
    ensure_columns()
    seed_if_empty()


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

COLOUR_RE = re.compile(r"^#[0-9a-fA-F]{6}$")


def clamp(value, lo, hi, default):
    try:
        v = float(value)
    except (TypeError, ValueError):
        return default
    return max(lo, min(hi, v))


def truthy(v):
    return v in (True, "true", "True", "1", 1, "on")


def get_guest_token():
    return request.cookies.get("fish_token")


def find_my_fish(office):
    if current_user.is_authenticated:
        f = Fish.query.filter_by(office_id=office.office_id,
                                 owner_user_id=current_user.user_id).first()
        if f:
            return f
    token = get_guest_token()
    if token:
        return Fish.query.filter_by(office_id=office.office_id,
                                    guest_token=token, owner_user_id=None).first()
    return None


def safe_next(default):
    nxt = request.args.get("next") or request.form.get("next") or ""
    return nxt if nxt.startswith("/") and not nxt.startswith("//") else default


def get_office(slug):
    return Office.query.filter_by(slug=slug).first_or_404()


def apply_fish_fields(fish, data):
    """Validate + write appearance/behaviour fields from a dict onto a fish."""
    name = (data.get("name") or "").strip()[:32]
    if name:
        fish.name = name
    colour = data.get("colour") or fish.colour
    fish.colour = colour if COLOUR_RE.match(colour) else "#ff8c42"
    colour2 = data.get("colour2") or fish.colour2
    fish.colour2 = colour2 if COLOUR_RE.match(colour2) else "#ffffff"
    fish.style = data.get("style") if data.get("style") in STYLE_IDS else fish.style
    fish.species = data.get("species") if data.get("species") in SPECIES_IDS else "fish"
    fish.pattern = data.get("pattern") if data.get("pattern") in PATTERN_IDS else "none"
    fish.hat = data.get("hat") if data.get("hat") in HAT_IDS else "none"
    fish.outfit = data.get("outfit") if data.get("outfit") in OUTFIT_IDS else "none"
    fish.accessory = data.get("accessory") if data.get("accessory") in ACCESSORY_IDS else "none"
    fish.name_emoji = (data.get("name_emoji") or "")[:8]
    fish.speed = clamp(data.get("speed"), 0.2, 3.0, 1.0)
    fish.sway = clamp(data.get("sway"), 0.0, 3.0, 1.0)
    fish.size = clamp(data.get("size"), 0.6, 1.6, 1.0)
    fish.randomize = truthy(data.get("randomize"))
    return bool(name)


# ---------------------------------------------------------------------------
# Tank
# ---------------------------------------------------------------------------

@app.route("/")
def home():
    return redirect(url_for("tank", slug="test-office"))


@app.route("/tank/<slug>")
def tank(slug):
    office = get_office(slug)
    my_fish = find_my_fish(office)
    return render_template(
        "tank.html", office=office, my_fish=my_fish,
        styles=STYLES, species=SPECIES, patterns=PATTERNS, accessories=ACCESSORIES,
        hats=HATS, outfits=OUTFITS, colours=COLOURS,
        themes=THEMES, events=EVENTS,
    )


@app.route("/api/tank/<slug>/state")
def tank_state(slug):
    office = get_office(slug)
    return jsonify({
        "theme": office.theme,
        "night": office.night,
        "global_speed": office.global_speed,
        "global_sway": office.global_sway,
        "active_events": office.active_event_list(),
        "event": office.event,
        "event_at": office.event_at,
        "fish": [f.to_dict() for f in office.fish],
    })


# ---------------------------------------------------------------------------
# Tank-wide settings API
# ---------------------------------------------------------------------------

@app.route("/api/tank/<slug>/settings/theme", methods=["POST"])
def set_theme(slug):
    office = get_office(slug)
    theme = (request.get_json(silent=True) or {}).get("theme")
    if theme not in THEME_IDS:
        return jsonify({"ok": False}), 400
    office.theme = theme
    db.session.commit()
    return jsonify({"ok": True})


@app.route("/api/tank/<slug>/settings/tank", methods=["POST"])
def set_tank(slug):
    office = get_office(slug)
    data = request.get_json(silent=True) or {}
    if "global_speed" in data:
        office.global_speed = clamp(data["global_speed"], 0.2, 3.0, 1.0)
    if "global_sway" in data:
        office.global_sway = clamp(data["global_sway"], 0.0, 3.0, 1.0)
    if "night" in data:
        office.night = bool(data["night"])
    db.session.commit()
    return jsonify({"ok": True})


@app.route("/api/tank/<slug>/settings/event", methods=["POST"])
def trigger_event(slug):
    """One-shot events fire once. Continuous events toggle on/off and are
    returned so the button can stay highlighted."""
    office = get_office(slug)
    event = (request.get_json(silent=True) or {}).get("event")
    if event not in EVENT_IDS:
        return jsonify({"ok": False}), 400

    if event in CONTINUOUS_EVENTS:
        active = set(office.active_event_list())
        if event in active:
            active.discard(event)
            now_on = False
        else:
            active.add(event)
            now_on = True
        office.active_events = ",".join(sorted(active))
        db.session.commit()
        return jsonify({"ok": True, "continuous": True, "on": now_on})

    office.event = event
    office.event_at = datetime.now(timezone.utc).isoformat()
    db.session.commit()
    return jsonify({"ok": True, "continuous": False})


# ---------------------------------------------------------------------------
# Fish: create / edit / delete
# ---------------------------------------------------------------------------

@app.route("/api/tank/<slug>/fish/save", methods=["POST"])
def save_fish(slug):
    """Used by the overlay editor. Creates a new fish if fish_id is missing/0,
    otherwise edits the named fish. Returns the saved fish."""
    office = get_office(slug)
    data = request.get_json(silent=True) or {}
    fish_id = data.get("fish_id")

    new_cookie_token = None
    if fish_id:
        fish = db.session.get(Fish, int(fish_id))
        if fish is None or fish.office_id != office.office_id:
            abort(404)
    else:
        fish = Fish(office_id=office.office_id)
        if current_user.is_authenticated:
            fish.owner_user_id = current_user.user_id
        else:
            new_cookie_token = get_guest_token() or uuid.uuid4().hex
            fish.guest_token = new_cookie_token
        db.session.add(fish)

    if not apply_fish_fields(fish, data):
        return jsonify({"ok": False, "error": "Your fish needs a name!"}), 400

    db.session.commit()
    resp = make_response(jsonify({"ok": True, "fish": fish.to_dict()}))
    if new_cookie_token:
        resp.set_cookie("fish_token", new_cookie_token, max_age=60 * 60 * 24 * 3650)
    return resp


@app.route("/api/tank/<slug>/fish/<int:fish_id>/delete", methods=["POST"])
def delete_fish(slug, fish_id):
    office = get_office(slug)
    fish = db.session.get(Fish, fish_id)
    if fish is None or fish.office_id != office.office_id:
        abort(404)
    db.session.delete(fish)
    db.session.commit()
    return jsonify({"ok": True})


# ---------------------------------------------------------------------------
# Accounts (optional)
# ---------------------------------------------------------------------------

def claim_guest_fish(user):
    token = get_guest_token()
    if not token:
        return
    for f in Fish.query.filter_by(guest_token=token, owner_user_id=None).all():
        f.owner_user_id = user.user_id
    db.session.commit()


@app.route("/register", methods=["GET", "POST"])
def register():
    error = None
    if request.method == "POST":
        username = (request.form.get("username") or "").strip()[:64]
        password = request.form.get("password") or ""
        if len(username) < 2:
            error = "Username must be at least 2 characters."
        elif len(password) < 6:
            error = "Password must be at least 6 characters."
        elif User.query.filter_by(username=username).first():
            error = "That username is taken."
        else:
            user = User(username=username,
                        password_hash=generate_password_hash(password))
            db.session.add(user)
            db.session.commit()
            login_user(user, remember=True)
            claim_guest_fish(user)
            return redirect(safe_next(url_for("home")))
    return render_template("register.html", error=error)


@app.route("/login", methods=["GET", "POST"])
def login():
    error = None
    if request.method == "POST":
        username = (request.form.get("username") or "").strip()
        password = request.form.get("password") or ""
        user = User.query.filter_by(username=username).first()
        if user and check_password_hash(user.password_hash, password):
            login_user(user, remember=True)
            claim_guest_fish(user)
            return redirect(safe_next(url_for("home")))
        error = "Wrong username or password."
    return render_template("login.html", error=error)


@app.route("/logout")
def logout():
    logout_user()
    return redirect(url_for("home"))


if __name__ == "__main__":
    app.run(debug=True)
