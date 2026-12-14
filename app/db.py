import os
import sqlite3

from flask import current_app, g


def obtenir_connexio():
    if "db" not in g:
        ruta_db = current_app.config["DATABASE"]
        directori = os.path.dirname(ruta_db)
        if directori:
            os.makedirs(directori, exist_ok=True)
        g.db = sqlite3.connect(ruta_db)
        g.db.row_factory = sqlite3.Row
    return g.db


def tancar_connexio(e=None):
    db = g.pop("db", None)
    if db is not None:
        db.close()


def inicialitzar_db():
    db = obtenir_connexio()
    db.execute(
        """
        CREATE TABLE IF NOT EXISTS puntuacions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nom TEXT NOT NULL,
            punts INTEGER NOT NULL,
            nivell INTEGER NOT NULL,
            data TEXT NOT NULL
        )
        """
    )
    db.commit()


def init_app(app):
    app.teardown_appcontext(tancar_connexio)
    with app.app_context():
        inicialitzar_db()
