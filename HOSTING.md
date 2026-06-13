# Putting Fishtank online 🌐

This guide has two routes. Pick ONE.

- **Route A — PythonAnywhere** ← recommended for you (no GitHub, no command
  line, stays awake on free tier).
- **Route B — Render** (auto-deploys, but really wants GitHub).

Either way, the app is already prepared: it uses a proper production server
(gunicorn) and automatically uses whatever database the host provides, falling
back to a simple file-based database otherwise. You don't have to change code.

────────────────────────────────────────────────────────────────────────
## ROUTE A — PythonAnywhere (recommended)
────────────────────────────────────────────────────────────────────────

### 1. Make an account
Go to https://www.pythonanywhere.com and sign up for a free "Beginner" account.

### 2. Upload your project
- In the top menu click **Files**.
- Under "Directories" make a new folder called `fishtank`, click into it.
- Click **Upload a file** and upload every file from your project. Easiest way:
  zip your project, upload the zip, then open a **Bash console** (Consoles menu)
  and run:
  ```
  cd ~/fishtank
  unzip fishtank.zip      # if you uploaded a zip
  ```
  Make sure you end up with app.py, models.py, etc. directly inside
  `~/fishtank/` (not inside a second nested fishtank folder).

### 3. Install the libraries
In that same Bash console:
```
pip install --user -r ~/fishtank/requirements.txt
```

### 4. Create the web app
- Top menu → **Web** → **Add a new web app**.
- Click **Next** through the domain step (free accounts get
  `yourname.pythonanywhere.com`).
- Choose **Manual configuration** (NOT the "Flask" quick option).
- Choose **Python 3.10** (or whatever's newest).

### 5. Point it at your code
On the Web tab, find the **WSGI configuration file** link (something like
`/var/www/yourname_pythonanywhere_com_wsgi.py`). Click it, delete everything,
and paste this (replace `yourname` with your username):
```python
import sys
path = "/home/yourname/fishtank"
if path not in sys.path:
    sys.path.insert(0, path)

from wsgi import app as application
```
Save it.

### 6. Set your secret key
On the Web tab, scroll to **Environment variables** and add:
- Name: `SECRET_KEY`   Value: (mash your keyboard for a long random string)

### 7. Go live
Click the big green **Reload** button on the Web tab. Visit
`https://yourname.pythonanywhere.com/` — your tank should be swimming.

The database is a file (`fishtank.db`) on PythonAnywhere's persistent disk, so
your fish survive reloads. Done!

(Optional, for later) If you'd rather use their MySQL database, create one on
the **Databases** tab, then add an env var `MYSQL_URL` like
`mysql+pymysql://user:password@host/dbname` and `pip install --user pymysql`.
Not necessary to start.

────────────────────────────────────────────────────────────────────────
## ROUTE B — Render (if you change your mind about GitHub)
────────────────────────────────────────────────────────────────────────

### 1. Put the code on GitHub
Make a free account at https://github.com, create a new repository, and upload
the project files (you can drag-and-drop them in the browser via "Add file →
Upload files" — no command line needed).

### 2. Create the service on Render
- Sign up at https://render.com and connect your GitHub.
- **New → Blueprint**, pick your repo. Render reads the included `render.yaml`
  and sets up the web service **and** a free Postgres database automatically.
- Click **Apply**. First build takes a few minutes.

### 3. Go live
Render gives you `https://fishtank-xxxx.onrender.com`. The app auto-detects the
Postgres database from the `DATABASE_URL` Render injects — no config needed.

⚠️ Free tier note: the app **sleeps after 15 min of inactivity**, so the first
visit after a quiet spell takes ~30–60s to wake. For an always-on office
screen, upgrade that one web service to the **$7/month Starter** plan.

Every time you update the files on GitHub, Render redeploys automatically.

────────────────────────────────────────────────────────────────────────
## CONNECTING YOUR DOMAIN
────────────────────────────────────────────────────────────────────────

You bought a domain (e.g. `myfishtank.com`). Linking it means logging into
wherever you bought it (GoDaddy, Namecheap, Cloudflare, etc.) and editing its
**DNS records**.

### On PythonAnywhere
Custom domains need a **paid** plan ($5/month "Hacker" tier or above). Once
upgraded:
1. On the **Web** tab, type your domain into "Enter the domain name".
2. PythonAnywhere shows you a **CNAME target** (like
   `webapp-1234.pythonanywhere.com`).
3. At your domain registrar's DNS settings, add a **CNAME** record:
   - Host/Name: `www`
   - Value/Target: the CNAME target they gave you
4. To make the bare domain (`myfishtank.com` with no www) work, use your
   registrar's "domain forwarding" to send it to `www.myfishtank.com`.
5. Wait — DNS changes can take anywhere from minutes to a few hours.

### On Render
1. On your service → **Settings → Custom Domains → Add Custom Domain**.
2. Enter `www.myfishtank.com`. Render shows you a CNAME target.
3. At your registrar, add a **CNAME** record for `www` pointing to that target.
4. For the bare domain, add Render's apex/ALIAS record (Render shows the exact
   values) or use registrar forwarding.
5. Render issues a free HTTPS certificate automatically once DNS resolves.

### What the records mean (plain English)
- A **CNAME** says "this name is an alias for that other address."
- DNS propagation = the internet slowly learning your new setting. Be patient;
  if it's not live in an hour, recheck the record spelling.

────────────────────────────────────────────────────────────────────────
## WHICH FILES MATTER FOR HOSTING
────────────────────────────────────────────────────────────────────────
- `requirements.txt` — now includes `gunicorn` (the production server).
- `wsgi.py` — the entry point hosts use to start your app.
- `render.yaml` — only used by Render; harmless otherwise.
- `config.py` — auto-picks the database and reads SECRET_KEY from the host.
- everything else — your app, unchanged.

Your local `python app.py` still works exactly as before for development.
EOF
echo "guide written"