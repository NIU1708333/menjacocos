from app.laberint import LABERINT_NIVELL_1


def test_gs02_obtenir_laberint(client):
    resposta = client.get("/api/laberint")
    assert resposta.status_code == 200
    dades = resposta.get_json()
    assert len(dades["files"]) == dades["alcada"]
    assert all(len(fila) == dades["amplada"] for fila in dades["files"])
    total_p = sum(fila.count("P") for fila in dades["files"])
    assert total_p == 1


def test_gs05_laberint_no_valid_api(client, monkeypatch):
    import app.rutes as rutes

    monkeypatch.setattr(rutes, "LABERINT_NIVELL_1", ["###", "#P#", "##X"])
    resposta = client.get("/api/laberint")
    assert resposta.status_code == 500
    assert resposta.get_json() == {"error": "Laberint no vàlid"}
