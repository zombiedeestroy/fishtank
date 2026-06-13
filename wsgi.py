# Production entry point. Gunicorn (Render) and PythonAnywhere both import
# "app" from here. Your local "python app.py" still works as before.
from app import app

if __name__ == "__main__":
    app.run()
