def test_gs16_desar_puntuacio_valida(client):
    resposta = client.post(
        "/api/puntuacions",
        json={"nom": "Paula", "punts": 1250, "nivell": 2},
    )
    assert resposta.status_code == 201
    assert resposta.get_json() == {"missatge": "Puntuació desada"}

    resposta = client.get("/api/puntuacions")
    assert resposta.status_code == 200
    dades = resposta.get_json()
    assert len(dades) == 1
    assert dades[0]["nom"] == "Paula"
    assert dades[0]["punts"] == 1250
    assert dades[0]["nivell"] == 2


def test_gs17_nom_no_valid(client):
    resposta = client.post(
        "/api/puntuacions",
        json={"nom": "   ", "punts": 100, "nivell": 1},
    )
    assert resposta.status_code == 400
    assert resposta.get_json() == {
        "error": "El nom ha de tenir entre 1 i 12 caràcters (lletres, dígits o espais)"
    }
    resposta = client.get("/api/puntuacions")
    assert resposta.get_json() == []

    for nom in ["NomMoltMoltLlarg", "<script>"]:
        resposta = client.post(
            "/api/puntuacions",
            json={"nom": nom, "punts": 100, "nivell": 1},
        )
        assert resposta.status_code == 400
        assert resposta.get_json() == {
            "error": "El nom ha de tenir entre 1 i 12 caràcters (lletres, dígits o espais)"
        }


def test_gs18_punts_no_valids(client):
    resposta = client.post(
        "/api/puntuacions",
        json={"nom": "Harouna", "punts": -10, "nivell": 1},
    )
    assert resposta.status_code == 400
    assert resposta.get_json() == {
        "error": "Els punts han de ser un enter positiu múltiple de 10"
    }

    for punts in [125, "mil"]:
        resposta = client.post(
            "/api/puntuacions",
            json={"nom": "Harouna", "punts": punts, "nivell": 1},
        )
        assert resposta.status_code == 400
        assert resposta.get_json() == {
            "error": "Els punts han de ser un enter positiu múltiple de 10"
        }


def test_gs19_top_10_ordenat(client, app):
    from app.db import obtenir_connexio

    with app.app_context():
        db = obtenir_connexio()
        for i in range(1, 13):
            db.execute(
                "INSERT INTO puntuacions (nom, punts, nivell, data) VALUES (?, ?, ?, ?)",
                (f"Jugador{i}", i * 100, 1, f"2026-01-01T00:00:{i:02d}"),
            )
        db.commit()

    resposta = client.get("/api/puntuacions")
    assert resposta.status_code == 200
    dades = resposta.get_json()
    assert len(dades) == 10
    assert dades[0]["punts"] == 1200
    assert dades[-1]["punts"] == 300


def test_gs20_empat_de_punts(client, app):
    from app.db import obtenir_connexio

    with app.app_context():
        db = obtenir_connexio()
        db.execute(
            "INSERT INTO puntuacions (nom, punts, nivell, data) VALUES (?, ?, ?, ?)",
            ("Anna", 500, 1, "2026-01-01T00:00:01"),
        )
        db.execute(
            "INSERT INTO puntuacions (nom, punts, nivell, data) VALUES (?, ?, ?, ?)",
            ("Pau", 500, 1, "2026-01-01T00:00:02"),
        )
        db.commit()

    resposta = client.get("/api/puntuacions")
    dades = resposta.get_json()
    noms = [entry["nom"] for entry in dades]
    assert noms.index("Anna") < noms.index("Pau")
