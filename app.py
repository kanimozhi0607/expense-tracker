import os, secrets, sqlite3
from functools import wraps
from flask import Flask, g, render_template, request, redirect, url_for, session, flash, abort
from werkzeug.security import generate_password_hash, check_password_hash

def load_secret():
    if os.environ.get("SECRET_KEY"):
        return os.environ["SECRET_KEY"]
    if not os.path.exists(".secret_key"):
        with open(".secret_key", "w") as f:
            f.write(secrets.token_hex(32))
    with open(".secret_key") as f:
        return f.read()

app = Flask(__name__)
app.config.update(SECRET_KEY=load_secret(), DATABASE="expenses.db", SESSION_COOKIE_SAMESITE="Lax")

SCHEMA = """
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, username TEXT UNIQUE NOT NULL, password TEXT NOT NULL);
"""

def db():
    if "db" not in g:
        g.db = sqlite3.connect(app.config["DATABASE"])
        g.db.row_factory = sqlite3.Row
        g.db.executescript(SCHEMA)
    return g.db

@app.teardown_appcontext
def close(_):
    if "db" in g:
        g.pop("db").close()

@app.before_request
def csrf():
    if request.method == "POST" and request.form.get("csrf") != session.get("csrf"):
        abort(400)

@app.context_processor
def helpers():
    session.setdefault("csrf", secrets.token_hex(16))
    return {"csrf": session["csrf"]}

def login_required(view):
    @wraps(view)
    def wrapped(*a, **kw):
        if "user_id" not in session:
            return redirect(url_for("login"))
        return view(*a, **kw)
    return wrapped

@app.route("/register", methods=["GET", "POST"])
def register():
    if request.method == "POST":
        name, pw = request.form["username"].strip(), request.form["password"]
        if not name or len(pw) < 8:
            flash("Enter a username and a password of 8+ characters.")
        else:
            try:
                with db() as c:
                    c.execute("INSERT INTO users(username,password) VALUES(?,?)", (name, generate_password_hash(pw)))
                flash("Account created. Please log in.")
                return redirect(url_for("login"))
            except sqlite3.IntegrityError:
                flash("That username is taken.")
    return render_template("auth.html", title="Register")

@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        u = db().execute("SELECT * FROM users WHERE username=?", (request.form["username"].strip(),)).fetchone()
        if u and check_password_hash(u["password"], request.form["password"]):
            session.clear()
            session["user_id"] = u["id"]
            return redirect(url_for("index"))
        flash("Wrong username or password.")
    return render_template("auth.html", title="Log in")

@app.post("/logout")
def logout():
    session.clear()
    return redirect(url_for("login"))

@app.get("/")
@login_required
def index():
    return render_template("index.html")

if __name__ == "__main__":
    app.run(debug=os.environ.get("FLASK_DEBUG") == "1")
