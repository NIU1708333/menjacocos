from flask import Blueprint, jsonify, render_template, request

from .config_joc import obtenir_config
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
