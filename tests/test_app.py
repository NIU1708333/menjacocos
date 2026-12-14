def test_gs01_pagina_principal_joc(client):
    resposta = client.get("/")
    assert resposta.status_code == 200
    assert b'<canvas id="joc"' in resposta.data
