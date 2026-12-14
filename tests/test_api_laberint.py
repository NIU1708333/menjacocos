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


def test_gs12_laberint_amb_4_pindoles_i_4_fantasmes(client):
    resposta = client.get("/api/laberint")
    assert resposta.status_code == 200
    dades = resposta.get_json()
    total_o = sum(fila.count("o") for fila in dades["files"])
    total_f = sum(fila.count("F") for fila in dades["files"])
    assert total_o == 4
    assert total_f == 4
