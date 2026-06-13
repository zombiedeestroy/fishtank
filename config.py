import os

BASE_DIR = os.path.abspath(os.path.dirname(__file__))


def _database_uri():
    """Pick the database automatically.

    - If the host gives us a DATABASE_URL (Render Postgres, etc.), use it.
    - Else if we set MYSQL_URL (PythonAnywhere), use that.
    - Otherwise fall back to a local SQLite file (your laptop, or
      PythonAnywhere's persistent disk).
    """
    url = os.environ.get("DATABASE_URL") or os.environ.get("MYSQL_URL")
    if url:
        # SQLAlchemy needs 'postgresql://' not the older 'postgres://'
        if url.startswith("postgres://"):
            url = url.replace("postgres://", "postgresql://", 1)
        return url
    return "sqlite:///" + os.path.join(BASE_DIR, "fishtank.db")


class Config:
    # Read the secret from the environment in production; fall back for local dev.
    SECRET_KEY = os.environ.get("SECRET_KEY", "dev-secret-change-me-before-going-live")

    SQLALCHEMY_DATABASE_URI = _database_uri()
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    # Recycle DB connections so MySQL/Postgres don't drop them after idle time
    SQLALCHEMY_ENGINE_OPTIONS = {"pool_pre_ping": True, "pool_recycle": 280}
