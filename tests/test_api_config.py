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
