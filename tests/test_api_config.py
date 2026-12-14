def test_gs06_parametres_joc(client):
    resposta = client.get("/api/config")
    assert resposta.status_code == 200
    dades = resposta.get_json()
    assert dades["vides_inicials"] == 3
    assert dades["punts_punt"] == 10
    assert dades["durada_dispersio"] == 7
    assert dades["durada_persecucio"] == 20
    assert dades["velocitat_jugador"] == 6.0
    assert dades["velocitat_fantasma"] == 5.0


def test_gs13_parametres_nivell_3(client):
    resposta = client.get("/api/config?nivell=3")
    assert resposta.status_code == 200
    dades = resposta.get_json()
    assert dades["velocitat_jugador"] == 7.2
    assert dades["velocitat_fantasma"] == 6.0
    assert dades["durada_espantat"] == 4
    assert dades["punts_pindola"] == 50


def test_gs14_limits_parametres_nivells_alts(client):
    resposta = client.get("/api/config?nivell=10")
    assert resposta.status_code == 200
    dades = resposta.get_json()
    assert dades["velocitat_jugador"] == 9.0
    assert dades["velocitat_fantasma"] == 7.5
    assert dades["durada_espantat"] == 2


def test_gs15_nivell_no_valid(client):
    resposta = client.get("/api/config?nivell=0")
    assert resposta.status_code == 400
    assert resposta.get_json() == {"error": "El nivell ha de ser un enter més gran o igual que 1"}
    resposta = client.get("/api/config?nivell=abc")
    assert resposta.status_code == 400
    assert resposta.get_json() == {"error": "El nivell ha de ser un enter més gran o igual que 1"}
