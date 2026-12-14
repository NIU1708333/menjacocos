from datetime import datetime, timezone

from flask import Blueprint, jsonify, render_template, request

from .config_joc import obtenir_config
from .db import obtenir_connexio
from .laberint import LABERINT_NIVELL_1, validar_laberint

bp = Blueprint("rutes", __name__)


@bp.get("/")
def index():
    return render_template("index.html")


@bp.get("/api/laberint")
def obtenir_laberint():
    errors = validar_laberint(LABERINT_NIVELL_1)
    if errors:
        return jsonify({"error": "Laberint no vàlid"}), 500

    files = LABERINT_NIVELL_1
    return jsonify(
        {
            "amplada": len(files[0]),
            "alcada": len(files),
            "files": files,
        }
    )


@bp.get("/api/config")
def obtenir_config_joc():
    nivell_param = request.args.get("nivell")
    if nivell_param is None:
        nivell = 1
    else:
        try:
            nivell = int(nivell_param)
        except ValueError:
            return jsonify({"error": "El nivell ha de ser un enter més gran o igual que 1"}), 400
        if nivell < 1:
            return jsonify({"error": "El nivell ha de ser un enter més gran o igual que 1"}), 400
    return jsonify(obtenir_config(nivell))


def _validar_puntuacio(dades):
    nom = dades.get("nom")
    punts = dades.get("punts")
    nivell = dades.get("nivell")

    if not isinstance(nom, str):
        return "El nom ha de tenir entre 1 i 12 caràcters (lletres, dígits o espais)"
    nom_net = nom.strip()
    if len(nom_net) < 1 or len(nom_net) > 12:
        return "El nom ha de tenir entre 1 i 12 caràcters (lletres, dígits o espais)"
    for caracter in nom_net:
        if not (caracter.isalpha() or caracter.isdigit() or caracter == " "):
            return "El nom ha de tenir entre 1 i 12 caràcters (lletres, dígits o espais)"

    if not isinstance(punts, int) or isinstance(punts, bool) or punts < 0 or punts % 10 != 0:
        return "Els punts han de ser un enter positiu múltiple de 10"

    if not isinstance(nivell, int) or isinstance(nivell, bool) or nivell < 1:
        return "El nivell ha de ser un enter més gran o igual que 1"

    return None


@bp.post("/api/puntuacions")
def desar_puntuacio():
    dades = request.get_json(silent=True)
    if dades is None:
        dades = {}
    error = _validar_puntuacio(dades)
    if error:
        return jsonify({"error": error}), 400

    nom = dades["nom"].strip()
    punts = dades["punts"]
    nivell = dades["nivell"]
    data = datetime.now(timezone.utc).isoformat()
    db = obtenir_connexio()
    db.execute(
        "INSERT INTO puntuacions (nom, punts, nivell, data) VALUES (?, ?, ?, ?)",
        (nom, punts, nivell, data),
    )
    db.commit()
    return jsonify({"missatge": "Puntuació desada"}), 201


@bp.get("/api/puntuacions")
def obtenir_puntuacions():
    db = obtenir_connexio()
    files = db.execute(
        "SELECT nom, punts, nivell, data FROM puntuacions ORDER BY punts DESC, data ASC LIMIT 10"
    ).fetchall()
    return jsonify([dict(fila) for fila in files])
